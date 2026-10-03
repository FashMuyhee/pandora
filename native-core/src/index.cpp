#include "pandora/index.hpp"

#include <algorithm>
#include <cctype>
#include <chrono>
#include <cstdio>
#include <cstring>
#include <sys/stat.h>

#include <unordered_map>
#include <unordered_set>

#include "pandora/walk.hpp"

namespace pandora {
namespace {

constexpr char kMagic[4] = {'P', 'N', 'D', 'X'};
constexpr uint32_t kVersion = 1;

std::string lowered(std::string_view s) {
  std::string out(s);
  std::transform(out.begin(), out.end(), out.begin(), [](unsigned char c) { return static_cast<char>(std::tolower(c)); });
  return out;
}

std::string trimmed(std::string path) {
  while (path.size() > 1 && path.back() == '/') path.pop_back();
  return path;
}

bool isInside(const std::string& path, const std::string& dir) {
  return path.size() >= dir.size() && path.compare(0, dir.size(), dir) == 0 &&
         (path.size() == dir.size() || path[dir.size()] == '/');
}

int64_t nowMs() {
  using namespace std::chrono;
  return duration_cast<milliseconds>(system_clock::now().time_since_epoch()).count();
}

// ---- Snapshot encoding (host byte order: the file never leaves the device) -----------------

template <typename T>
void put(std::string& out, T value) {
  out.append(reinterpret_cast<const char*>(&value), sizeof(T));
}

void putString(std::string& out, const std::string& s) {
  put<uint32_t>(out, static_cast<uint32_t>(s.size()));
  out.append(s);
}

struct Reader {
  const std::string& data;
  size_t pos = 0;
  bool ok = true;

  template <typename T>
  T get() {
    T value{};
    if (pos + sizeof(T) > data.size()) {
      ok = false;
      return value;
    }
    std::memcpy(&value, data.data() + pos, sizeof(T));
    pos += sizeof(T);
    return value;
  }

