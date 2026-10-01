#include "pandora/listing.hpp"

#include <dirent.h>
#include <fcntl.h>
#include <sys/stat.h>
#include <unistd.h>

#include <cerrno>
#include <cstring>

namespace pandora {
namespace {

int64_t toMillis(const struct stat& st) {
#if defined(__APPLE__)
  return static_cast<int64_t>(st.st_mtimespec.tv_sec) * 1000 + st.st_mtimespec.tv_nsec / 1000000;
#else
  return static_cast<int64_t>(st.st_mtim.tv_sec) * 1000 + st.st_mtim.tv_nsec / 1000000;
#endif
}

EntryKind kindOf(mode_t mode) {
  if (S_ISREG(mode)) return EntryKind::File;
  if (S_ISDIR(mode)) return EntryKind::Directory;
  if (S_ISLNK(mode)) return EntryKind::Symlink;
  return EntryKind::Other;
}

void fill(Entry& entry, const struct stat& st) {
  entry.kind = kindOf(st.st_mode);
  entry.size = entry.kind == EntryKind::File ? static_cast<uint64_t>(st.st_size) : 0;
  entry.modifiedMs = toMillis(st);
}

// Kind from readdir alone; false when the filesystem doesn't report it (DT_UNKNOWN).
bool kindFromDirent(const dirent* ent, Entry& entry) {
  switch (ent->d_type) {
    case DT_REG: entry.kind = EntryKind::File; return true;
    case DT_DIR: entry.kind = EntryKind::Directory; return true;
    case DT_LNK:
      entry.kind = EntryKind::Symlink;
      entry.isSymlink = true;
      return true;
    case DT_UNKNOWN: return false;
    default: entry.kind = EntryKind::Other; return true;
  }
}

}  // namespace

bool statEntry(const std::string& path, Entry& entry) {
  struct stat st {};
  if (lstat(path.c_str(), &st) != 0) return false;
  fill(entry, st);
  entry.isSymlink = S_ISLNK(st.st_mode);
  return true;
}

int32_t countChildren(const std::string& path, bool includeHidden) {
  DIR* dir = opendir(path.c_str());
  if (dir == nullptr) return -1;
  int32_t count = 0;
  while (const dirent* ent = readdir(dir)) {
    const char* name = ent->d_name;
    if (std::strcmp(name, ".") == 0 || std::strcmp(name, "..") == 0) continue;
    if (name[0] == '.' && !includeHidden) continue;
    ++count;
  }
  closedir(dir);
  return count;
}

ListResult listDirectory(const std::string& path, const ListOptions& options) {
  ListResult result;
  DIR* dir = opendir(path.c_str());
  if (dir == nullptr) {
    result.errorCode = errno;
    result.error = std::strerror(errno);
    return result;
  }
  const int fd = dirfd(dir);

  errno = 0;
  while (const dirent* ent = readdir(dir)) {
    const char* name = ent->d_name;
    if (std::strcmp(name, ".") == 0 || std::strcmp(name, "..") == 0) continue;
    const bool hidden = name[0] == '.';
    if (hidden && !options.includeHidden) continue;

    Entry entry;
    entry.name = name;
    entry.hidden = hidden;

    if (options.typeOnly && kindFromDirent(ent, entry)) {
      result.entries.push_back(std::move(entry));
      errno = 0;
      continue;
    }

    struct stat st {};
    if (fstatat(fd, name, &st, AT_SYMLINK_NOFOLLOW) != 0) {
      // Vanished between readdir and stat, or unreadable: keep the name, unknown kind.
      result.entries.push_back(std::move(entry));
      errno = 0;
      continue;
    }
    fill(entry, st);
    if (S_ISLNK(st.st_mode)) {
      entry.isSymlink = true;
      struct stat target {};
      if (options.followSymlinks && fstatat(fd, name, &target, 0) == 0) fill(entry, target);
    }
    if (options.countChildren && entry.kind == EntryKind::Directory) {
      entry.childCount = countChildren(path + "/" + entry.name, options.includeHidden);
    }
    result.entries.push_back(std::move(entry));
    errno = 0;
  }
  if (errno != 0) {
    result.errorCode = errno;
    result.error = std::strerror(errno);
  }
  closedir(dir);
  return result;
}

}  // namespace pandora
