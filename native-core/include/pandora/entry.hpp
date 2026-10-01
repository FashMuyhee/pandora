#pragma once

#include <cstdint>
#include <string>

namespace pandora {

enum class EntryKind : uint8_t { File, Directory, Symlink, Other };

struct Entry {
  std::string name;
  EntryKind kind = EntryKind::Other;
  // Size in bytes for files; 0 for directories.
  uint64_t size = 0;
  // Last modification time, milliseconds since the Unix epoch.
  int64_t modifiedMs = 0;
  bool hidden = false;
  // True when the entry itself is a symlink, even if `kind` reports its target's kind.
  bool isSymlink = false;
  // Direct children of a directory (hidden excluded unless requested); -1 when not counted.
  int32_t childCount = -1;
};

}  // namespace pandora
