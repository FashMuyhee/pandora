#pragma once

#include <string>
#include <vector>

namespace pandora {

// Creates one directory (parent must exist). Returns 0 or the errno (EEXIST, EACCES, ...).
int createDirectory(const std::string& path);

// Creates an empty file, failing if anything already exists at `path`. Returns 0 or errno.
int createEmptyFile(const std::string& path);

// True for names that are safe as a single path component on Android storage.
bool isValidName(const std::string& name);

// Renames `from` to `to` (full paths) without ever replacing something already at `to`.
// Changing only the case of a name is allowed: on case-insensitive storage `to` then resolves
// to the same file. Returns 0 or the errno (EEXIST when the target is taken, ENOENT, EACCES, ...).
// The existence check and the rename are separate calls, so a file created in between could be
// replaced; acceptable for user-driven renames.
int renameEntry(const std::string& from, const std::string& to);

// Renames many entries at once: from[i] -> to[i] (full paths, same length vectors).
// Works in two phases through temporary names, so names can swap or shift within the batch
// (a->b, b->c). An item whose target is taken by something outside the batch, or that repeats
// an earlier target, fails with EEXIST and is left untouched; an item whose final rename fails
// is moved back to its original name. Returns one errno per item (0 = renamed).
std::vector<int> renameBatch(const std::vector<std::string>& from, const std::vector<std::string>& to);

}  // namespace pandora
