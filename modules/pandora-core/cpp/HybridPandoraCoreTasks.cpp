// Background tasks of HybridPandoraCore: duplicate scans and checksums. Each runs on its own
// detached thread and is polled from JS by id; a handful of finished tasks are kept so a screen
// can pick up a result after it remounts.

#include "HybridPandoraCore.hpp"

#include <atomic>
#include <cerrno>
#include <deque>
#include <map>
#include <mutex>
#include <thread>

#include <sys/stat.h>

#include <pandora/duplicates.hpp>
#include <pandora/hash.hpp>

#include "CoreShared.hpp"

namespace margelo::nitro::pandora {
namespace core = ::pandora;

namespace {

// The shared overloads (CoreShared.hpp) stay visible next to this file's own.
using ::margelo::nitro::pandora::toJs;

// Finished tasks kept per kind (oldest dropped first); running ones are never dropped.
constexpr size_t kKeepFinished = 6;

template <typename Task>
class Registry {
 public:
  std::string add(const char* prefix, std::shared_ptr<Task> task) {
    std::lock_guard lock(mutex_);
    const std::string id = prefix + std::to_string(next_++);
    tasks_[id] = std::move(task);
    order_.push_back(id);
    prune();
    return id;
  }

  std::shared_ptr<Task> get(const std::string& id) {
    std::lock_guard lock(mutex_);
    const auto it = tasks_.find(id);
    return it == tasks_.end() ? nullptr : it->second;
  }

 private:
  void prune() {
    size_t finished = 0;
    for (const auto& id : order_) finished += tasks_[id]->finished() ? 1 : 0;
    for (auto it = order_.begin(); finished > kKeepFinished && it != order_.end();) {
      if (tasks_[*it]->finished()) {
        tasks_.erase(*it);
        it = order_.erase(it);
        --finished;
      } else {
        ++it;
      }
    }
  }

  std::mutex mutex_;
  std::map<std::string, std::shared_ptr<Task>> tasks_;
  std::deque<std::string> order_;
  uint64_t next_ = 1;
};

struct DuplicateTask {
  std::atomic<bool> cancel{false};
  std::mutex mutex;
  TaskState state = TaskState::RUNNING;
  core::DuplicateProgress progress;
  std::vector<core::DuplicateGroup> groups;

  bool finished() {
    std::lock_guard lock(mutex);
    return state != TaskState::RUNNING;
  }
};

struct ChecksumTask {
  std::atomic<bool> cancel{false};
  std::mutex mutex;
  TaskState state = TaskState::RUNNING;
  uint64_t done = 0;
  uint64_t total = 0;
  core::FileDigests digests;
  int error = 0;

  bool finished() {
    std::lock_guard lock(mutex);
    return state != TaskState::RUNNING;
  }
};

Registry<DuplicateTask>& duplicateTasks() {
  static Registry<DuplicateTask> registry;
  return registry;
}

Registry<ChecksumTask>& checksumTasks() {
  static Registry<ChecksumTask> registry;
  return registry;
}

SearchHit toJs(const core::SearchHit& hit) { return SearchHit(hit.parentPath, toJs(hit.entry)); }

}  // namespace

std::string HybridPandoraCore::startDuplicateScan(const std::string& root, double minBytes) {
  auto task = std::make_shared<DuplicateTask>();
  const std::string id = duplicateTasks().add("dup-", task);
  std::thread([task, root, minBytes]() {
    const auto idx = loadedIndex();
    std::vector<core::DuplicateGroup> groups;
    bool cancelled = false;
    if (idx && idx->covers(root)) {
      const auto candidates = core::duplicateCandidates(*idx, root, static_cast<uint64_t>(std::max(minBytes, 0.0)));
      groups = core::findDuplicates(candidates, [&](const core::DuplicateProgress& p) {
        std::lock_guard lock(task->mutex);
        task->progress = p;
        return !task->cancel.load();
      }, cancelled);
    }
    std::lock_guard lock(task->mutex);
    task->groups = std::move(groups);
    task->state = cancelled ? TaskState::CANCELLED : TaskState::DONE;
  }).detach();
  return id;
}

std::optional<DuplicateScan> HybridPandoraCore::getDuplicateScan(const std::string& scanId) {
  const auto task = duplicateTasks().get(scanId);
  if (!task) return std::nullopt;
  std::lock_guard lock(task->mutex);
  std::vector<DuplicateGroup> groups;
  // Groups are only sent once the scan is done (polling copies everything).
  if (task->state == TaskState::DONE) {
    groups.reserve(task->groups.size());
    for (const auto& g : task->groups) {
      std::vector<SearchHit> files;
      files.reserve(g.files.size());
      for (const auto& f : g.files) files.push_back(toJs(f));
      groups.emplace_back(g.sha256, static_cast<double>(g.size), std::move(files));
    }
  }
  const auto& p = task->progress;
  return DuplicateScan(task->state, p.phase, static_cast<double>(p.filesDone), static_cast<double>(p.filesTotal),
                       static_cast<double>(p.bytesDone), static_cast<double>(p.bytesTotal), std::move(groups));
}

void HybridPandoraCore::cancelDuplicateScan(const std::string& scanId) {
  if (const auto task = duplicateTasks().get(scanId)) task->cancel = true;
}

std::string HybridPandoraCore::startChecksum(const std::string& path) {
  auto task = std::make_shared<ChecksumTask>();
  struct stat st {};
  if (::stat(path.c_str(), &st) == 0) task->total = static_cast<uint64_t>(st.st_size);
  const std::string id = checksumTasks().add("sum-", task);
  std::thread([task, path]() {
    core::FileDigests digests;
    const int err = core::digestFile(path, digests, [&](uint64_t read) {
      std::lock_guard lock(task->mutex);
      task->done = read;
      return !task->cancel.load();
    });
    std::lock_guard lock(task->mutex);
    if (err == 0) {
      task->digests = std::move(digests);
      task->done = task->total;
      task->state = TaskState::DONE;
    } else {
      task->error = err;
      task->state = err == ECANCELED ? TaskState::CANCELLED : TaskState::FAILED;
    }
  }).detach();
  return id;
}

std::optional<ChecksumJob> HybridPandoraCore::getChecksum(const std::string& jobId) {
  const auto task = checksumTasks().get(jobId);
  if (!task) return std::nullopt;
  std::lock_guard lock(task->mutex);
  return ChecksumJob(task->state, static_cast<double>(task->done), static_cast<double>(task->total), task->digests.md5,
                     task->digests.sha1, task->digests.sha256, task->state == TaskState::FAILED ? task->error : 0);
}

void HybridPandoraCore::cancelChecksum(const std::string& jobId) {
  if (const auto task = checksumTasks().get(jobId)) task->cancel = true;
}

}  // namespace margelo::nitro::pandora
