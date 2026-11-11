#include <string>
#include <sys/time.h>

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

TEST(index_recent_lists_newest_visible_files_first) {
  TempDir dir;
  buildTree(dir);
  writeFile(dir / "Download/empty.txt", 0);
  writeFile(dir / "Download/movie.mp4.pandora-part", 8);
  const auto stamp = [&](const std::string& path, time_t seconds) {
    struct timeval times[2] = {{seconds, 0}, {seconds, 0}};
    utimes(path.c_str(), times);
  };
  stamp(dir / "DCIM/Camera/IMG_1.jpg", 1000);
  stamp(dir / "DCIM/Camera/clip.mp4", 3000);
  stamp(dir / "Download/report.pdf", 2000);
  stamp(dir / "Download/old_report.txt", 500);
  stamp(dir / ".hidden/secret_report.pdf", 9000);
  stamp(dir / "Android/media/cover.jpg", 9000);
  stamp(dir / "Download/empty.txt", 9000);
  stamp(dir / "Download/movie.mp4.pandora-part", 9000);
  const auto built = NameIndex::build(dir.path);

  const auto top = built.index.recent(dir.path, 3);
  CHECK_EQ(top.size(), size_t{3});
  CHECK_EQ(top[0].entry.name, std::string("clip.mp4"));
  CHECK_EQ(top[0].parentPath, dir / "DCIM/Camera");
  CHECK_EQ(top[1].entry.name, std::string("report.pdf"));
  CHECK_EQ(top[2].entry.name, std::string("IMG_1.jpg"));
  CHECK_EQ(top[0].entry.modifiedMs, int64_t{3000000});

  // Scoped, and never more than there are.
  const auto scoped = built.index.recent(dir / "Download", 10);
  CHECK_EQ(scoped.size(), size_t{2});
  CHECK_EQ(scoped[0].entry.name, std::string("report.pdf"));
  CHECK_EQ(built.index.recent(dir.path, 0).size(), size_t{0});
}

TEST(index_in_category_lists_every_file_and_matches_the_scan) {
  TempDir dir;
  buildTree(dir);
  makeDir(dir / "Movies");
  makeDir(dir / "Android/media/chat");
  writeFile(dir / "Android/media/chat/video1.mp4", 40);
  writeFile(dir / "Movies/film.MKV", 30);
  writeFile(dir / ".hidden/old.mp4", 20);
  const auto stamp = [&](const std::string& path, time_t seconds) {
    struct timeval times[2] = {{seconds, 0}, {seconds, 0}};
    utimes(path.c_str(), times);
  };
  stamp(dir / "Movies/film.MKV", 5000);
  stamp(dir / "Android/media/chat/video1.mp4", 4000);
  stamp(dir / "DCIM/Camera/clip.mp4", 3000);
  stamp(dir / ".hidden/old.mp4", 1000);
  const auto built = NameIndex::build(dir.path);
  const auto& total = built.scan[Category::Videos];

  const auto all = built.index.inCategory(dir.path, Category::Videos, 100);
  CHECK_EQ(all.files, total.files);
  CHECK_EQ(all.bytes, total.bytes);
  CHECK_EQ(all.hits.size(), static_cast<size_t>(total.files));
  CHECK(!all.truncated);
  CHECK_EQ(all.hits[0].entry.name, std::string("film.MKV"));
  CHECK_EQ(all.hits[1].entry.name, std::string("video1.mp4"));
  CHECK_EQ(all.hits[3].entry.name, std::string("old.mp4"));
  CHECK(all.hits[3].entry.hidden);

  const auto capped = built.index.inCategory(dir.path, Category::Videos, 1);
  CHECK_EQ(capped.hits.size(), size_t{1});
  CHECK_EQ(capped.files, total.files);
  CHECK(capped.truncated);

  const auto scoped = built.index.inCategory(dir / "Movies", Category::Videos, 100);
  CHECK_EQ(scoped.files, uint64_t{1});
  CHECK_EQ(scoped.bytes, uint64_t{30});
}

TEST(index_largest_lists_big_files_biggest_first_without_trash) {
  TempDir dir;
  buildTree(dir);  // sizes: clip.mp4 300, IMG_1.jpg 100, report.pdf 50, cover.jpg 9 ...
  makeDir(dir / ".Pandora");
  makeDir(dir / ".Pandora/Trash");
  writeFile(dir / ".Pandora/Trash/old.mkv", 500);
  const auto built = NameIndex::build(dir.path);

  const auto big = built.index.largest(dir.path, 50, 100);
  CHECK_EQ(big.files, uint64_t{3});
  CHECK_EQ(big.bytes, uint64_t{450});
  CHECK_EQ(big.hits[0].entry.name, std::string("clip.mp4"));
  CHECK_EQ(big.hits[1].entry.name, std::string("IMG_1.jpg"));
  CHECK_EQ(big.hits[2].entry.name, std::string("report.pdf"));

  const auto capped = built.index.largest(dir.path, 50, 1);
  CHECK_EQ(capped.hits.size(), size_t{1});
  CHECK_EQ(capped.files, uint64_t{3});
  CHECK(capped.truncated);

  CHECK_EQ(built.index.largest(dir / "Download", 1, 100).files, uint64_t{2});
}

