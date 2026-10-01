#pragma once

#include <string>
#include <vector>

#include "pandora/entry.hpp"

namespace pandora {

struct ListOptions {
  bool includeHidden = false;
  // Report a symlink with its target's kind and size. Broken links stay `Symlink`.
  bool followSymlinks = true;
};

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
