#include "pandora/jobs.hpp"

#include <algorithm>
#include <atomic>
#include <cerrno>
#include <chrono>

namespace pandora {
namespace {

int64_t nowMs() {
  using namespace std::chrono;
  return duration_cast<milliseconds>(system_clock::now().time_since_epoch()).count();
}

}  // namespace

struct JobQueue::Job {
  std::string id;
  JobSpec spec;
  TransferControl control;
  // Guarded by JobQueue::mutex_.
  JobState state = JobState::Queued;
  int64_t queuedAtMs = 0;
  int64_t startedAtMs = 0;
  int64_t finishedAtMs = 0;
  // Running time so far (excludes pauses), for the speed figure.
  int64_t activeMs = 0;
  int64_t activeSinceMs = 0;
  std::vector<int> errors;
};

JobQueue& JobQueue::shared() {
  static JobQueue queue;
  return queue;
}

JobQueue::JobQueue() : worker_([this] { run(); }) {}

JobQueue::~JobQueue() {
  {
    std::lock_guard<std::mutex> lock(mutex_);
    stopping_ = true;
    for (auto& job : jobs_) job->control.cancelled = true;
  }
  wake_.notify_all();
  if (worker_.joinable()) worker_.join();
}

std::string JobQueue::enqueue(JobSpec spec) {
  static std::atomic<uint64_t> counter{0};
  auto job = std::make_shared<Job>();
  job->id = "job-" + std::to_string(nowMs()) + "-" + std::to_string(counter++);
  job->spec = std::move(spec);
  job->queuedAtMs = nowMs();
  {
    std::lock_guard<std::mutex> lock(mutex_);
    jobs_.push_front(job);
  }
  wake_.notify_all();
  return job->id;
}

std::shared_ptr<JobQueue::Job> JobQueue::find(const std::string& id) const {
  for (const auto& job : jobs_) {
    if (job->id == id) return job;
  }
  return nullptr;
}

JobSnapshot JobQueue::snapshot(const Job& job) const {
  JobSnapshot s;
  s.id = job.id;
  s.spec = job.spec;
  s.state = job.state;
  s.bytesDone = job.control.bytesDone.load();
  s.bytesTotal = job.control.bytesTotal.load();
  s.itemsDone = job.control.itemsDone.load();
  s.filesDone = job.control.filesDone.load();
  s.filesTotal = job.control.filesTotal.load();
  s.currentName = job.control.currentName();
  s.queuedAtMs = job.queuedAtMs;
  s.startedAtMs = job.startedAtMs;
  s.finishedAtMs = job.finishedAtMs;
  const int64_t active = job.activeMs + (job.state == JobState::Running && job.activeSinceMs ? nowMs() - job.activeSinceMs : 0);
  s.speed = active > 0 ? static_cast<double>(s.bytesDone) * 1000.0 / static_cast<double>(active) : 0;
  s.errors = job.errors;
  return s;
}

std::vector<JobSnapshot> JobQueue::list() const {
  std::lock_guard<std::mutex> lock(mutex_);
  std::vector<JobSnapshot> out;
  out.reserve(jobs_.size());
  for (const auto& job : jobs_) out.push_back(snapshot(*job));
  return out;
}

std::optional<JobSnapshot> JobQueue::get(const std::string& id) const {
  std::lock_guard<std::mutex> lock(mutex_);
  const auto job = find(id);
  if (!job) return std::nullopt;
  return snapshot(*job);
}

bool JobQueue::busy() const {
  std::lock_guard<std::mutex> lock(mutex_);
  return std::any_of(jobs_.begin(), jobs_.end(), [](const auto& j) {
    return j->state == JobState::Queued || j->state == JobState::Running || j->state == JobState::Paused;
  });
}

void JobQueue::pause(const std::string& id) {
  std::lock_guard<std::mutex> lock(mutex_);
  const auto job = find(id);
  if (!job || (job->state != JobState::Running && job->state != JobState::Queued)) return;
  if (job->state == JobState::Running && job->activeSinceMs) {
    job->activeMs += nowMs() - job->activeSinceMs;
    job->activeSinceMs = 0;
  }
  job->control.paused = true;
  job->state = JobState::Paused;
}

void JobQueue::resume(const std::string& id) {
  {
    std::lock_guard<std::mutex> lock(mutex_);
    const auto job = find(id);
    if (!job || job->state != JobState::Paused) return;
    job->control.paused = false;
    // A job paused before it started goes back to waiting; one paused mid-way carries on.
    job->state = job->startedAtMs ? JobState::Running : JobState::Queued;
    if (job->state == JobState::Running) job->activeSinceMs = nowMs();
  }
  wake_.notify_all();
}

void JobQueue::cancel(const std::string& id) {
  {
    std::lock_guard<std::mutex> lock(mutex_);
    const auto job = find(id);
    if (!job || job->state == JobState::Done || job->state == JobState::Cancelled) return;
    job->control.cancelled = true;
    job->control.paused = false;
    if (!job->startedAtMs) {
      // Never started: nothing to clean up.
      job->state = JobState::Cancelled;
      job->finishedAtMs = nowMs();
      job->errors.assign(job->spec.items.size(), ECANCELED);
    }
  }
  wake_.notify_all();
}

void JobQueue::remove(const std::string& id) {
  std::lock_guard<std::mutex> lock(mutex_);
  jobs_.erase(std::remove_if(jobs_.begin(), jobs_.end(),
                             [&](const auto& j) { return j->id == id && j->state != JobState::Running && j->state != JobState::Paused; }),
              jobs_.end());
}

void JobQueue::run() {
  while (true) {
    std::shared_ptr<Job> job;
    {
      std::unique_lock<std::mutex> lock(mutex_);
      // Oldest waiting job (the deque is newest-first).
      const auto next = [&]() -> std::shared_ptr<Job> {
        for (auto it = jobs_.rbegin(); it != jobs_.rend(); ++it) {
          if ((*it)->state == JobState::Queued) return *it;
        }
        return nullptr;
      };
      wake_.wait(lock, [&] { return stopping_ || next() != nullptr; });
      if (stopping_) return;
      job = next();
      job->state = JobState::Running;
      job->startedAtMs = nowMs();
      job->activeSinceMs = job->startedAtMs;
    }

    auto errors = transfer(job->spec.items, job->spec.mode, job->control);

    std::lock_guard<std::mutex> lock(mutex_);
    if (job->activeSinceMs) job->activeMs += nowMs() - job->activeSinceMs;
    job->activeSinceMs = 0;
    job->errors = std::move(errors);
    job->finishedAtMs = nowMs();
    job->state = job->control.cancelled.load() ? JobState::Cancelled : JobState::Done;
  }
}

}  // namespace pandora
