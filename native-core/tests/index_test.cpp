#include <string>

#include "fs_helpers.hpp"
#include "harness.hpp"
#include "pandora/index.hpp"

using pandora::Category;
using pandora::NameIndex;
using test::makeDir;
using test::TempDir;
using test::writeFile;

namespace {

// DCIM/Camera/IMG_1.jpg, DCIM/Camera/clip.mp4, Download/report.pdf, Download/old_report.txt,
// .hidden/secret_report.pdf, Android/media/app/cover.jpg
void buildTree(const TempDir& dir) {
  makeDir(dir / "DCIM");
  makeDir(dir / "DCIM/Camera");
  makeDir(dir / "Download");
  makeDir(dir / ".hidden");
  makeDir(dir / "Android");
  makeDir(dir / "Android/media");
  writeFile(dir / "DCIM/Camera/IMG_1.jpg", 100);
  writeFile(dir / "DCIM/Camera/clip.mp4", 300);
  writeFile(dir / "Download/report.pdf", 50);
  writeFile(dir / "Download/old_report.txt", 5);
  writeFile(dir / ".hidden/secret_report.pdf", 7);
  writeFile(dir / "Android/media/cover.jpg", 9);
}

}  // namespace

TEST(index_search_matches_names_case_insensitively_prefix_first) {
  TempDir dir;
  buildTree(dir);
  const auto built = NameIndex::build(dir.path);
  const auto r = built.index.search(dir.path, "REPORT");
  CHECK_EQ(r.hits.size(), size_t{2});
  CHECK_EQ(r.hits[0].entry.name, std::string("report.pdf"));
  CHECK_EQ(r.hits[0].parentPath, dir / "Download");
  CHECK_EQ(r.hits[0].entry.size, uint64_t{50});
  CHECK_EQ(r.hits[1].entry.name, std::string("old_report.txt"));
  CHECK(!r.truncated);
}

TEST(index_search_skips_hidden_unless_asked) {
  TempDir dir;
  buildTree(dir);
  const auto built = NameIndex::build(dir.path);
  CHECK_EQ(built.index.search(dir.path, "secret").hits.size(), size_t{0});
  CHECK_EQ(built.index.search(dir.path, "secret", {.includeHidden = true}).hits.size(), size_t{1});
}

TEST(index_search_respects_scope_and_limit) {
  TempDir dir;
  buildTree(dir);
  const auto built = NameIndex::build(dir.path);
  CHECK_EQ(built.index.search(dir / "DCIM", "report").hits.size(), size_t{0});
  CHECK_EQ(built.index.search(dir / "Download/", "report").hits.size(), size_t{2});
  CHECK(built.index.covers(dir / "Download"));
  CHECK(!built.index.covers(dir.path + "-other"));
  const auto limited = built.index.search(dir.path, "report", {.limit = 1});
  CHECK_EQ(limited.hits.size(), size_t{1});
  CHECK(limited.truncated);
}

TEST(index_build_scans_categories_and_latest_preview) {
  TempDir dir;
  buildTree(dir);
  const auto built = NameIndex::build(dir.path);
  CHECK_EQ(built.scan[Category::Photos].files, uint64_t{2});
  CHECK_EQ(built.scan[Category::Photos].bytes, uint64_t{109});
  // Android/ media never becomes the preview.
  CHECK_EQ(built.scan[Category::Photos].latestPath, dir / "DCIM/Camera/IMG_1.jpg");
  CHECK_EQ(built.scan[Category::Videos].latestPath, dir / "DCIM/Camera/clip.mp4");
  CHECK_EQ(built.scan[Category::Audio].latestPath, std::string());
}

TEST(index_round_trips_through_a_snapshot) {
  TempDir dir;
  buildTree(dir);
  const auto built = NameIndex::build(dir.path);
  const std::string file = dir / "index.bin";
  CHECK(built.index.save(file));
  const auto loaded = NameIndex::load(file);
  CHECK(loaded.has_value());
  if (!loaded) return;
  CHECK_EQ(loaded->size(), built.index.size());
  CHECK_EQ(loaded->root(), dir.path);
  CHECK_EQ(loaded->builtAtMs(), built.index.builtAtMs());
  CHECK_EQ(loaded->search(dir.path, "clip").hits.size(), size_t{1});
  writeFile(file, 3);
  CHECK(!NameIndex::load(file).has_value());
}

TEST(index_updates_for_changes_made_in_the_app) {
  TempDir dir;
  buildTree(dir);
  const auto built = NameIndex::build(dir.path);

  // Created after the build: invisible until the index learns about it.
  makeDir(dir / "Projects");
  makeDir(dir / "Projects/plans");
  writeFile(dir / "Projects/plans/roadmap.txt", 3);
  writeFile(dir / "Download/new_report.pdf", 4);
  CHECK_EQ(built.index.search(dir.path, "roadmap").hits.size(), size_t{0});

  const auto added = built.index.withChanges({}, {dir / "Projects", dir / "Download/new_report.pdf"});
  CHECK_EQ(added.search(dir.path, "roadmap").hits.size(), size_t{1});
  CHECK_EQ(added.search(dir.path, "plans").hits.size(), size_t{1});
  CHECK_EQ(added.search(dir.path, "report").hits.size(), size_t{3});
  // Scoped searches see the new folder too.
  CHECK_EQ(added.search(dir / "Projects", "road").hits.size(), size_t{1});

  // Removing a folder drops everything inside it; re-adding never duplicates.
  const auto removed = added.withChanges({dir / "DCIM", dir / "Download/report.pdf"}, {dir / "Download/new_report.pdf"});
  CHECK_EQ(removed.search(dir.path, "IMG").hits.size(), size_t{0});
  CHECK_EQ(removed.search(dir.path, "clip").hits.size(), size_t{0});
  CHECK_EQ(removed.search(dir.path, "report").hits.size(), size_t{2});  // old_report.txt + new_report.pdf
  CHECK_EQ(removed.search(dir.path, "new_report").hits.size(), size_t{1});
}
