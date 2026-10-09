#include "pandora/mutate.hpp"

#include <fcntl.h>
#include <strings.h>
#include <sys/stat.h>
#include <unistd.h>

#include <cerrno>
#include <set>
#include <string>
#include <vector>

namespace pandora {

int createDirectory(const std::string& path) {
  if (mkdir(path.c_str(), 0775) != 0) return errno;
  return 0;
}

int createEmptyFile(const std::string& path) {
  const int fd = open(path.c_str(), O_CREAT | O_EXCL | O_WRONLY, 0664);
  if (fd < 0) return errno;
  close(fd);
  return 0;
}

bool isValidName(const std::string& name) {
  if (name.empty() || name.size() > 255 || name == "." || name == "..") return false;
  for (const char c : name) {
    // FAT/exFAT SD cards reject these too, so refuse them everywhere.
    if (c == '/' || c == '\0' || c == '\\' || c == ':' || c == '*' || c == '?' || c == '"' || c == '<' ||
        c == '>' || c == '|' || static_cast<unsigned char>(c) < 0x20)
      return false;
  }
  return name.back() != ' ' && name.back() != '.';
}

namespace {

// lstat that reports whether something exists at `path`; fills `st` when it does.
bool exists(const std::string& path, struct stat& st) { return lstat(path.c_str(), &st) == 0; }

bool sameFile(const struct stat& a, const struct stat& b) { return a.st_dev == b.st_dev && a.st_ino == b.st_ino; }

std::string parentOf(const std::string& path) {
  const auto slash = path.rfind('/');
  return slash == std::string::npos ? std::string(".") : path.substr(0, slash);
}

}  // namespace

int renameEntry(const std::string& from, const std::string& to) {
  struct stat src {};
  if (!exists(from, src)) return errno;
  struct stat dst {};
  if (exists(to, dst)) {
    if (!sameFile(src, dst)) return EEXIST;
    // Case-only change on a case-insensitive volume (shared storage, SD cards): both names
    // resolve to the same inode, so rename(2) is a silent no-op. Go through a temporary name.
    if (from != to && strcasecmp(from.c_str(), to.c_str()) == 0) {
      const std::string temp = parentOf(from) + "/.pandora-rename-" + std::to_string(getpid()) + "-case";
      if (::rename(from.c_str(), temp.c_str()) != 0) return errno;
      if (::rename(temp.c_str(), to.c_str()) != 0) {
        const int err = errno;
        ::rename(temp.c_str(), from.c_str());
        return err;
      }
      return 0;
    }
  } else if (errno != ENOENT) {
    return errno;
  }
  if (::rename(from.c_str(), to.c_str()) != 0) return errno;
  return 0;
}

std::vector<int> renameBatch(const std::vector<std::string>& from, const std::vector<std::string>& to) {
  const size_t n = from.size();
  std::vector<int> result(n, 0);
  if (to.size() != n) return std::vector<int>(n, EINVAL);

  // Identify the batch's own files, so a target held by one of them isn't a conflict.
  std::vector<struct stat> sources(n);
  std::vector<bool> active(n, false);
  for (size_t i = 0; i < n; ++i) {
    if (from[i] == to[i]) continue;  // Nothing to do.
    if (!exists(from[i], sources[i])) {
      result[i] = errno;
      continue;
    }
    active[i] = true;
  }

  std::set<std::string> targets;
  for (size_t i = 0; i < n; ++i) {
    if (!active[i]) continue;
    if (!targets.insert(to[i]).second) {
      result[i] = EEXIST;  // Repeats an earlier target.
      active[i] = false;
      continue;
    }
    struct stat dst {};
    if (!exists(to[i], dst)) continue;
    bool ours = false;
    for (size_t j = 0; j < n && !ours; ++j) ours = active[j] && sameFile(sources[j], dst);
    if (!ours) {
      result[i] = EEXIST;  // Taken by something outside the batch.
      active[i] = false;
    }
  }

  // Phase 1: move every source out of the way under a unique temporary name.
  const std::string tag = ".pandora-rename-" + std::to_string(getpid()) + "-";
  std::vector<std::string> temps(n);
  for (size_t i = 0; i < n; ++i) {
    if (!active[i]) continue;
    temps[i] = parentOf(from[i]) + "/" + tag + std::to_string(i);
    if (::rename(from[i].c_str(), temps[i].c_str()) != 0) {
      result[i] = errno;
      active[i] = false;
    }
  }

  // Phase 2: temporary -> final; put the original name back if that fails.
  for (size_t i = 0; i < n; ++i) {
    if (!active[i]) continue;
    struct stat dst {};
    const int err = exists(to[i], dst) ? EEXIST : (::rename(temps[i].c_str(), to[i].c_str()) == 0 ? 0 : errno);
    if (err != 0) {
      result[i] = err;
      ::rename(temps[i].c_str(), from[i].c_str());
    }
  }
  return result;
}

}  // namespace pandora
