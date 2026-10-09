#include "pandora/transfer.hpp"

#include <fcntl.h>
#include <sys/stat.h>
#include <sys/time.h>
#include <unistd.h>

#include <cerrno>
#include <chrono>
#include <cstdio>
#include <cstring>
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

// Bytes of regular files, and the number of files and links, under `path` (or `path` itself).
struct Totals {
  uint64_t bytes = 0;
  int files = 0;
};

Totals totalsUnder(const std::string& path) {
  struct stat st {};
  if (lstat(path.c_str(), &st) != 0) return {};
  if (!S_ISDIR(st.st_mode)) return {S_ISREG(st.st_mode) ? static_cast<uint64_t>(st.st_size) : 0, 1};
  Totals total;
  WalkOptions opts;
  opts.includeHidden = true;
  walk(path, opts, [&](const std::string&, const Entry& e, int) {
    if (e.kind == EntryKind::File || e.kind == EntryKind::Symlink) total.files++;
    if (e.kind == EntryKind::File) total.bytes += e.size;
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

const struct timespec& mtimeOf(const struct stat& st) {
#ifdef __APPLE__
  return st.st_mtimespec;
#else
  return st.st_mtim;
#endif
}

// A copy made earlier by Pandora: same size and the exact same modified time (copies keep the
// source's time to the nanosecond, so a different file almost never matches by chance).
bool sameFile(const struct stat& a, const struct stat& b) {
  return S_ISREG(b.st_mode) && a.st_size == b.st_size && mtimeOf(a).tv_sec == mtimeOf(b).tv_sec && mtimeOf(a).tv_nsec == mtimeOf(b).tv_nsec;
}

// Reads up to `n` bytes, retrying short reads (FUSE returns them). Returns bytes read, or -1.
ssize_t readFull(int fd, char* buf, size_t n) {
  size_t got = 0;
  while (got < n) {
    const ssize_t r = read(fd, buf + got, n - got);
    if (r < 0 && errno == EINTR) continue;
    if (r < 0) return -1;
    if (r == 0) break;
    got += static_cast<size_t>(r);
  }
  return static_cast<ssize_t>(got);
}

// True when both files hold the same bytes. Only asked once size and timestamp already match, so
// it never runs for an ordinary copy. Size + mtime alone isn't enough: coarse timestamps (FAT/exFAT
// cards, the kernel's coarse clock) give different files the same mtime, and Replace would then
// silently keep the old content.
bool sameContent(const std::string& a, const std::string& b) {
  const int fa = open(a.c_str(), O_RDONLY | O_CLOEXEC);
  if (fa < 0) return false;
  const int fb = open(b.c_str(), O_RDONLY | O_CLOEXEC);
  if (fb < 0) {
    close(fa);
    return false;
  }
  std::vector<char> ba(kChunk), bb(kChunk);
  bool same = true;
  while (true) {
    const ssize_t na = readFull(fa, ba.data(), ba.size());
    const ssize_t nb = readFull(fb, bb.data(), bb.size());
    if (na < 0 || na != nb || std::memcmp(ba.data(), bb.data(), static_cast<size_t>(na)) != 0) {
      same = false;
      break;
    }
    if (na == 0) break;
  }
  close(fa);
  close(fb);
  return same;
}

// Temp file a copy is written to before it's renamed into place: "<dest>.pandora-part", or a
// short hidden name next to it when that would pass the 255-byte name limit (long file names).
std::string partPathFor(const std::string& to) {
  constexpr const char* kSuffix = ".pandora-part";
  if (basenameOf(to).size() + std::strlen(kSuffix) <= 255) return to + kSuffix;
  static std::atomic<uint64_t> counter{0};
  return parentOf(to) + "/.pandora-part-" + std::to_string(getpid()) + "-" + std::to_string(counter++);
}

// Copies one regular file via a ".pandora-part" temp file. Returns 0 or errno. When replacing a
// file that is already an identical copy (same size, timestamp and bytes, e.g. a retried folder),
// it's counted as done without copying.
int copyFile(const std::string& from, const std::string& to, const struct stat& st, bool overwrite, TransferControl& ctl) {
  struct stat existing {};
  const bool there = lstat(to.c_str(), &existing) == 0;
  if (there && !overwrite) return EEXIST;
  if (there && sameFile(st, existing) && sameContent(from, to)) {
    ctl.bytesDone += static_cast<uint64_t>(st.st_size);
    return 0;
  }
  const std::string part = partPathFor(to);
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

// A file or link is in place: count it and, for a move, delete its source.
int finishFile(const std::string& from, bool move, TransferControl& ctl) {
  ++ctl.filesDone;
  return move && ::remove(from.c_str()) != 0 ? errno : 0;
}

// Copies a file, folder (recursively, merging into an existing folder) or symlink. With `move`,
// each source file is deleted as soon as its copy is in place and emptied folders are removed,
// so an interrupted move never leaves a file in both places or in neither.
int copyAny(const std::string& from, const std::string& to, bool overwrite, bool move, TransferControl& ctl) {
  if (ctl.cancelled.load()) return ECANCELED;
  struct stat st {};
  if (lstat(from.c_str(), &st) != 0) return errno;
  if (S_ISREG(st.st_mode)) {
    const int err = copyFile(from, to, st, overwrite, ctl);
    return err ? err : finishFile(from, move, ctl);
  }
  if (S_ISLNK(st.st_mode)) {
    std::vector<char> target(4096);
    const ssize_t n = readlink(from.c_str(), target.data(), target.size() - 1);
    if (n < 0) return errno;
    target[static_cast<size_t>(n)] = '\0';
    if (overwrite) ::remove(to.c_str());
    if (symlink(target.data(), to.c_str()) != 0) return errno;
    return finishFile(from, move, ctl);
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
  // Names first: a move deletes entries as it goes, and deleting during readdir can skip some.
  std::vector<std::string> names;
  walk(from, opts, [&](const std::string&, const Entry& e, int) {
    names.push_back(e.name);
    return true;
  });
  for (const auto& name : names) {
    const int err = copyAny(from + "/" + name, to + "/" + name, overwrite, move, ctl);
    if (err && !first) first = err;
    if (err == ECANCELED) break;
  }
  if (!first) keepTimes(to, st);
  if (!first && move && rmdir(from.c_str()) != 0) first = errno;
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
      const Totals totals = totalsUnder(item.source);
      if (::rename(item.source.c_str(), item.destination.c_str()) == 0) {
        ctl.bytesDone += totals.bytes;
        ctl.filesDone += totals.files;
        return 0;
      }
      if (errno != EXDEV && errno != ENOTEMPTY && errno != EEXIST) return errno;
    }
  }

  const bool move = mode == TransferMode::Move;
  const int err = copyAny(item.source, item.destination, item.overwrite, move, ctl);
  // A failed copy doesn't leave half of a new item behind. A cancel keeps what finished (only
  // the interrupted file was removed), and a move never deletes copies whose sources are gone.
  if (err && err != ECANCELED && !move && !existed) deletePermanently(item.destination);
  return err;
}

}  // namespace

std::vector<int> transfer(const std::vector<TransferItem>& items, TransferMode mode, TransferControl& control) {
  Totals total;
  for (const auto& item : items) {
    const Totals t = totalsUnder(item.source);
    total.bytes += t.bytes;
    total.files += t.files;
  }
  control.bytesTotal = total.bytes;
  control.filesTotal = total.files;

  std::vector<int> results(items.size(), 0);
  for (size_t i = 0; i < items.size(); ++i) {
    results[i] = control.cancelled.load() ? ECANCELED : transferOne(items[i], mode, control);
    ++control.itemsDone;
  }
  control.setCurrentName("");
  return results;
}

}  // namespace pandora
