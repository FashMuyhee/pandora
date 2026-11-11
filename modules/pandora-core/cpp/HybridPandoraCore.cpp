#include "HybridPandoraCore.hpp"

#include "CoreShared.hpp"

#include <algorithm>
#include <mutex>
#include <pandora/index.hpp>
#include <pandora/listing.hpp>
#include <pandora/mutate.hpp>
#include <pandora/scan.hpp>
#include <pandora/search.hpp>
#include <pandora/sort.hpp>
#include <pandora/trash.hpp>
#include <pandora/jobs.hpp>
#include <pandora/transfer.hpp>

#include <chrono>
#include <climits>

namespace margelo::nitro::pandora {
namespace core = ::pandora;

namespace {

// The shared overloads (CoreShared.hpp) stay visible next to this file's own.
using ::margelo::nitro::pandora::toJs;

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

core::Category fromJs(FileCategory category) {
  switch (category) {
    case FileCategory::PHOTOS: return core::Category::Photos;
    case FileCategory::VIDEOS: return core::Category::Videos;
    case FileCategory::AUDIO: return core::Category::Audio;
    case FileCategory::DOCUMENTS: return core::Category::Documents;
    case FileCategory::APPS: return core::Category::Apps;
    case FileCategory::ARCHIVES: return core::Category::Archives;
    case FileCategory::OTHER: return core::Category::Other;
  }
  return core::Category::Other;
}

CategoryTotal toJs(const core::CategoryTotal& t) {
  return CategoryTotal(static_cast<double>(t.bytes), static_cast<double>(t.files), t.latestPath);
}

// The loaded name index, shared by every search. Replaced whole when a rebuild finishes, so a
// search running on another thread keeps the snapshot it started with.
std::mutex indexMutex;
std::shared_ptr<const core::NameIndex> currentIndex;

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

std::shared_ptr<const core::NameIndex> loadedIndex() {
  std::lock_guard lock(indexMutex);
  return currentIndex;
}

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

std::shared_ptr<Promise<std::vector<SearchHit>>> HybridPandoraCore::recentFiles(const std::string& root, double limit) {
  return Promise<std::vector<SearchHit>>::async([root, limit]() {
    std::vector<SearchHit> hits;
    const auto idx = loadedIndex();
    if (!idx || !idx->covers(root)) return hits;
    const auto recent = idx->recent(root, static_cast<size_t>(std::max(limit, 0.0)));
    hits.reserve(recent.size());
    for (const auto& hit : recent) hits.emplace_back(hit.parentPath, toJs(hit.entry));
    return hits;
  });
}

namespace {

CategoryFiles toJs(const core::CategoryListing& listing) {
  std::vector<SearchHit> hits;
  hits.reserve(listing.hits.size());
  for (const auto& hit : listing.hits) hits.emplace_back(hit.parentPath, toJs(hit.entry));
  return CategoryFiles(std::move(hits), static_cast<double>(listing.files), static_cast<double>(listing.bytes), listing.truncated);
}

size_t toLimit(double limit) { return static_cast<size_t>(std::max(limit, 0.0)); }

}  // namespace

std::shared_ptr<Promise<CategoryFiles>> HybridPandoraCore::categoryFiles(const std::string& root, FileCategory category,
                                                                         double limit) {
  return Promise<CategoryFiles>::async([root, category, limit]() {
    const auto idx = loadedIndex();
    if (!idx || !idx->covers(root)) return toJs(core::CategoryListing{});
    return toJs(idx->inCategory(root, fromJs(category), toLimit(limit)));
  });
}

std::shared_ptr<Promise<CategoryFiles>> HybridPandoraCore::largeFiles(const std::string& root, double minBytes, double limit) {
  return Promise<CategoryFiles>::async([root, minBytes, limit]() {
    const auto idx = loadedIndex();
    if (!idx || !idx->covers(root)) return toJs(core::CategoryListing{});
    return toJs(idx->largest(root, static_cast<uint64_t>(std::max(minBytes, 0.0)), toLimit(limit)));
  });
}

std::shared_ptr<Promise<CategoryFiles>> HybridPandoraCore::findFiles(const std::string& root, const FileQuery& query) {
  return Promise<CategoryFiles>::async([root, query]() {
    const auto idx = loadedIndex();
    if (!idx || !idx->covers(root)) return toJs(core::CategoryListing{});
    core::FileQuery q;
    q.modifiedBeforeMs = static_cast<int64_t>(std::max(query.modifiedBeforeMs.value_or(0.0), 0.0));
    q.folderName = query.folderName.value_or("");
    if (query.category) q.category = fromJs(*query.category);
    q.minBytes = static_cast<uint64_t>(std::max(query.minBytes.value_or(0.0), 0.0));
    q.limit = toLimit(query.limit.value_or(5000));
    return toJs(idx->find(root, q));
  });
}

std::shared_ptr<Promise<FolderUsage>> HybridPandoraCore::folderUsage(const std::string& path) {
  return Promise<FolderUsage>::async([path]() {
    const auto idx = loadedIndex();
    if (!idx || !idx->covers(path)) return FolderUsage({}, 0, 0);
    const auto usage = idx->usage(path);
    std::vector<UsageItem> items;
    items.reserve(usage.items.size());
    for (const auto& i : usage.items) {
      const auto at = [&](core::Category c) { return static_cast<double>(i.categoryBytes[static_cast<size_t>(c)]); };
      items.emplace_back(i.name, i.isDirectory, static_cast<double>(i.bytes), static_cast<double>(i.files),
                         CategoryBytes(at(core::Category::Photos), at(core::Category::Videos), at(core::Category::Audio),
                                       at(core::Category::Documents), at(core::Category::Apps), at(core::Category::Archives),
                                       at(core::Category::Other)));
    }
    return FolderUsage(std::move(items), static_cast<double>(usage.bytes), static_cast<double>(usage.files));
  });
}

std::shared_ptr<Promise<std::vector<FolderSize>>> HybridPandoraCore::biggestFolders(const std::string& path, double limit) {
  return Promise<std::vector<FolderSize>>::async([path, limit]() {
    std::vector<FolderSize> out;
    const auto idx = loadedIndex();
    if (!idx || !idx->covers(path)) return out;
    for (const auto& f : idx->biggestFolders(path, toLimit(limit))) {
      out.emplace_back(f.path, static_cast<double>(f.bytes), static_cast<double>(f.files));
    }
    return out;
  });
}

namespace {

// Builds the index of `root` (reusing unchanged folders of the loaded one when `reuse`), makes
// it current, saves it and returns the category totals.
CategoryScan buildIndex(const std::string& root, const std::string& snapshotFile, bool reuse) {
  const auto base = reuse ? loadedIndex() : nullptr;
  auto built = core::NameIndex::build(root, base.get());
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
}

}  // namespace

std::shared_ptr<Promise<CategoryScan>> HybridPandoraCore::indexStorage(const std::string& root,
                                                                       const std::string& snapshotFile) {
  return Promise<CategoryScan>::async([root, snapshotFile]() { return buildIndex(root, snapshotFile, false); });
}

std::shared_ptr<Promise<CategoryScan>> HybridPandoraCore::refreshStorage(const std::string& root,
                                                                         const std::string& snapshotFile) {
  return Promise<CategoryScan>::async([root, snapshotFile]() { return buildIndex(root, snapshotFile, true); });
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

core::TransferMode fromJs(TransferMode mode) { return mode == TransferMode::MOVE ? core::TransferMode::Move : core::TransferMode::Copy; }
TransferMode toJs(core::TransferMode mode) { return mode == core::TransferMode::Move ? TransferMode::MOVE : TransferMode::COPY; }

JobState toJs(core::JobState state) {
  switch (state) {
    case core::JobState::Queued: return JobState::QUEUED;
    case core::JobState::Running: return JobState::RUNNING;
    case core::JobState::Paused: return JobState::PAUSED;
    case core::JobState::Done: return JobState::DONE;
    case core::JobState::Cancelled: return JobState::CANCELLED;
  }
  return JobState::DONE;
}

TransferJob toJs(const core::JobSnapshot& s) {
  std::vector<TransferItem> items;
  items.reserve(s.spec.items.size());
  for (const auto& it : s.spec.items) items.emplace_back(it.source, it.destination, it.overwrite);
  return TransferJob(s.id, TransferJobSpec(items, toJs(s.spec.mode), s.spec.title, s.spec.from, s.spec.to), toJs(s.state),
                     static_cast<double>(s.bytesDone), static_cast<double>(s.bytesTotal), static_cast<double>(s.itemsDone),
                     static_cast<double>(s.filesDone), static_cast<double>(s.filesTotal), s.currentName,
                     static_cast<double>(s.queuedAtMs), static_cast<double>(s.startedAtMs), static_cast<double>(s.finishedAtMs), s.speed,
                     std::vector<double>(s.errors.begin(), s.errors.end()));
}

}  // namespace

std::string HybridPandoraCore::enqueueTransfer(const TransferJobSpec& spec) {
  core::JobSpec job;
  job.items.reserve(spec.items.size());
  for (const auto& it : spec.items) job.items.push_back({it.source, it.destination, it.overwrite});
  job.mode = fromJs(spec.mode);
  job.title = spec.title;
  job.from = spec.from;
  job.to = spec.to;
  return core::JobQueue::shared().enqueue(std::move(job));
}

std::vector<TransferJob> HybridPandoraCore::listTransfers() {
  std::vector<TransferJob> out;
  for (const auto& s : core::JobQueue::shared().list()) out.push_back(toJs(s));
  return out;
}

std::vector<TransferProgress> HybridPandoraCore::listTransferProgress() {
  std::vector<TransferProgress> out;
  for (const auto& s : core::JobQueue::shared().list()) {
    out.emplace_back(s.id, toJs(s.state), static_cast<double>(s.bytesDone), static_cast<double>(s.bytesTotal),
                     static_cast<double>(s.itemsDone), static_cast<double>(s.filesDone), static_cast<double>(s.filesTotal),
                     s.currentName, static_cast<double>(s.startedAtMs), static_cast<double>(s.finishedAtMs), s.speed);
  }
  return out;
}

std::optional<TransferJob> HybridPandoraCore::getTransfer(const std::string& jobId) {
  const auto s = core::JobQueue::shared().get(jobId);
  if (!s) return std::nullopt;
  return toJs(*s);
}

void HybridPandoraCore::pauseTransfer(const std::string& jobId) { core::JobQueue::shared().pause(jobId); }
void HybridPandoraCore::resumeTransfer(const std::string& jobId) { core::JobQueue::shared().resume(jobId); }
void HybridPandoraCore::cancelTransfer(const std::string& jobId) { core::JobQueue::shared().cancel(jobId); }
void HybridPandoraCore::removeTransfer(const std::string& jobId) { core::JobQueue::shared().remove(jobId); }

}  // namespace margelo::nitro::pandora
