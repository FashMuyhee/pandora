#pragma once

#include <cstdint>
#include <string>
#include <vector>

#include "pandora/entry.hpp"

namespace pandora {

// Pandora's trash, one per volume, modelled on the freedesktop trash layout:
//   <trashRoot>/files/<id>   the trashed file or folder, moved there with rename(2)
//   <trashRoot>/info/<id>    key=value record: original path, deletion time, size, kind
//   <trashRoot>/.nomedia     keeps galleries from indexing trashed media
// The trash root must be on the same volume as the items (e.g. <volume>/.Pandora/Trash), so
// trashing is an instant rename, never a copy.

struct TrashRecord {
  std::string id;
  // Name the item had (last component of originalPath).
  std::string name;
  std::string originalPath;
  int64_t deletedAtMs = 0;
  // Bytes, recursive for folders, measured when trashed.
  uint64_t size = 0;
  EntryKind kind = EntryKind::Other;
};

struct TrashMove {
  // Empty when the move failed.
  std::string id;
  // 0 or errno.
  int error = 0;
};

struct TrashRestore {
  // 0 or errno.
  int error = 0;
  // Where it landed: the original path, or "name (1).ext" when that was taken.
  std::string restoredPath;
};

// Moves each path into the trash. Returns one result per path, in order.
std::vector<TrashMove> moveToTrash(const std::vector<std::string>& paths, const std::string& trashRoot, int64_t nowMs);

// Every record in the trash, newest first. Records whose file is gone are skipped.
std::vector<TrashRecord> listTrash(const std::string& trashRoot);

// Puts an item back where it came from, recreating missing parent folders. When the original
// path is taken, picks "name (1).ext", "name (2).ext", ... instead of overwriting.
TrashRestore restoreFromTrash(const std::string& trashRoot, const std::string& id);

// Permanently deletes one trashed item and its record. Returns 0 or errno.
int deleteFromTrash(const std::string& trashRoot, const std::string& id);

// Permanently deletes items trashed before `cutoffMs` (pass INT64_MAX to empty the trash).
// Returns how many items were removed.
int purgeTrash(const std::string& trashRoot, int64_t cutoffMs);

// Permanently deletes a file or folder (recursively, never following symlinks).
// Returns 0 or the first errno met.
int deletePermanently(const std::string& path);

}  // namespace pandora
