#include <unistd.h>

#include <algorithm>
#include <string>
#include <vector>

#include "fs_helpers.hpp"
#include "harness.hpp"
#include "pandora/scan.hpp"
#include "pandora/search.hpp"
#include "pandora/walk.hpp"

using pandora::Category;
using test::makeDir;
using test::TempDir;
using test::writeFile;

namespace {

// DCIM/Camera/IMG_1.jpg (100), DCIM/Camera/clip.MP4 (300), Download/report.pdf (50),
// Download/app.apk (70), Download/.thumb.jpg (5, hidden), notes (10, no extension)
void buildTree(const TempDir& dir) {
  makeDir(dir / "DCIM");
  makeDir(dir / "DCIM/Camera");
  makeDir(dir / "Download");
  writeFile(dir / "DCIM/Camera/IMG_1.jpg", 100);
  writeFile(dir / "DCIM/Camera/clip.MP4", 300);
  writeFile(dir / "Download/report.pdf", 50);
  writeFile(dir / "Download/app.apk", 70);
  writeFile(dir / "Download/.thumb.jpg", 5);
  writeFile(dir / "notes", 10);
}

}  // namespace

TEST(walk_visits_everything_depth_first) {
  TempDir dir;
  buildTree(dir);
  std::vector<std::string> seen;
  pandora::walk(dir.path, {}, [&](const std::string&, const pandora::Entry& e, int) {
    seen.push_back(e.name);
    return true;
  });
  std::sort(seen.begin(), seen.end());
  CHECK_EQ(seen.size(), size_t{8});  // 3 folders + 5 visible files
  CHECK(std::find(seen.begin(), seen.end(), ".thumb.jpg") == seen.end());
}

TEST(walk_respects_max_depth_and_stop) {
  TempDir dir;
  buildTree(dir);
  int count = 0;
  pandora::walk(dir.path, {.includeHidden = false, .maxDepth = 1}, [&](const std::string&, const pandora::Entry&, int depth) {
    CHECK_EQ(depth, 1);
    ++count;
    return true;
  });
  CHECK_EQ(count, 3);  // DCIM, Download, notes

  int visited = 0;
  pandora::walk(dir.path, {}, [&](const std::string&, const pandora::Entry&, int) { return ++visited < 2; });
  CHECK_EQ(visited, 2);
}

TEST(walk_does_not_follow_directory_symlinks) {
  TempDir dir;
  makeDir(dir / "a");
  symlink(dir.path.c_str(), (dir / "a/loop").c_str());
  int count = 0;
  pandora::walk(dir.path, {}, [&](const std::string&, const pandora::Entry&, int) { return ++count < 100; });
  CHECK_EQ(count, 2);  // a, a/loop
}

TEST(search_matches_case_insensitive_substrings) {
  TempDir dir;
  buildTree(dir);
  const auto r = pandora::searchByName(dir.path, "img");
  CHECK_EQ(r.hits.size(), size_t{1});
  if (!r.hits.empty()) {
    CHECK_EQ(r.hits[0].entry.name, std::string("IMG_1.jpg"));
    CHECK_EQ(r.hits[0].parentPath, dir / "DCIM/Camera");
    // The walk is names-only; hits are stat'ed afterwards so they still carry size and date.
    CHECK(r.hits[0].entry.kind == pandora::EntryKind::File);
    CHECK_EQ(r.hits[0].entry.size, uint64_t{100});
    CHECK(r.hits[0].entry.modifiedMs > 0);
  }
  CHECK(!r.truncated);
  CHECK(pandora::searchByName(dir.path, "").hits.empty());
  CHECK_EQ(pandora::searchByName(dir.path, "camera").hits.size(), size_t{1});
}

TEST(search_honours_limit) {
  TempDir dir;
  buildTree(dir);
  const auto r = pandora::searchByName(dir.path, "o", {.includeHidden = false, .limit = 2, .maxDepth = 0});
  CHECK_EQ(r.hits.size(), size_t{2});
  CHECK(r.truncated);
}

TEST(category_of_uses_extension) {
  CHECK(pandora::categoryOf("IMG_1.JPG") == Category::Photos);
  CHECK(pandora::categoryOf("clip.mp4") == Category::Videos);
  CHECK(pandora::categoryOf("song.flac") == Category::Audio);
  CHECK(pandora::categoryOf("budget.xlsx") == Category::Documents);
  CHECK(pandora::categoryOf("pandora.apk") == Category::Apps);
  CHECK(pandora::categoryOf("photos.zip") == Category::Archives);
  CHECK(pandora::categoryOf("README") == Category::Other);
  CHECK(pandora::categoryOf(".nomedia") == Category::Other);
  CHECK(pandora::categoryOf("trailing.") == Category::Other);
}

TEST(scan_sums_sizes_per_category_including_hidden) {
  TempDir dir;
  buildTree(dir);
  const auto r = pandora::scanCategories(dir.path);
  CHECK_EQ(r[Category::Photos].bytes, uint64_t{105});
  CHECK_EQ(r[Category::Photos].files, uint64_t{2});
  CHECK_EQ(r[Category::Videos].bytes, uint64_t{300});
  CHECK_EQ(r[Category::Documents].bytes, uint64_t{50});
  CHECK_EQ(r[Category::Apps].bytes, uint64_t{70});
  CHECK_EQ(r[Category::Other].bytes, uint64_t{10});
  CHECK_EQ(r.totalBytes, uint64_t{535});
  CHECK_EQ(r.totalFiles, uint64_t{6});
  CHECK_EQ(r.folders, uint64_t{3});
}
