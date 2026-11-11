#include "pandora/duplicates.hpp"

#include <algorithm>
#include <atomic>
#include <cerrno>
#include <limits>
#include <map>
#include <mutex>

#include "pandora/hash.hpp"
#include "pandora/parallel.hpp"

namespace pandora {

namespace {

std::string pathOf(const SearchHit& hit) { return hit.parentPath + "/" + hit.entry.name; }

bool startsWithDir(const std::string& path, const std::string& dir) {
  return path.size() >= dir.size() && path.compare(0, dir.size(), dir) == 0 && (path.size() == dir.size() || path[dir.size()] == '/');
}

// Runs one hashing pass over `sets`, splitting each set by hash. Sets that end up with one
// file are dropped. Files are hashed kIoThreads at a time: phase 1 is two small reads per file,
// so it waits on storage round trips far more than on the CPU. Returns false when cancelled.
bool refine(std::vector<std::vector<SearchHit>>& sets, uint64_t sample, int phase, const DuplicateProgressFn& progress,
            std::vector<std::string>* hashesOut) {
  DuplicateProgress p;
  p.phase = phase;
  std::vector<SearchHit*> todo;
  for (auto& set : sets) {
    p.filesTotal += set.size();
    for (auto& hit : set) {
      p.bytesTotal += sample > 0 ? std::min<uint64_t>(hit.entry.size, sample * 2) : hit.entry.size;
      todo.push_back(&hit);
    }
  }
  if (progress && !progress(p)) return false;

  // Progress is reported from every worker, one at a time; a false answer stops them all.
  std::mutex mutex;
  std::atomic<bool> stop{false};
  const auto report = [&](uint64_t bytes, uint64_t done) {
    std::lock_guard lock(mutex);
    p.bytesDone += bytes;
    p.filesDone += done;
    if (progress && !progress(p)) stop = true;
    return !stop.load();
  };
  std::vector<std::string> hashes(todo.size());
  std::vector<uint8_t> ok(todo.size(), 0);
  parallelFor(todo.size(), kIoThreads, [&](size_t i) {
    if (stop.load()) return;
    uint64_t counted = 0;
    const int err = sha256File(pathOf(*todo[i]), hashes[i], sample, [&](uint64_t read) {
      const uint64_t delta = read - counted;
      counted = read;
      return report(delta, 0);
    });
    if (err == ECANCELED) {
      stop = true;
      return;
    }
    ok[i] = err == 0 ? 1 : 0;
    report(0, 1);
  });
  if (stop.load()) return false;

  std::vector<std::vector<SearchHit>> next;
  std::vector<std::string> nextHashes;
  size_t at = 0;
  for (auto& set : sets) {
    std::map<std::string, std::vector<SearchHit>> byHash;
    for (auto& hit : set) {
      const size_t i = at++;
      if (ok[i]) byHash[hashes[i]].push_back(std::move(hit));
    }
    for (auto& [hex, files] : byHash) {
      if (files.size() < 2) continue;
      next.push_back(std::move(files));
      nextHashes.push_back(hex);
    }
  }
  sets = std::move(next);
  if (hashesOut) *hashesOut = std::move(nextHashes);
  return true;
}

}  // namespace

std::vector<SearchHit> duplicateCandidates(const NameIndex& index, const std::string& scope, uint64_t minBytes) {
  const std::string& root = index.root();
  const std::string appData = root + "/Android/data";
  const std::string appObb = root + "/Android/obb";
  auto all = index.largest(scope, std::max<uint64_t>(minBytes, 1), std::numeric_limits<size_t>::max()).hits;
  std::erase_if(all, [&](const SearchHit& h) { return startsWithDir(h.parentPath, appData) || startsWithDir(h.parentPath, appObb); });
  // Keep only sizes that occur more than once (the list is sorted by size).
  std::vector<SearchHit> out;
  for (size_t i = 0; i < all.size();) {
    size_t j = i;
    while (j < all.size() && all[j].entry.size == all[i].entry.size) ++j;
    if (j - i >= 2)
      for (size_t k = i; k < j; ++k) out.push_back(std::move(all[k]));
    i = j;
  }
  return out;
}

std::vector<DuplicateGroup> findDuplicates(const std::vector<SearchHit>& candidates, const DuplicateProgressFn& progress, bool& cancelled) {
  cancelled = false;
  std::vector<std::vector<SearchHit>> sets;
  for (size_t i = 0; i < candidates.size();) {
    size_t j = i;
    while (j < candidates.size() && candidates[j].entry.size == candidates[i].entry.size) ++j;
    if (j - i >= 2) sets.emplace_back(candidates.begin() + static_cast<std::ptrdiff_t>(i), candidates.begin() + static_cast<std::ptrdiff_t>(j));
    i = j;
  }

  std::vector<std::string> hashes;
  if (!refine(sets, kDuplicateSampleBytes, 1, progress, nullptr) || !refine(sets, 0, 2, progress, &hashes)) {
    cancelled = true;
    return {};
  }

  std::vector<DuplicateGroup> groups;
  groups.reserve(sets.size());
  for (size_t i = 0; i < sets.size(); ++i) {
    DuplicateGroup g;
    g.sha256 = hashes[i];
    g.size = sets[i].front().entry.size;
    g.files = std::move(sets[i]);
    groups.push_back(std::move(g));
  }
  std::sort(groups.begin(), groups.end(), [](const DuplicateGroup& a, const DuplicateGroup& b) {
    const uint64_t wa = a.size * (a.files.size() - 1);
    const uint64_t wb = b.size * (b.files.size() - 1);
    return wa != wb ? wa > wb : a.sha256 < b.sha256;
  });
  return groups;
}

}  // namespace pandora
