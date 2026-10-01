#pragma once

#include <string>
#include <vector>

#include "pandora/entry.hpp"

namespace pandora {

struct SearchOptions {
  bool includeHidden = false;
  size_t limit = 200;
  int maxDepth = 0;
};

struct SearchHit {
  // Folder that contains the entry.
  std::string parentPath;
  Entry entry;
};

struct SearchResult {
  std::vector<SearchHit> hits;
  // True when `limit` stopped the walk before it finished.
  bool truncated = false;
  size_t scanned = 0;
};

// Case-insensitive (ASCII) substring match on entry names under `root`.
// An empty query matches nothing.
SearchResult searchByName(const std::string& root, const std::string& query, const SearchOptions& options = {});

}  // namespace pandora
