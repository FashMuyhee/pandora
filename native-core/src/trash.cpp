#include "pandora/trash.hpp"

#include <ftw.h>
#include <sys/stat.h>
#include <unistd.h>

#include <algorithm>
#include <atomic>
#include <cerrno>
#include <climits>
#include <exception>
#include <cstdio>
#include <fstream>
#include <sstream>

#include "pandora/walk.hpp"

namespace pandora {
namespace {

std::string filesDir(const std::string& root) { return root + "/files"; }
std::string infoDir(const std::string& root) { return root + "/info"; }

// mkdir -p. Returns 0 or errno.
int makeDirs(const std::string& path) {
  if (path.empty()) return 0;
  struct stat st {};
  if (stat(path.c_str(), &st) == 0) return S_ISDIR(st.st_mode) ? 0 : ENOTDIR;
  const auto slash = path.rfind('/');
  if (slash != std::string::npos && slash > 0) {
    if (const int err = makeDirs(path.substr(0, slash))) return err;
  }
  if (mkdir(path.c_str(), 0775) != 0 && errno != EEXIST) return errno;
  return 0;
}

int ensureTrash(const std::string& root) {
  if (const int err = makeDirs(filesDir(root))) return err;
  if (const int err = makeDirs(infoDir(root))) return err;
  const std::string nomedia = root + "/.nomedia";
  if (access(nomedia.c_str(), F_OK) != 0) std::ofstream(nomedia).flush();
  return 0;
}

// Newlines and '%' are escaped so a path always fits on one line of the record.
std::string escape(const std::string& s) {
  std::string out;
  for (const char c : s) {
    if (c == '%') out += "%25";
    else if (c == '\n') out += "%0A";
    else out += c;
  }
  return out;
}

std::string unescape(const std::string& s) {
  std::string out;
  for (size_t i = 0; i < s.size(); ++i) {
    if (s.compare(i, 3, "%25") == 0) {
      out += '%';
      i += 2;
    } else if (s.compare(i, 3, "%0A") == 0) {
      out += '\n';
      i += 2;
    } else {
      out += s[i];
    }
  }
  return out;
}

std::string basenameOf(const std::string& path) {
  const auto slash = path.rfind('/');
  return slash == std::string::npos ? path : path.substr(slash + 1);
}

uint64_t sizeOf(const std::string& path, EntryKind kind, uint64_t fileSize) {
  if (kind != EntryKind::Directory) return fileSize;
  uint64_t total = 0;
  WalkOptions opts;
  opts.includeHidden = true;
  opts.typeOnly = false;
  walk(path, opts, [&](const std::string&, const Entry& e, int) {
    if (e.kind == EntryKind::File) total += e.size;
    return true;
  });
  return total;
}

EntryKind kindOf(const struct stat& st) {
  if (S_ISDIR(st.st_mode)) return EntryKind::Directory;
  if (S_ISREG(st.st_mode)) return EntryKind::File;
  if (S_ISLNK(st.st_mode)) return EntryKind::Symlink;
  return EntryKind::Other;
}

int kindCode(EntryKind k) { return static_cast<int>(k); }

std::string newId(int64_t nowMs) {
  static std::atomic<uint32_t> counter{0};
  return std::to_string(nowMs) + "-" + std::to_string(getpid()) + "-" + std::to_string(counter++);
}

bool writeRecord(const std::string& file, const TrashRecord& r) {
  std::ofstream out(file);
  out << "path=" << escape(r.originalPath) << "\n"
      << "deleted=" << r.deletedAtMs << "\n"
      << "size=" << r.size << "\n"
      << "kind=" << kindCode(r.kind) << "\n";
  return static_cast<bool>(out);
}

bool readRecord(const std::string& root, const std::string& id, TrashRecord& r) {
  std::ifstream in(infoDir(root) + "/" + id);
  if (!in) return false;
  r.id = id;
  std::string line;
  while (std::getline(in, line)) {
    const auto eq = line.find('=');
    if (eq == std::string::npos) continue;
    const std::string key = line.substr(0, eq);
    const std::string value = line.substr(eq + 1);
    // A damaged record (e.g. cut short by a power loss) must not take the whole trash down:
    // a bad number is left at its default instead of throwing out of listTrash/purgeTrash.
    try {
      if (key == "path") r.originalPath = unescape(value);
      else if (key == "deleted") r.deletedAtMs = std::stoll(value);
      else if (key == "size") r.size = std::stoull(value);
      else if (key == "kind") r.kind = static_cast<EntryKind>(std::stoi(value));
    } catch (const std::exception&) {
    }
  }
  r.name = basenameOf(r.originalPath);
  return !r.originalPath.empty();
}

// "photo.jpg" -> "photo (n).jpg"; folders and dot files get the suffix at the end.
std::string numbered(const std::string& path, int n, bool isFolder) {
  const auto slash = path.rfind('/');
  const std::string dir = slash == std::string::npos ? "" : path.substr(0, slash + 1);
  const std::string name = path.substr(dir.size());
  const auto dot = name.rfind('.');
  const std::string suffix = " (" + std::to_string(n) + ")";
  if (isFolder || dot == std::string::npos || dot == 0) return dir + name + suffix;
  return dir + name.substr(0, dot) + suffix + name.substr(dot);
}

int removeOne(const char* path, const struct stat*, int, struct FTW*) {
  return ::remove(path) == 0 ? 0 : errno;
}

}  // namespace

std::vector<TrashMove> moveToTrash(const std::vector<std::string>& paths, const std::string& trashRoot, int64_t nowMs) {
  std::vector<TrashMove> results(paths.size());
  if (const int err = ensureTrash(trashRoot)) {
    for (auto& r : results) r.error = err;
    return results;
  }
  for (size_t i = 0; i < paths.size(); ++i) {
    struct stat st {};
    if (lstat(paths[i].c_str(), &st) != 0) {
      results[i].error = errno;
      continue;
    }
    TrashRecord rec;
    rec.id = newId(nowMs);
    rec.originalPath = paths[i];
    rec.deletedAtMs = nowMs;
    rec.kind = kindOf(st);
    rec.size = sizeOf(paths[i], rec.kind, static_cast<uint64_t>(st.st_size));
    const std::string info = infoDir(trashRoot) + "/" + rec.id;
    // Record first: a crash after the move still leaves a restorable item.
    if (!writeRecord(info, rec)) {
      results[i].error = EIO;
      continue;
    }
    if (::rename(paths[i].c_str(), (filesDir(trashRoot) + "/" + rec.id).c_str()) != 0) {
      results[i].error = errno;
      ::remove(info.c_str());
      continue;
    }
    results[i].id = rec.id;
  }
  return results;
}

std::vector<TrashRecord> listTrash(const std::string& trashRoot) {
  std::vector<TrashRecord> records;
  WalkOptions opts;
  opts.includeHidden = true;
  opts.maxDepth = 1;
  opts.typeOnly = true;
  walk(infoDir(trashRoot), opts, [&](const std::string&, const Entry& e, int) {
    TrashRecord r;
    struct stat st {};
    if (readRecord(trashRoot, e.name, r) && lstat((filesDir(trashRoot) + "/" + e.name).c_str(), &st) == 0) {
      records.push_back(std::move(r));
    }
    return true;
  });
  std::sort(records.begin(), records.end(), [](const TrashRecord& a, const TrashRecord& b) { return a.deletedAtMs > b.deletedAtMs; });
  return records;
}

TrashRestore restoreFromTrash(const std::string& trashRoot, const std::string& id) {
  TrashRestore result;
  TrashRecord rec;
  if (!readRecord(trashRoot, id, rec)) {
    result.error = ENOENT;
    return result;
  }
  const std::string source = filesDir(trashRoot) + "/" + id;
  const auto slash = rec.originalPath.rfind('/');
  if (slash != std::string::npos && slash > 0) {
    if (const int err = makeDirs(rec.originalPath.substr(0, slash))) {
      result.error = err;
      return result;
    }
  }
  std::string target = rec.originalPath;
  struct stat st {};
  for (int n = 1; lstat(target.c_str(), &st) == 0; ++n) target = numbered(rec.originalPath, n, rec.kind == EntryKind::Directory);
  if (::rename(source.c_str(), target.c_str()) != 0) {
    result.error = errno;
    return result;
  }
  ::remove((infoDir(trashRoot) + "/" + id).c_str());
  result.restoredPath = target;
  return result;
}

int deletePermanently(const std::string& path) {
  struct stat st {};
  if (lstat(path.c_str(), &st) != 0) return errno;
  if (!S_ISDIR(st.st_mode)) return ::remove(path.c_str()) == 0 ? 0 : errno;
  // Depth-first, physical: children before parents, symlinks removed rather than followed.
  const int rc = nftw(path.c_str(), removeOne, 32, FTW_DEPTH | FTW_PHYS);
  return rc == 0 ? 0 : (rc > 0 ? rc : errno);
}

int deleteFromTrash(const std::string& trashRoot, const std::string& id) {
  const int err = deletePermanently(filesDir(trashRoot) + "/" + id);
  if (err != 0 && err != ENOENT) return err;
  ::remove((infoDir(trashRoot) + "/" + id).c_str());
  return 0;
}

int purgeTrash(const std::string& trashRoot, int64_t cutoffMs) {
  int removed = 0;
  for (const auto& r : listTrash(trashRoot)) {
    if (r.deletedAtMs < cutoffMs && deleteFromTrash(trashRoot, r.id) == 0) ++removed;
  }
  return removed;
}

}  // namespace pandora
