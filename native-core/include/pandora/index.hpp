#pragma once

#include <array>
#include <cstdint>
#include <optional>
#include <string>
#include <vector>

#include "pandora/entry.hpp"
#include "pandora/scan.hpp"
#include "pandora/search.hpp"

namespace pandora {

// Files of one category (see NameIndex::inCategory).
struct CategoryListing {
  std::vector<SearchHit> hits;
  uint64_t files = 0;
  uint64_t bytes = 0;
  bool truncated = false;
};

// One direct child of a folder, with everything inside it (the storage analyzer).
struct UsageItem {
  std::string name;
  bool isDirectory = false;
  uint64_t bytes = 0;
  uint64_t files = 0;
  // Bytes per category (index = Category).
  std::array<uint64_t, kCategoryCount> categoryBytes{};
};

// What a folder holds, split by direct child (see NameIndex::usage).
struct FolderUsage {
  // Largest first; empty folders included (0 bytes).
  std::vector<UsageItem> items;
  uint64_t bytes = 0;
  uint64_t files = 0;
};

// A folder and everything inside it (NameIndex::biggestFolders).
struct FolderSize {
  std::string path;
  uint64_t bytes = 0;
  uint64_t files = 0;
};

// Which files NameIndex::find returns (the Clean tab's groups). Empty fields match everything.
struct FileQuery {
  // Only files last modified before this time (ms); 0 for any age.
  int64_t modifiedBeforeMs = 0;
  // Only files inside a folder with this name, anywhere below the indexed root
  // (case-insensitive, e.g. "screenshots" or ".thumbnails").
  std::string folderName;
  // Only files of this category.
  std::optional<Category> category;
  uint64_t minBytes = 0;
  size_t limit = 5000;
};

// In-memory name index of a storage root (SearchIndexing artboard). One walk fills it and the
// category scan; a search is then a scan over lowercased names in memory instead of a FUSE walk.
class NameIndex {
 public:
  struct Built;

  // Walks `root` (hidden entries included, so the scan counts them too), several folders at a
  // time. With `reuse` (an earlier index of the same root), a folder whose modification time is
  // unchanged keeps its entries from `reuse` instead of being read again: adding, removing or
  // renaming anything in a folder changes its time, so only changed folders are listed. A file
  // rewritten in place keeps its old size until it is reported (withChanges) or a full build.
  static Built build(const std::string& root, const NameIndex* reuse = nullptr);

  // Case-insensitive substring match under `scope` (the root or any folder inside it). Names that
  // start with the query come first; `truncated` is set when more than `limit` matched.
  SearchResult search(const std::string& scope, const std::string& query, const SearchOptions& options = {}) const;

  // Newest visible files under `scope`, most recently modified first (Home's "Recent" row).
  // Skips hidden entries, empty files, unfinished copies (".pandora-part") and app-private data
  // under <root>/Android.
  std::vector<SearchHit> recent(const std::string& scope, size_t limit) const;

  // Every file of `category` under `scope` (hidden ones and app data included, so the totals
  // match the category scan), most recently modified first. `files`/`bytes` count all matches;
  // `hits` stops at `limit`.
  CategoryListing inCategory(const std::string& scope, Category category, size_t limit) const;

  // Files of at least `minBytes` under `scope`, largest first (the Large files tool). Hidden
  // files and app data are included; Pandora's own trash (<root>/.Pandora) is not, since its
  // files are already on their way out. `files`/`bytes` count all matches.
  CategoryListing largest(const std::string& scope, uint64_t minBytes, size_t limit) const;

  // Sizes of everything under `scope`, per direct child (folders recursive). Hidden entries and
  // app data are included: they take space too. Empty when `scope` isn't indexed.
  FolderUsage usage(const std::string& scope) const;

  // The folders under `scope` where space actually sits, largest first: a folder whose space is
  // mostly (70%+) in one subfolder gives way to that subfolder, and no folder is listed together
  // with one inside it. Pandora's trash (<root>/.Pandora) is left out.
  std::vector<FolderSize> biggestFolders(const std::string& scope, size_t limit) const;

  // Files under `scope` matching `query`, largest first. Pandora's trash (<root>/.Pandora) is
  // left out. `files`/`bytes` count all matches; `hits` stops at `query.limit`.
  CategoryListing find(const std::string& scope, const FileQuery& query) const;

  // True when `path` is the indexed root or inside it.
  bool covers(const std::string& path) const;

  // A copy updated for changes Pandora made itself (create, rename, delete, copy, move), so new
  // names are searchable without waiting for the next full rebuild. `removed` paths and
  // everything inside them are dropped; `added` paths are read from disk and inserted (folders
  // are walked recursively). Added paths are dropped first as well, so a replace never
  // duplicates. Paths outside the root are ignored.
  NameIndex withChanges(const std::vector<std::string>& removed, const std::vector<std::string>& added) const;

  // Binary snapshot, written to a temp file and renamed into place. Returns false on I/O error.
  bool save(const std::string& file) const;
  // nullopt when the file is missing, from another format version, or corrupt.
  static std::optional<NameIndex> load(const std::string& file);

  const std::string& root() const { return root_; }
  size_t size() const { return nodes_.size(); }
  int64_t builtAtMs() const { return builtAtMs_; }

 private:
  struct Node {
    uint32_t dir;
    EntryKind kind;
    // The entry or one of its ancestors is hidden.
    bool hidden;
    // Files only (Other for the rest); classified once instead of per query.
    Category category;
    uint64_t size;
    int64_t modifiedMs;
    std::string name;
    std::string lower;
  };

  std::string root_;
  int64_t builtAtMs_ = 0;
  // Full folder paths; dirs_[0] is the root. Nodes point into it.
  std::vector<std::string> dirs_;
  // Each folder's modification time (ns) when it was read, for `build(root, reuse)`; 0 forces a
  // fresh read (unknown, unreadable, or changed too recently to trust).
  std::vector<int64_t> dirMtimeNs_;
  std::vector<Node> nodes_;
};

struct NameIndex::Built {
  NameIndex index;
  ScanResult scan;
};

}  // namespace pandora
