#pragma once

#include <string>
#include <vector>

#include "pandora/entry.hpp"

namespace pandora {

struct ListOptions {
  bool includeHidden = false;
  // Report a symlink with its target's kind and size. Broken links stay `Symlink`.
  bool followSymlinks = true;
  // Fill `childCount` for directories (one extra opendir per folder).
  bool countChildren = false;
};

// Number of direct children of `path` (no "." / ".."), or -1 if it can't be opened.
int32_t countChildren(const std::string& path, bool includeHidden);

struct ListResult {
  std::vector<Entry> entries;
  // 0 on success, otherwise the errno of the failure that stopped the listing.
  int errorCode = 0;
  std::string error;

  bool ok() const { return errorCode == 0; }
};

// Lists the direct children of `path` (no "." / ".."). Never throws.
ListResult listDirectory(const std::string& path, const ListOptions& options = {});

}  // namespace pandora
