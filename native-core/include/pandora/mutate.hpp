#pragma once

#include <string>

namespace pandora {

// Creates one directory (parent must exist). Returns 0 or the errno (EEXIST, EACCES, ...).
int createDirectory(const std::string& path);

// Creates an empty file, failing if anything already exists at `path`. Returns 0 or errno.
int createEmptyFile(const std::string& path);

// True for names that are safe as a single path component on Android storage.
bool isValidName(const std::string& name);

}  // namespace pandora
