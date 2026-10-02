#pragma once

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

// In-memory name index of a storage root (SearchIndexing artboard). One walk fills it and the
// category scan; a search is then a scan over lowercased names in memory instead of a FUSE walk.
class NameIndex {
 public:
  struct Built;

  // Walks `root` (hidden entries included, so the scan counts them too).
  static Built build(const std::string& root);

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
    uint64_t size;
    int64_t modifiedMs;
    std::string name;
    std::string lower;
  };

  std::string root_;
  int64_t builtAtMs_ = 0;
  // Full folder paths; dirs_[0] is the root. Nodes point into it.
  std::vector<std::string> dirs_;
  std::vector<Node> nodes_;
};

struct NameIndex::Built {
  NameIndex index;
  ScanResult scan;
};

}  // namespace pandora
