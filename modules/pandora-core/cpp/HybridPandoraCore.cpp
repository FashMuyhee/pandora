#include "HybridPandoraCore.hpp"

#include <mutex>
#include <pandora/index.hpp>
#include <pandora/listing.hpp>
#include <pandora/mutate.hpp>
#include <pandora/scan.hpp>
#include <pandora/search.hpp>
#include <pandora/sort.hpp>
#include <pandora/trash.hpp>
#include <pandora/transfer.hpp>

#include <atomic>
#include <memory>
#include <thread>
#include <unordered_map>

#include <chrono>
#include <climits>

namespace margelo::nitro::pandora {
namespace core = ::pandora;

namespace {

EntryKind toJs(core::EntryKind kind) {
  switch (kind) {
    case core::EntryKind::File: return EntryKind::FILE;
    case core::EntryKind::Directory: return EntryKind::DIRECTORY;
    case core::EntryKind::Symlink: return EntryKind::SYMLINK;
    case core::EntryKind::Other: return EntryKind::OTHER;
  }
  return EntryKind::OTHER;
}

core::EntryKind fromJs(EntryKind kind) {
  switch (kind) {
    case EntryKind::FILE: return core::EntryKind::File;
    case EntryKind::DIRECTORY: return core::EntryKind::Directory;
    case EntryKind::SYMLINK: return core::EntryKind::Symlink;
    case EntryKind::OTHER: return core::EntryKind::Other;
  }
  return core::EntryKind::Other;
}

core::SortKey fromJs(SortKey key) {
  switch (key) {
    case SortKey::NAME: return core::SortKey::Name;
    case SortKey::SIZE: return core::SortKey::Size;
    case SortKey::MODIFIED: return core::SortKey::Modified;
    case SortKey::KIND: return core::SortKey::Kind;
  }
  return core::SortKey::Name;
}

FileEntry toJs(const core::Entry& e) {
  return FileEntry(e.name, toJs(e.kind), static_cast<double>(e.size), static_cast<double>(e.modifiedMs), e.hidden,
                   e.isSymlink, static_cast<double>(e.childCount));
}

core::Entry fromJs(const FileEntry& e) {
  core::Entry out;
  out.name = e.name;
  out.kind = fromJs(e.kind);
  out.size = static_cast<uint64_t>(e.size);
  out.modifiedMs = static_cast<int64_t>(e.modifiedMs);
  out.hidden = e.hidden;
  out.isSymlink = e.isSymlink;
  out.childCount = static_cast<int32_t>(e.childCount);
  return out;
}

CategoryTotal toJs(const core::CategoryTotal& t) {
  return CategoryTotal(static_cast<double>(t.bytes), static_cast<double>(t.files), t.latestPath);
}

// The loaded name index, shared by every search. Replaced whole when a rebuild finishes, so a
// search running on another thread keeps the snapshot it started with.
std::mutex indexMutex;
std::shared_ptr<const core::NameIndex> currentIndex;

std::shared_ptr<const core::NameIndex> loadedIndex() {
  std::lock_guard lock(indexMutex);
  return currentIndex;
}

IndexInfo infoOf(const std::shared_ptr<const core::NameIndex>& idx) {
  if (!idx) return IndexInfo("", 0, 0);
  return IndexInfo(idx->root(), static_cast<double>(idx->size()), static_cast<double>(idx->builtAtMs()));
}

std::vector<FileEntry> toJs(const std::vector<core::Entry>& entries) {
  std::vector<FileEntry> out;
  out.reserve(entries.size());
  for (const auto& e : entries) out.push_back(toJs(e));
  return out;
}

}  // namespace

std::string HybridPandoraCore::getVersion() { return "0.1.0"; }

std::shared_ptr<Promise<ListResult>> HybridPandoraCore::listDirectory(const std::string& path,
                                                                     const std::optional<ListOptions>& options) {
  const ListOptions opts = options.value_or(ListOptions());
  return Promise<ListResult>::async([path, opts]() {
    core::ListOptions listOpts;
    listOpts.includeHidden = opts.includeHidden.value_or(false);
    listOpts.followSymlinks = opts.followSymlinks.value_or(true);
    listOpts.countChildren = opts.countChildren.value_or(false);
    auto result = core::listDirectory(path, listOpts);

    core::SortOptions sortOpts;
    sortOpts.key = fromJs(opts.sortKey.value_or(SortKey::NAME));
    sortOpts.descending = opts.descending.value_or(false);
    sortOpts.foldersFirst = opts.foldersFirst.value_or(true);
    core::sortEntries(result.entries, sortOpts);

    return ListResult(toJs(result.entries), static_cast<double>(result.errorCode), result.error);
  });
}

std::vector<FileEntry> HybridPandoraCore::sortEntries(const std::vector<FileEntry>& entries, SortKey sortKey,
                                                      bool descending, bool foldersFirst) {
  std::vector<core::Entry> native;
  native.reserve(entries.size());
  for (const auto& e : entries) native.push_back(fromJs(e));
  core::sortEntries(native, {fromJs(sortKey), descending, foldersFirst});
  return toJs(native);
}

std::shared_ptr<Promise<SearchResult>> HybridPandoraCore::searchByName(const std::string& root, const std::string& query,
                                                                       const std::optional<SearchOptions>& options) {
  const SearchOptions opts = options.value_or(SearchOptions());
  return Promise<SearchResult>::async([root, query, opts]() {
    core::SearchOptions searchOpts;
    searchOpts.includeHidden = opts.includeHidden.value_or(false);
    searchOpts.limit = static_cast<size_t>(opts.limit.value_or(200));
    searchOpts.maxDepth = static_cast<int>(opts.maxDepth.value_or(0));
    // Depth-limited searches keep walking; the index has no notion of depth.
    const auto idx = searchOpts.maxDepth == 0 ? loadedIndex() : nullptr;
    const bool indexed = idx && idx->covers(root);
    const auto result = indexed ? idx->search(root, query, searchOpts) : core::searchByName(root, query, searchOpts);

    std::vector<SearchHit> hits;
    hits.reserve(result.hits.size());
    for (const auto& hit : result.hits) hits.emplace_back(hit.parentPath, toJs(hit.entry));
    return SearchResult(std::move(hits), result.truncated, static_cast<double>(result.scanned), indexed);
  });
}

std::shared_ptr<Promise<CategoryScan>> HybridPandoraCore::indexStorage(const std::string& root,
                                                                       const std::string& snapshotFile) {
  return Promise<CategoryScan>::async([root, snapshotFile]() {
    auto built = core::NameIndex::build(root);
    const auto& r = built.scan;
    auto idx = std::make_shared<const core::NameIndex>(std::move(built.index));
    {
      std::lock_guard lock(indexMutex);
      currentIndex = idx;
    }
    if (!snapshotFile.empty()) idx->save(snapshotFile);
    using C = core::Category;
    return CategoryScan(toJs(r[C::Photos]), toJs(r[C::Videos]), toJs(r[C::Audio]), toJs(r[C::Documents]),
                        toJs(r[C::Apps]), toJs(r[C::Archives]), toJs(r[C::Other]), static_cast<double>(r.totalBytes),
                        static_cast<double>(r.totalFiles), static_cast<double>(r.folders));
  });
}

std::shared_ptr<Promise<IndexInfo>> HybridPandoraCore::loadIndex(const std::string& snapshotFile) {
  return Promise<IndexInfo>::async([snapshotFile]() {
    if (auto idx = loadedIndex()) return infoOf(idx);
    auto loaded = core::NameIndex::load(snapshotFile);
    if (!loaded) return infoOf(nullptr);
    std::lock_guard lock(indexMutex);
    // A rebuild that finished while the snapshot was loading wins.
    if (!currentIndex) currentIndex = std::make_shared<const core::NameIndex>(std::move(*loaded));
    return infoOf(currentIndex);
  });
}

std::shared_ptr<Promise<void>> HybridPandoraCore::updateIndex(const std::vector<std::string>& removed, const std::vector<std::string>& added,
                                                              const std::string& snapshotFile) {
  return Promise<void>::async([removed, added, snapshotFile]() {
    const auto base = loadedIndex();
    if (!base) return;
    auto next = std::make_shared<const core::NameIndex>(base->withChanges(removed, added));
    {
      std::lock_guard lock(indexMutex);
      // A full rebuild that finished meanwhile is fresher than this update; keep it.
      if (currentIndex != base) return;
      currentIndex = next;
    }
    if (!snapshotFile.empty()) next->save(snapshotFile);
  });
}

double HybridPandoraCore::createFolder(const std::string& path) { return core::createDirectory(path); }

double HybridPandoraCore::createFile(const std::string& path) { return core::createEmptyFile(path); }

bool HybridPandoraCore::isValidName(const std::string& name) { return core::isValidName(name); }

double HybridPandoraCore::renameEntry(const std::string& from, const std::string& to) { return core::renameEntry(from, to); }

std::shared_ptr<Promise<std::vector<double>>> HybridPandoraCore::renameBatch(const std::vector<std::string>& from,
                                                                             const std::vector<std::string>& to) {
  return Promise<std::vector<double>>::async([from, to]() {
    const auto errs = core::renameBatch(from, to);
    return std::vector<double>(errs.begin(), errs.end());
  });
}

namespace {
int64_t nowMs() {
  return std::chrono::duration_cast<std::chrono::milliseconds>(std::chrono::system_clock::now().time_since_epoch()).count();
}
}  // namespace

std::shared_ptr<Promise<std::vector<TrashMove>>> HybridPandoraCore::moveToTrash(const std::vector<std::string>& paths,
                                                                                const std::string& trashRoot) {
  return Promise<std::vector<TrashMove>>::async([paths, trashRoot]() {
    std::vector<TrashMove> out;
    for (const auto& m : core::moveToTrash(paths, trashRoot, nowMs())) out.emplace_back(m.id, static_cast<double>(m.error));
    return out;
  });
}

std::shared_ptr<Promise<std::vector<TrashRecord>>> HybridPandoraCore::listTrash(const std::string& trashRoot) {
  return Promise<std::vector<TrashRecord>>::async([trashRoot]() {
    std::vector<TrashRecord> out;
    for (const auto& r : core::listTrash(trashRoot)) {
      out.emplace_back(r.id, r.name, r.originalPath, static_cast<double>(r.deletedAtMs), static_cast<double>(r.size), toJs(r.kind));
    }
    return out;
  });
}

std::shared_ptr<Promise<std::vector<TrashRestore>>> HybridPandoraCore::restoreFromTrash(const std::string& trashRoot,
                                                                                        const std::vector<std::string>& ids) {
  return Promise<std::vector<TrashRestore>>::async([trashRoot, ids]() {
    std::vector<TrashRestore> out;
    for (const auto& id : ids) {
      const auto r = core::restoreFromTrash(trashRoot, id);
      out.emplace_back(static_cast<double>(r.error), r.restoredPath);
    }
    return out;
  });
}

std::shared_ptr<Promise<std::vector<double>>> HybridPandoraCore::deleteFromTrash(const std::string& trashRoot,
                                                                                 const std::vector<std::string>& ids) {
  return Promise<std::vector<double>>::async([trashRoot, ids]() {
    std::vector<double> out;
    for (const auto& id : ids) out.push_back(core::deleteFromTrash(trashRoot, id));
    return out;
  });
}

std::shared_ptr<Promise<double>> HybridPandoraCore::purgeTrash(const std::string& trashRoot, double cutoffMs) {
  return Promise<double>::async([trashRoot, cutoffMs]() {
    // JS numbers past int64 range (Infinity, Number.MAX_VALUE) mean "everything".
    const int64_t cutoff = cutoffMs >= 9.2e18 ? INT64_MAX : static_cast<int64_t>(cutoffMs);
    return static_cast<double>(core::purgeTrash(trashRoot, cutoff));
  });
}

std::shared_ptr<Promise<std::vector<double>>> HybridPandoraCore::deletePermanently(const std::vector<std::string>& paths) {
  return Promise<std::vector<double>>::async([paths]() {
    std::vector<double> out;
    for (const auto& p : paths) out.push_back(core::deletePermanently(p));
    return out;
  });
}

namespace {

/** A running or finished transfer. The worker thread owns writes; readers use atomics/locks. */
struct TransferJob {
  core::TransferControl control;
  size_t itemsTotal = 0;
  std::atomic<bool> finished{false};
  std::mutex mutex;
  std::vector<int> results;
};

std::mutex& jobsMutex() {
  static std::mutex m;
  return m;
}

std::unordered_map<std::string, std::shared_ptr<TransferJob>>& jobs() {
  static std::unordered_map<std::string, std::shared_ptr<TransferJob>> map;
  return map;
}

std::shared_ptr<TransferJob> findJob(const std::string& id) {
  std::lock_guard<std::mutex> lock(jobsMutex());
  const auto it = jobs().find(id);
  return it == jobs().end() ? nullptr : it->second;
}

}  // namespace

std::string HybridPandoraCore::startTransfer(const std::vector<TransferItem>& items, TransferMode mode) {
  static std::atomic<uint64_t> counter{0};
  const std::string id = "job-" + std::to_string(nowMs()) + "-" + std::to_string(counter++);
  auto job = std::make_shared<TransferJob>();
  job->itemsTotal = items.size();
  std::vector<core::TransferItem> work;
  work.reserve(items.size());
  for (const auto& it : items) work.push_back({it.source, it.destination, it.overwrite});
  {
    std::lock_guard<std::mutex> lock(jobsMutex());
    jobs()[id] = job;
  }
  const auto coreMode = mode == TransferMode::MOVE ? core::TransferMode::Move : core::TransferMode::Copy;
  std::thread([job, work = std::move(work), coreMode]() {
    auto results = core::transfer(work, coreMode, job->control);
    {
      std::lock_guard<std::mutex> lock(job->mutex);
      job->results = std::move(results);
    }
    job->finished = true;
  }).detach();
  return id;
}

TransferStatus HybridPandoraCore::transferStatus(const std::string& jobId) {
  const auto job = findJob(jobId);
  if (!job) return TransferStatus(TransferState::CANCELLED, 0, 0, 0, 0, "", {});
  const bool done = job->finished.load();
  std::vector<double> errors;
  if (done) {
    std::lock_guard<std::mutex> lock(job->mutex);
    errors.assign(job->results.begin(), job->results.end());
  }
  const TransferState state = !done ? TransferState::RUNNING : job->control.cancelled.load() ? TransferState::CANCELLED : TransferState::DONE;
  return TransferStatus(state, static_cast<double>(job->control.bytesDone.load()), static_cast<double>(job->control.bytesTotal.load()),
                        static_cast<double>(job->control.itemsDone.load()), static_cast<double>(job->itemsTotal),
                        job->control.currentName(), errors);
}

void HybridPandoraCore::cancelTransfer(const std::string& jobId) {
  if (const auto job = findJob(jobId)) job->control.cancelled = true;
}

}  // namespace margelo::nitro::pandora
