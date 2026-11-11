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
  // Names and kinds only, from readdir's d_type: no stat per entry, so size and modifiedMs stay
  // 0. Much faster on Android's FUSE-backed shared storage, where every stat is a round trip.
  // Entries the filesystem reports as DT_UNKNOWN are still stat'ed.
  bool typeOnly = false;
  // Threads that count subfolders' children at once (`countChildren`). Each count opens another
  // folder, and FUSE serves different folders in parallel: the storage root's listing went from
  // ~110-540 ms to ~50-75 ms. Walks that already read several folders at a time pass 1.
  unsigned threads = 4;
};

// Fills `entry`'s kind, size and modifiedMs from the file at `path` (no symlink follow).
// Returns false if it can't be stat'ed.
bool statEntry(const std::string& path, Entry& entry);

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
