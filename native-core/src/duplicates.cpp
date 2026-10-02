#include "pandora/duplicates.hpp"

#include <algorithm>
#include <cerrno>
#include <limits>
#include <map>

#include "pandora/hash.hpp"

namespace pandora {

namespace {

std::string pathOf(const SearchHit& hit) { return hit.parentPath + "/" + hit.entry.name; }

bool startsWithDir(const std::string& path, const std::string& dir) {
  return path.size() >= dir.size() && path.compare(0, dir.size(), dir) == 0 && (path.size() == dir.size() || path[dir.size()] == '/');
}

// Runs one hashing pass over `sets`, splitting each set by hash. Sets that end up with one
// file are dropped. Returns false when cancelled.
bool refine(std::vector<std::vector<SearchHit>>& sets, uint64_t sample, int phase, const DuplicateProgressFn& progress,
            std::vector<std::string>* hashesOut) {
  DuplicateProgress p;
  p.phase = phase;
  for (const auto& set : sets) {
    p.filesTotal += set.size();
    for (const auto& hit : set) p.bytesTotal += sample > 0 ? std::min<uint64_t>(hit.entry.size, sample * 2) : hit.entry.size;
  }
  if (progress && !progress(p)) return false;

  std::vector<std::vector<SearchHit>> next;
  std::vector<std::string> nextHashes;
  for (auto& set : sets) {
    std::map<std::string, std::vector<SearchHit>> byHash;
    for (auto& hit : set) {
      const uint64_t before = p.bytesDone;
      std::string hex;
      const int err = sha256File(pathOf(hit), hex, sample, [&](uint64_t read) {
        p.bytesDone = before + read;
        return !progress || progress(p);
      });
      if (err == ECANCELED) return false;
      ++p.filesDone;
      if (err == 0) byHash[hex].push_back(std::move(hit));
      if (progress && !progress(p)) return false;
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