TEST(index_usage_sums_direct_children_recursively) {
  TempDir dir;
  buildTree(dir);
  writeFile(dir / "notes.txt", 11);
  makeDir(dir / "Empty");
  const auto built = NameIndex::build(dir.path);
  const auto u = built.index.usage(dir.path);
  CHECK_EQ(u.bytes, uint64_t{100 + 300 + 50 + 5 + 7 + 9 + 11});
  CHECK_EQ(u.files, uint64_t{7});
  // Largest first: DCIM (400), Download (55), notes.txt (11), Android (9), .hidden (7), Empty (0).
  CHECK_EQ(u.items.size(), size_t{6});
  CHECK_EQ(u.items[0].name, std::string("DCIM"));
  CHECK(u.items[0].isDirectory);
  CHECK_EQ(u.items[0].bytes, uint64_t{400});
  CHECK_EQ(u.items[0].files, uint64_t{2});
  CHECK_EQ(u.items[0].categoryBytes[static_cast<size_t>(Category::Videos)], uint64_t{300});
  CHECK_EQ(u.items[2].name, std::string("notes.txt"));
  CHECK(!u.items[2].isDirectory);
  CHECK_EQ(u.items[5].name, std::string("Empty"));
  CHECK_EQ(u.items[5].bytes, uint64_t{0});

  const auto sub = built.index.usage(dir / "DCIM/");
  CHECK_EQ(sub.items.size(), size_t{1});
  CHECK_EQ(sub.items[0].name, std::string("Camera"));
  CHECK_EQ(built.index.usage("/elsewhere").items.size(), size_t{0});
}

TEST(index_find_filters_by_age_folder_category_and_skips_trash) {
  TempDir dir;
  buildTree(dir);
  makeDir(dir / "Pictures");
  makeDir(dir / "Pictures/Screenshots");
  makeDir(dir / ".Pandora");
  writeFile(dir / "Pictures/Screenshots/shot.png", 40);
  writeFile(dir / ".Pandora/trashed.png", 70);
  // Two days old.
  const auto old = dir / "Download/report.pdf";
  struct timeval times[2] = {{0, 0}, {0, 0}};
  gettimeofday(&times[0], nullptr);
  times[0].tv_sec -= 2 * 86400;
  times[1] = times[0];
  utimes(old.c_str(), times);

  const auto built = NameIndex::build(dir.path);
  const auto& index = built.index;
  const int64_t dayAgo = index.builtAtMs() - 86400000;
  const auto aged = index.find(dir / "Download", {.modifiedBeforeMs = dayAgo});
  CHECK_EQ(aged.files, uint64_t{1});
  CHECK_EQ(aged.hits[0].entry.name, std::string("report.pdf"));

  const auto shots = index.find(dir.path, {.folderName = "SCREENSHOTS"});
  CHECK_EQ(shots.files, uint64_t{1});
  CHECK_EQ(shots.hits[0].entry.name, std::string("shot.png"));

  const auto photos = index.find(dir.path, {.category = Category::Photos});
  // IMG_1.jpg, cover.jpg, shot.png — the trashed png is left out.
  CHECK_EQ(photos.files, uint64_t{3});
  CHECK_EQ(photos.hits[0].entry.name, std::string("IMG_1.jpg"));

  const auto limited = index.find(dir.path, {.minBytes = 10, .limit = 2});
  CHECK_EQ(limited.hits.size(), size_t{2});
  CHECK(limited.truncated);
  CHECK_EQ(limited.hits[0].entry.name, std::string("clip.mp4"));
}

TEST(index_biggest_folders_finds_where_space_sits) {
  TempDir dir;
  buildTree(dir);
  makeDir(dir / "Download/Big");
  makeDir(dir / "Download/Small");
  writeFile(dir / "Download/Big/a.bin", 40);
  writeFile(dir / "Download/Small/b.bin", 30);
  makeDir(dir / ".Pandora");
  makeDir(dir / ".Pandora/Trash");
  writeFile(dir / ".Pandora/Trash/gone.bin", 900);
  const auto built = NameIndex::build(dir.path);
  const auto top = built.index.biggestFolders(dir.path, 10);
  // DCIM is all Camera, so Camera is listed instead; Download is spread out, so it stays and its
  // subfolders don't repeat it. The trash is left out.
  CHECK(top.size() >= 2);
  CHECK_EQ(top[0].path, dir / "DCIM/Camera");
  CHECK_EQ(top[0].bytes, uint64_t{400});
  CHECK_EQ(top[1].path, dir / "Download");
  CHECK_EQ(top[1].bytes, uint64_t{125});
  for (const auto& f : top) {
    CHECK(f.path.find(".Pandora") == std::string::npos);
    CHECK(f.path != dir / "DCIM");
    CHECK(f.path != dir / "Download/Big");
  }
  CHECK_EQ(built.index.biggestFolders(dir.path, 1).size(), size_t{1});
}

