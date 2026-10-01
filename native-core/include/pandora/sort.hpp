#pragma once

#include <string_view>
#include <vector>

#include "pandora/entry.hpp"

namespace pandora {

enum class SortKey : uint8_t { Name, Size, Modified, Kind };

struct SortOptions {
  SortKey key = SortKey::Name;
  bool descending = false;
  // Directories always precede files, regardless of `descending`.
  bool foldersFirst = true;
};

// Case-insensitive (ASCII) natural comparison: "file2" < "file10". Returns <0, 0 or >0.
int naturalCompare(std::string_view a, std::string_view b);

// Stable, deterministic sort. Ties on the key fall back to ascending natural name order.
void sortEntries(std::vector<Entry>& entries, const SortOptions& options = {});

}  // namespace pandora
