#pragma once

#include <cstdint>
#include <functional>
#include <string>
#include <vector>

#include "pandora/index.hpp"
#include "pandora/search.hpp"

namespace pandora {

// Files with identical content (same size and SHA-256).
struct DuplicateGroup {
  std::string sha256;
  uint64_t size = 0;
  std::vector<SearchHit> files;
};

// Where a duplicate scan is. Phase 1 hashes a sample of every same-size file; phase 2 hashes
// whole files that still match.
struct DuplicateProgress {
  int phase = 1;
  uint64_t filesDone = 0;
  uint64_t filesTotal = 0;
  uint64_t bytesDone = 0;
  uint64_t bytesTotal = 0;
};

// Called as the scan advances; return false to stop.
using DuplicateProgressFn = std::function<bool(const DuplicateProgress&)>;

// Bytes read from each end of a file in phase 1.
inline constexpr uint64_t kDuplicateSampleBytes = 64 * 1024;

// Files under `scope` of at least `minBytes` that share their size with another file, from the
// index. Skips Pandora's trash and app-private data (<root>/Android/data and /obb), which other
// apps own. Sorted largest first.
std::vector<SearchHit> duplicateCandidates(const NameIndex& index, const std::string& scope, uint64_t minBytes);

// Groups `candidates` (sorted by size, as from `duplicateCandidates`) into sets of identical
// files: same size, then the same sampled hash, then the same full SHA-256. Unreadable files
// are skipped. Groups come back with the most space to free first; `cancelled` is set when
// `progress` stopped the scan (the groups are then empty).
std::vector<DuplicateGroup> findDuplicates(const std::vector<SearchHit>& candidates, const DuplicateProgressFn& progress, bool& cancelled);

}  // namespace pandora
