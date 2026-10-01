#include "pandora/transfer.hpp"

#include <fcntl.h>
#include <sys/stat.h>
#include <sys/time.h>
#include <unistd.h>

#include <cerrno>
#include <chrono>
#include <cstdio>
#include <thread>
#include <vector>

#include "pandora/trash.hpp"
#include "pandora/walk.hpp"

namespace pandora {

std::string TransferControl::currentName() const {
  std::lock_guard<std::mutex> lock(mutex_);
  return current_;
}

void TransferControl::setCurrentName(const std::string& name) {
  std::lock_guard<std::mutex> lock(mutex_);
  current_ = name;
}

namespace {

constexpr size_t kChunk = 1 << 20;  // 1 MiB: large enough for FUSE, small enough to cancel fast.

std::string basenameOf(const std::string& path) {
  const auto slash = path.rfind('/');
  return slash == std::string::npos ? path : path.substr(slash + 1);
}

std::string parentOf(const std::string& path) {
  const auto slash = path.rfind('/');
  return slash == std::string::npos || slash == 0 ? std::string("/") : path.substr(0, slash);
}

bool isInside(const std::string& path, const std::string& folder) {
  return path.size() > folder.size() && path.compare(0, folder.size(), folder) == 0 && path[folder.size()] == '/';
}

// Total bytes of regular files under `path` (the path itself when it's a file).
uint64_t bytesUnder(const std::string& path) {
  struct stat st {};
  if (lstat(path.c_str(), &st) != 0) return 0;
  if (!S_ISDIR(st.st_mode)) return S_ISREG(st.st_mode) ? static_cast<uint64_t>(st.st_size) : 0;
  uint64_t total = 0;
  WalkOptions opts;
  opts.includeHidden = true;
  walk(path, opts, [&](const std::string&, const Entry& e, int) {
    if (e.kind == EntryKind::File) total += e.size;
    return true;
  });
  return total;
}

void keepTimes(const std::string& path, const struct stat& src) {
  struct timespec times[2];
#ifdef __APPLE__  // Host tests on macOS name the fields differently from Linux/Android.
  times[0] = src.st_atimespec;
  times[1] = src.st_mtimespec;
#else
  times[0] = src.st_atim;
  times[1] = src.st_mtim;
#endif
  utimensat(AT_FDCWD, path.c_str(), times, 0);
}

// Copies one regular file via a ".pandora-part" temp file. Returns 0 or errno.
int copyFile(const std::string& from, const std::string& to, const struct stat& st, bool overwrite, TransferControl& ctl) {
  struct stat existing {};
  if (!overwrite && lstat(to.c_str(), &existing) == 0) return EEXIST;
  const std::string part = to + ".pandora-part";
  const int in = open(from.c_str(), O_RDONLY | O_CLOEXEC);
  if (in < 0) return errno;
  const int out = open(part.c_str(), O_WRONLY | O_CREAT | O_TRUNC | O_CLOEXEC, st.st_mode & 0777);
  if (out < 0) {
    const int err = errno;
    close(in);
    return err;
  }
  ctl.setCurrentName(basenameOf(from));
  std::vector<char> buf(kChunk);
  int err = 0;
  while (true) {
    while (ctl.paused.load() && !ctl.cancelled.load()) std::this_thread::sleep_for(std::chrono::milliseconds(100));
    if (ctl.cancelled.load()) {
      err = ECANCELED;
      break;
    }
    const ssize_t n = read(in, buf.data(), buf.size());
    if (n == 0) break;
    if (n < 0) {
      if (errno == EINTR) continue;
      err = errno;
      break;
    }
    ssize_t written = 0;
    while (written < n) {
      const ssize_t w = write(out, buf.data() + written, static_cast<size_t>(n - written));
      if (w < 0) {
        if (errno == EINTR) continue;
        err = errno;
        break;
      }
      written += w;
    }
    if (err) break;
    ctl.bytesDone += static_cast<uint64_t>(n);
  }
  close(in);
  if (close(out) != 0 && !err) err = errno;
  if (err) {
    ::remove(part.c_str());
    return err;
  }
  keepTimes(part, st);
  if (::rename(part.c_str(), to.c_str()) != 0) {
    err = errno;
    ::remove(part.c_str());
    return err;
  }
  return 0;
}

// Copies a file, folder (recursively, merging into an existing folder) or symlink.
int copyAny(const std::string& from, const std::string& to, bool overwrite, TransferControl& ctl) {
  if (ctl.cancelled.load()) return ECANCELED;
  struct stat st {};
  if (lstat(from.c_str(), &st) != 0) return errno;
  if (S_ISREG(st.st_mode)) return copyFile(from, to, st, overwrite, ctl);
  if (S_ISLNK(st.st_mode)) {
    std::vector<char> target(4096);
    const ssize_t n = readlink(from.c_str(), target.data(), target.size() - 1);
    if (n < 0) return errno;
    target[static_cast<size_t>(n)] = '\0';
    if (overwrite) ::remove(to.c_str());
    return symlink(target.data(), to.c_str()) == 0 ? 0 : errno;
  }
  if (!S_ISDIR(st.st_mode)) return ENOTSUP;

  struct stat existing {};
  if (lstat(to.c_str(), &existing) == 0) {
    if (!S_ISDIR(existing.st_mode)) return overwrite ? ENOTDIR : EEXIST;
    if (!overwrite) return EEXIST;
  } else if (mkdir(to.c_str(), st.st_mode & 0777) != 0) {
    return errno;
  }
  int first = 0;
  WalkOptions opts;
  opts.includeHidden = true;
  opts.maxDepth = 1;
  opts.typeOnly = true;
  walk(from, opts, [&](const std::string&, const Entry& e, int) {
    const int err = copyAny(from + "/" + e.name, to + "/" + e.name, overwrite, ctl);
    if (err && !first) first = err;
    return err != ECANCELED;
  });
  if (!first) keepTimes(to, st);
  return first;
}

bool sameDevice(const std::string& source, const std::string& destination) {
  struct stat a {};
  struct stat b {};
  return lstat(source.c_str(), &a) == 0 && stat(parentOf(destination).c_str(), &b) == 0 && a.st_dev == b.st_dev;
}

int transferOne(const TransferItem& item, TransferMode mode, TransferControl& ctl) {
  if (item.source == item.destination) return EINVAL;
  if (isInside(item.destination, item.source)) return EINVAL;  // Folder into itself.
  struct stat dst {};
  const bool existed = lstat(item.destination.c_str(), &dst) == 0;
  if (existed && !item.overwrite) return EEXIST;

  if (mode == TransferMode::Move && sameDevice(item.source, item.destination)) {
    ctl.setCurrentName(basenameOf(item.source));
    // A file replaces atomically; a folder onto an existing folder falls through to copy-merge.
    if (!existed || !S_ISDIR(dst.st_mode)) {
      const uint64_t bytes = bytesUnder(item.source);
      if (::rename(item.source.c_str(), item.destination.c_str()) == 0) {
        ctl.bytesDone += bytes;
        return 0;
      }
      if (errno != EXDEV && errno != ENOTEMPTY && errno != EEXIST) return errno;
    }
  }

  const int err = copyAny(item.source, item.destination, item.overwrite, ctl);
  if (err) {
    // Don't leave half of a new item behind.
    if (!existed) deletePermanently(item.destination);
    return err;
  }
  if (mode == TransferMode::Move) return deletePermanently(item.source);
  return 0;
}

}  // namespace

std::vector<int> transfer(const std::vector<TransferItem>& items, TransferMode mode, TransferControl& control) {
  uint64_t total = 0;
  for (const auto& item : items) total += bytesUnder(item.source);
  control.bytesTotal = total;

  std::vector<int> results(items.size(), 0);
  for (size_t i = 0; i < items.size(); ++i) {
    results[i] = control.cancelled.load() ? ECANCELED : transferOne(items[i], mode, control);
    ++control.itemsDone;
  }
  control.setCurrentName("");
  return results;
}

}  // namespace pandora