namespace {

// Backdates a folder, so its time is old enough for a later build to trust.
void backdate(const std::string& path) {
  struct timeval times[2];
  times[0].tv_sec = times[1].tv_sec = time(nullptr) - 3600;
  times[0].tv_usec = times[1].tv_usec = 0;
  utimes(path.c_str(), times);
}

void backdateTree(const TempDir& dir) {
  for (const char* d : {"", "DCIM", "DCIM/Camera", "Download", ".hidden", "Android", "Android/media"}) {
    backdate(*d ? dir / d : dir.path);
  }
}

}  // namespace

TEST(index_rebuild_reuses_unchanged_folders_and_reads_changed_ones) {
  TempDir dir;
  buildTree(dir);
  backdateTree(dir);
  const auto first = NameIndex::build(dir.path);

  // A new file and a removed one change their folder's time: Download is read again.
  writeFile(dir / "Download/new_report.pdf", 11);
  unlink((dir / "Download/old_report.txt").c_str());
  // A file rewritten in place doesn't; with Camera's time unchanged its old size is kept.
  writeFile(dir / "DCIM/Camera/IMG_1.jpg", 1000);
  backdate(dir / "DCIM/Camera");

  const auto again = NameIndex::build(dir.path, &first.index);
  CHECK_EQ(again.index.search(dir.path, "new_report").hits.size(), size_t{1});
  CHECK_EQ(again.index.search(dir.path, "old_report").hits.size(), size_t{0});
  CHECK_EQ(again.scan[Category::Documents].bytes, uint64_t{68});
  CHECK_EQ(again.scan[Category::Photos].bytes, uint64_t{109});
  CHECK_EQ(again.index.size(), first.index.size());

  // A full build reads everything.
  const auto full = NameIndex::build(dir.path);
  CHECK_EQ(full.scan[Category::Photos].bytes, uint64_t{1009});
  // Same node order as a reused build of the same tree.
  const auto a = full.index.search(dir.path, "o", {.includeHidden = true, .limit = 100});
  const auto b = NameIndex::build(dir.path, &again.index).index.search(dir.path, "o", {.includeHidden = true, .limit = 100});
  CHECK_EQ(a.hits.size(), b.hits.size());
  for (size_t i = 0; i < a.hits.size() && i < b.hits.size(); ++i) CHECK_EQ(a.hits[i].entry.name, b.hits[i].entry.name);
}

TEST(index_rebuild_reads_new_and_removed_folders) {
  TempDir dir;
  buildTree(dir);
  backdateTree(dir);
  const auto first = NameIndex::build(dir.path);

  makeDir(dir / "Music");
  writeFile(dir / "Music/song.mp3", 40);
  std::system(("rm -rf '" + (dir / "DCIM/Camera") + "'").c_str());

  const auto again = NameIndex::build(dir.path, &first.index);
  CHECK_EQ(again.scan[Category::Audio].files, uint64_t{1});
  CHECK_EQ(again.scan[Category::Photos].files, uint64_t{1});
  CHECK_EQ(again.scan[Category::Videos].files, uint64_t{0});
  CHECK_EQ(again.index.search(dir.path, "clip").hits.size(), size_t{0});
}

TEST(index_snapshot_keeps_folder_times_for_reuse) {
  TempDir dir;
  buildTree(dir);
  backdateTree(dir);
  const auto first = NameIndex::build(dir.path);
  const std::string file = dir / "index.bin";
  CHECK(first.index.save(file));
  const auto loaded = NameIndex::load(file);
  CHECK(loaded.has_value());
  unlink(file.c_str());
  backdate(dir.path);

  // Rewritten in place, folder time unchanged: the reused size proves the folder wasn't read.
  writeFile(dir / "Download/report.pdf", 500);
  backdate(dir / "Download");
  const auto again = NameIndex::build(dir.path, &*loaded);
  CHECK_EQ(again.scan[Category::Documents].bytes, uint64_t{62});
  // Category queries see the reloaded categories.
  CHECK_EQ(again.index.inCategory(dir.path, Category::Documents, 10).files, uint64_t{3});
}

TEST(index_changes_made_in_the_app_are_read_again_on_rebuild) {
  TempDir dir;
  buildTree(dir);
  backdateTree(dir);
  const auto first = NameIndex::build(dir.path);
  // Pandora makes a folder and reports it; a later rebuild must not trust its (unset) time.
  makeDir(dir / "Download/Sub");
  writeFile(dir / "Download/Sub/a.txt", 3);
  backdate(dir / "Download/Sub");
  backdate(dir / "Download");
  const auto changed = first.index.withChanges({}, {dir / "Download/Sub"});
  writeFile(dir / "Download/Sub/b.txt", 4);
  backdate(dir / "Download/Sub");
  const auto again = NameIndex::build(dir.path, &changed);
  CHECK_EQ(again.index.search(dir.path, "b.txt").hits.size(), size_t{1});
}