  std::string getString() {
    const auto n = get<uint32_t>();
    if (!ok || pos + n > data.size()) {
      ok = false;
      return {};
    }
    std::string s = data.substr(pos, n);
    pos += n;
    return s;
  }
};

}  // namespace

NameIndex::Built NameIndex::build(const std::string& rootPath) {
  Built out;
  NameIndex& index = out.index;
  ScanResult& scan = out.scan;
  index.root_ = trimmed(rootPath);
  index.builtAtMs_ = nowMs();
  index.dirs_.push_back(index.root_);

  std::vector<bool> dirHidden{false};
  std::unordered_map<std::string, uint32_t> dirIds{{index.root_, 0}};
  // App-private media and caches; never a category preview.
  const std::string androidDir = index.root_ + "/Android";
  // Entries of one folder arrive together, so the parent lookup is cached between them.
  std::string lastParent;
  bool haveParent = false;
  uint32_t dir = 0;

  walk(index.root_, {.includeHidden = true, .maxDepth = 0}, [&](const std::string& parent, const Entry& entry, int) {
    if (!haveParent || parent != lastParent) {
      const auto it = dirIds.find(parent);
      dir = it == dirIds.end() ? 0 : it->second;
      lastParent = parent;
      haveParent = true;
    }
    const bool hidden = entry.hidden || dirHidden[dir];

    if (entry.kind == EntryKind::Directory) {
      ++scan.folders;
      std::string path = parent + "/" + entry.name;
      dirIds.emplace(path, static_cast<uint32_t>(index.dirs_.size()));
      index.dirs_.push_back(std::move(path));
      dirHidden.push_back(hidden);
    } else if (entry.kind == EntryKind::File) {
      auto& bucket = scan.categories[static_cast<size_t>(categoryOf(entry.name))];
      bucket.bytes += entry.size;
      ++bucket.files;
      scan.totalBytes += entry.size;
      ++scan.totalFiles;
      if (!hidden && entry.size > 0 && entry.modifiedMs > bucket.latestMs && !isInside(parent, androidDir)) {
        bucket.latestMs = entry.modifiedMs;
        bucket.latestPath = parent + "/" + entry.name;
      }
    }

    index.nodes_.push_back({dir, entry.kind, hidden, entry.size, entry.modifiedMs, entry.name, lowered(entry.name)});
    return true;
  });
  return out;
}

bool NameIndex::covers(const std::string& path) const { return !root_.empty() && isInside(trimmed(path), root_); }

NameIndex NameIndex::withChanges(const std::vector<std::string>& removed, const std::vector<std::string>& added) const {
  NameIndex out = *this;
  std::vector<std::string> drop;
  for (const auto* list : {&removed, &added}) {
    for (const auto& p : *list) {
      const std::string t = trimmed(p);
      if (t != root_ && covers(t)) drop.push_back(t);
    }
  }

  // Removals: dead folders keep their slot (node ids point into dirs_) but can never match.
  if (!drop.empty()) {
    const std::unordered_set<std::string> exact(drop.begin(), drop.end());
    std::vector<uint8_t> dead(out.dirs_.size(), 0);
    for (size_t i = 1; i < out.dirs_.size(); ++i) {
      for (const auto& d : drop) {
        if (isInside(out.dirs_[i], d)) {
          dead[i] = 1;
          break;
        }
      }
    }
    for (size_t i = 0; i < dead.size(); ++i) {
      if (dead[i]) out.dirs_[i] = std::string(1, '\0');
    }
    out.nodes_.erase(std::remove_if(out.nodes_.begin(), out.nodes_.end(),
                                    [&](const Node& n) { return dead[n.dir] || exact.count(out.dirs_[n.dir] + "/" + n.name) > 0; }),
                     out.nodes_.end());
  }
  if (added.empty()) return out;

  // Additions.
  std::unordered_map<std::string, uint32_t> dirIds;
  for (uint32_t i = 0; i < out.dirs_.size(); ++i) {
    if (!out.dirs_[i].empty() && out.dirs_[i][0] != '\0') dirIds.emplace(out.dirs_[i], i);
  }
  const auto dirIdFor = [&](const std::string& path) -> uint32_t {
    const auto it = dirIds.find(path);
    if (it != dirIds.end()) return it->second;
    const auto id = static_cast<uint32_t>(out.dirs_.size());
    out.dirs_.push_back(path);
    dirIds.emplace(path, id);
    return id;
  };
  // Hidden when any component below the root starts with a dot.
  const auto hiddenPath = [&](const std::string& path) {
    return path.find("/.", root_.size()) != std::string::npos;
  };
  const auto addNode = [&](const std::string& parent, const Entry& e) {
    const std::string full = parent + "/" + e.name;
    out.nodes_.push_back({dirIdFor(parent), e.kind, hiddenPath(full), e.size, e.modifiedMs, e.name, lowered(e.name)});
    if (e.kind == EntryKind::Directory) dirIdFor(full);
  };

  for (const auto& p : added) {
    const std::string t = trimmed(p);
    if (t == root_ || !covers(t)) continue;
    struct stat st {};
    if (lstat(t.c_str(), &st) != 0) continue;
    const auto slash = t.rfind('/');
    Entry self;
    self.name = t.substr(slash + 1);
    self.kind = S_ISDIR(st.st_mode) ? EntryKind::Directory : S_ISREG(st.st_mode) ? EntryKind::File : S_ISLNK(st.st_mode) ? EntryKind::Symlink : EntryKind::Other;
    self.size = S_ISREG(st.st_mode) ? static_cast<uint64_t>(st.st_size) : 0;
    self.modifiedMs = static_cast<int64_t>(st.st_mtime) * 1000;
    addNode(t.substr(0, slash), self);
    if (self.kind == EntryKind::Directory) {
      walk(t, {.includeHidden = true, .maxDepth = 0}, [&](const std::string& parent, const Entry& e, int) {
        addNode(parent, e);
        return true;
      });
    }
  }
  return out;
}

SearchResult NameIndex::search(const std::string& scope, const std::string& query, const SearchOptions& options) const {
  SearchResult result;
  if (query.empty() || options.limit == 0) return result;
  const std::string needle = lowered(query);
  const std::string within = trimmed(scope);
  const bool everywhere = within == root_;

  // Folder membership is decided once per folder, not once per match.
  std::vector<uint8_t> inScope;
  if (!everywhere) {
    inScope.resize(dirs_.size());
    for (size_t i = 0; i < dirs_.size(); ++i) inScope[i] = isInside(dirs_[i], within) ? 1 : 0;
  }

  std::vector<uint32_t> prefix;
  std::vector<uint32_t> inner;
  for (uint32_t i = 0; i < nodes_.size(); ++i) {
    const Node& node = nodes_[i];
    if (node.hidden && !options.includeHidden) continue;
    if (!everywhere && !inScope[node.dir]) continue;
    const auto at = node.lower.find(needle);
    if (at == std::string::npos) continue;
    (at == 0 ? prefix : inner).push_back(i);
  }
  result.scanned = nodes_.size();
  result.truncated = prefix.size() + inner.size() > options.limit;

  const size_t take = std::min(options.limit, prefix.size() + inner.size());
  result.hits.reserve(take);
  for (size_t k = 0; k < take; ++k) {
    const Node& node = nodes_[k < prefix.size() ? prefix[k] : inner[k - prefix.size()]];
    Entry entry;
    entry.name = node.name;
    entry.kind = node.kind;
    entry.size = node.size;
    entry.modifiedMs = node.modifiedMs;
    entry.hidden = !node.name.empty() && node.name[0] == '.';
    result.hits.push_back({dirs_[node.dir], std::move(entry)});
  }
  return result;
}

std::vector<SearchHit> NameIndex::recent(const std::string& scope, size_t limit) const {
  std::vector<SearchHit> out;
  if (limit == 0) return out;
  const std::string within = trimmed(scope);
  const std::string androidDir = root_ + "/Android";
  constexpr std::string_view kPart = ".pandora-part";

  std::vector<uint8_t> eligible(dirs_.size());
  for (size_t i = 0; i < dirs_.size(); ++i) {
    eligible[i] = isInside(dirs_[i], within) && !isInside(dirs_[i], androidDir) ? 1 : 0;
  }
  std::vector<uint32_t> picks;
  for (uint32_t i = 0; i < nodes_.size(); ++i) {
    const Node& n = nodes_[i];
    if (n.kind != EntryKind::File || n.hidden || n.size == 0 || !eligible[n.dir]) continue;
    if (n.name.size() >= kPart.size() && n.name.compare(n.name.size() - kPart.size(), kPart.size(), kPart) == 0) continue;
    picks.push_back(i);
  }
  const size_t take = std::min(limit, picks.size());
  // Ties (same second) fall back to the name so the row doesn't reshuffle between calls.
  std::partial_sort(picks.begin(), picks.begin() + static_cast<std::ptrdiff_t>(take), picks.end(), [&](uint32_t a, uint32_t b) {
    const Node& x = nodes_[a];
    const Node& y = nodes_[b];
    return x.modifiedMs != y.modifiedMs ? x.modifiedMs > y.modifiedMs : x.name < y.name;
  });
  out.reserve(take);
  for (size_t k = 0; k < take; ++k) {
    const Node& n = nodes_[picks[k]];
    Entry entry;
    entry.name = n.name;
    entry.kind = n.kind;
    entry.size = n.size;
    entry.modifiedMs = n.modifiedMs;
    out.push_back({dirs_[n.dir], std::move(entry)});
  }
  return out;
}

CategoryListing NameIndex::inCategory(const std::string& scope, Category category, size_t limit) const {
  CategoryListing out;
  const std::string within = trimmed(scope);
  std::vector<uint8_t> eligible(dirs_.size());
  for (size_t i = 0; i < dirs_.size(); ++i) eligible[i] = isInside(dirs_[i], within) ? 1 : 0;

  std::vector<uint32_t> picks;
  for (uint32_t i = 0; i < nodes_.size(); ++i) {
    const Node& n = nodes_[i];
    if (n.kind != EntryKind::File || !eligible[n.dir] || categoryOf(n.name) != category) continue;
    out.bytes += n.size;
    picks.push_back(i);
  }
  out.files = picks.size();
  out.truncated = picks.size() > limit;
  const size_t take = std::min(limit, picks.size());
  std::partial_sort(picks.begin(), picks.begin() + static_cast<std::ptrdiff_t>(take), picks.end(), [&](uint32_t a, uint32_t b) {
    const Node& x = nodes_[a];
    const Node& y = nodes_[b];
    return x.modifiedMs != y.modifiedMs ? x.modifiedMs > y.modifiedMs : x.name < y.name;
  });
  out.hits.reserve(take);
  for (size_t k = 0; k < take; ++k) {
    const Node& n = nodes_[picks[k]];
    Entry entry;
    entry.name = n.name;
    entry.kind = n.kind;
    entry.size = n.size;
    entry.modifiedMs = n.modifiedMs;
    entry.hidden = n.hidden;
    out.hits.push_back({dirs_[n.dir], std::move(entry)});
  }
  return out;
}

CategoryListing NameIndex::largest(const std::string& scope, uint64_t minBytes, size_t limit) const {
  return find(scope, {.minBytes = minBytes, .limit = limit});
}

CategoryListing NameIndex::find(const std::string& scope, const FileQuery& query) const {
  CategoryListing out;
  const std::string within = trimmed(scope);
  const std::string trashDir = root_ + "/.Pandora";
  const std::string folder = lowered(query.folderName);
  // "/name/" or a trailing "/name" anywhere below the root.
  const auto inNamedFolder = [&](const std::string& dir) {
    if (folder.empty()) return true;
    if (dir.size() <= root_.size()) return false;
    const std::string rel = lowered(std::string_view(dir).substr(root_.size())) + "/";
    return rel.find("/" + folder + "/") != std::string::npos;
  };
  std::vector<uint8_t> eligible(dirs_.size());
  for (size_t i = 0; i < dirs_.size(); ++i) {
    eligible[i] = isInside(dirs_[i], within) && !isInside(dirs_[i], trashDir) && inNamedFolder(dirs_[i]) ? 1 : 0;
  }

  std::vector<uint32_t> picks;
  for (uint32_t i = 0; i < nodes_.size(); ++i) {
    const Node& n = nodes_[i];
    if (n.kind != EntryKind::File || n.size < query.minBytes || !eligible[n.dir]) continue;
    if (query.modifiedBeforeMs > 0 && n.modifiedMs >= query.modifiedBeforeMs) continue;
    if (query.category && categoryOf(n.name) != *query.category) continue;
    out.bytes += n.size;
    picks.push_back(i);
  }
  out.files = picks.size();
  out.truncated = picks.size() > query.limit;
  const size_t take = std::min(query.limit, picks.size());
  // Ties fall back to the name so the list doesn't reshuffle between calls.
  std::partial_sort(picks.begin(), picks.begin() + static_cast<std::ptrdiff_t>(take), picks.end(), [&](uint32_t a, uint32_t b) {
    const Node& x = nodes_[a];
    const Node& y = nodes_[b];
    return x.size != y.size ? x.size > y.size : x.name < y.name;
  });
  out.hits.reserve(take);
  for (size_t k = 0; k < take; ++k) {
    const Node& n = nodes_[picks[k]];
    Entry entry;
    entry.name = n.name;
    entry.kind = n.kind;
    entry.size = n.size;
    entry.modifiedMs = n.modifiedMs;
    entry.hidden = n.hidden;
    out.hits.push_back({dirs_[n.dir], std::move(entry)});
  }
  return out;
}

FolderUsage NameIndex::usage(const std::string& scope) const {
  FolderUsage out;
  const std::string within = trimmed(scope);
  if (!covers(within)) return out;

  // Which direct child each folder belongs to: -1 outside the scope, -2 the scope itself.
  constexpr int32_t kOutside = -1;
  constexpr int32_t kSelf = -2;
  std::unordered_map<std::string, int32_t> slots;
  const auto slotFor = [&](const std::string& name, bool isDirectory) {
    const auto it = slots.find(name);
    if (it != slots.end()) return it->second;
    const auto slot = static_cast<int32_t>(out.items.size());
    out.items.push_back({.name = name, .isDirectory = isDirectory});
    slots.emplace(name, slot);
    return slot;
  };
  std::vector<int32_t> dirSlot(dirs_.size(), kOutside);
  for (size_t i = 0; i < dirs_.size(); ++i) {
    const std::string& d = dirs_[i];
    if (d == within) {
      dirSlot[i] = kSelf;
    } else if (isInside(d, within)) {
      const size_t from = within.size() + 1;
      const size_t slash = d.find('/', from);
      dirSlot[i] = slotFor(d.substr(from, slash == std::string::npos ? std::string::npos : slash - from), true);
    }
  }

  for (const Node& n : nodes_) {
    const int32_t at = dirSlot[n.dir];
    if (at == kOutside) continue;
    if (at == kSelf && n.kind == EntryKind::Directory) {
      slotFor(n.name, true);
      continue;
    }
    if (n.kind != EntryKind::File) continue;
    // Files directly in the scope are items of their own; names are unique within a folder.
    UsageItem& item = out.items[static_cast<size_t>(at == kSelf ? slotFor(n.name, false) : at)];
    item.bytes += n.size;
    ++item.files;
    item.categoryBytes[static_cast<size_t>(categoryOf(n.name))] += n.size;
    out.bytes += n.size;
    ++out.files;
  }
  std::sort(out.items.begin(), out.items.end(), [](const UsageItem& a, const UsageItem& b) {
    return a.bytes != b.bytes ? a.bytes > b.bytes : a.name < b.name;
  });
  return out;
}

std::vector<FolderSize> NameIndex::biggestFolders(const std::string& scope, size_t limit) const {
  std::vector<FolderSize> out;
  const std::string within = trimmed(scope);
  if (!covers(within) || limit == 0) return out;
  const std::string trashDir = root_ + "/.Pandora";
  const size_t n = dirs_.size();

  std::vector<uint64_t> bytes(n, 0);
  std::vector<uint64_t> files(n, 0);
  for (const Node& node : nodes_) {
    if (node.kind != EntryKind::File) continue;
    bytes[node.dir] += node.size;
    ++files[node.dir];
  }
  std::unordered_map<std::string, uint32_t> at;
  at.reserve(n);
  for (uint32_t i = 0; i < n; ++i) at.emplace(dirs_[i], i);
  std::vector<int64_t> parent(n, -1);
  for (uint32_t i = 0; i < n; ++i) {
    const size_t slash = dirs_[i].rfind('/');
    if (dirs_[i] == root_ || slash == std::string::npos) continue;
    const auto it = at.find(dirs_[i].substr(0, slash));
    if (it != at.end()) parent[i] = it->second;
  }
  // Deepest first, so every folder's total is complete before it's added to its parent.
  std::vector<uint32_t> order(n);
  for (uint32_t i = 0; i < n; ++i) order[i] = i;
  std::sort(order.begin(), order.end(), [&](uint32_t a, uint32_t b) { return dirs_[a].size() > dirs_[b].size(); });
  std::vector<uint64_t> biggestChild(n, 0);
  for (const uint32_t i : order) {
    if (parent[i] < 0) continue;
    const auto p = static_cast<size_t>(parent[i]);
    bytes[p] += bytes[i];
    files[p] += files[i];
    biggestChild[p] = std::max(biggestChild[p], bytes[i]);
  }

  std::vector<uint32_t> candidates;
  for (uint32_t i = 0; i < n; ++i) {
    const std::string& d = dirs_[i];
    if (d == within || !isInside(d, within) || isInside(d, trashDir) || bytes[i] == 0) continue;
    // Mostly one subfolder: that subfolder is the better answer.
    if (biggestChild[i] * 10 >= bytes[i] * 7) continue;
    candidates.push_back(i);
  }
  std::sort(candidates.begin(), candidates.end(), [&](uint32_t a, uint32_t b) {
    return bytes[a] != bytes[b] ? bytes[a] > bytes[b] : dirs_[a] < dirs_[b];
  });
  for (const uint32_t i : candidates) {
    const std::string& d = dirs_[i];
    const bool overlaps = std::any_of(out.begin(), out.end(), [&](const FolderSize& f) { return isInside(d, f.path) || isInside(f.path, d); });
    if (overlaps) continue;
    out.push_back({.path = d, .bytes = bytes[i], .files = files[i]});
    if (out.size() >= limit) break;
  }
  return out;
}

bool NameIndex::save(const std::string& file) const {
  std::string out;
  out.reserve(nodes_.size() * 48 + dirs_.size() * 64);
  out.append(kMagic, sizeof(kMagic));
  put<uint32_t>(out, kVersion);
  put<int64_t>(out, builtAtMs_);
  putString(out, root_);
  put<uint32_t>(out, static_cast<uint32_t>(dirs_.size()));
  for (const auto& d : dirs_) putString(out, d);
  put<uint32_t>(out, static_cast<uint32_t>(nodes_.size()));
  for (const auto& n : nodes_) {
    put<uint32_t>(out, n.dir);
    put<uint8_t>(out, static_cast<uint8_t>(n.kind));
    put<uint8_t>(out, n.hidden ? 1 : 0);
    put<uint64_t>(out, n.size);
    put<int64_t>(out, n.modifiedMs);
    putString(out, n.name);
  }

  const std::string tmp = file + ".tmp";
  FILE* f = std::fopen(tmp.c_str(), "wb");
  if (f == nullptr) return false;
  const bool written = std::fwrite(out.data(), 1, out.size(), f) == out.size();
  const bool closed = std::fclose(f) == 0;
  if (!written || !closed || std::rename(tmp.c_str(), file.c_str()) != 0) {
    std::remove(tmp.c_str());
    return false;
  }
  return true;
}

std::optional<NameIndex> NameIndex::load(const std::string& file) {
  FILE* f = std::fopen(file.c_str(), "rb");
  if (f == nullptr) return std::nullopt;
  std::string data;
  char buffer[1 << 16];
  size_t n;
  while ((n = std::fread(buffer, 1, sizeof(buffer), f)) > 0) data.append(buffer, n);
  std::fclose(f);

  if (data.size() < sizeof(kMagic) || std::memcmp(data.data(), kMagic, sizeof(kMagic)) != 0) return std::nullopt;
  Reader in{data, sizeof(kMagic)};
  if (in.get<uint32_t>() != kVersion) return std::nullopt;

  NameIndex index;
  index.builtAtMs_ = in.get<int64_t>();
  index.root_ = in.getString();
  const auto dirCount = in.get<uint32_t>();
  if (!in.ok || dirCount == 0) return std::nullopt;
  index.dirs_.reserve(dirCount);
  for (uint32_t i = 0; i < dirCount && in.ok; ++i) index.dirs_.push_back(in.getString());
  const auto nodeCount = in.get<uint32_t>();
  if (!in.ok) return std::nullopt;
  index.nodes_.reserve(nodeCount);
  for (uint32_t i = 0; i < nodeCount && in.ok; ++i) {
    Node node{};
    node.dir = in.get<uint32_t>();
    node.kind = static_cast<EntryKind>(in.get<uint8_t>());
    node.hidden = in.get<uint8_t>() != 0;
    node.size = in.get<uint64_t>();
    node.modifiedMs = in.get<int64_t>();
    node.name = in.getString();
    if (node.dir >= dirCount) in.ok = false;
    node.lower = lowered(node.name);
    index.nodes_.push_back(std::move(node));
  }
  if (!in.ok) return std::nullopt;
  return index;
}

}  // namespace pandora
