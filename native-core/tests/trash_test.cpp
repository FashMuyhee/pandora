#include <sys/stat.h>

#include <cerrno>
#include <climits>
#include <string>

#include "fs_helpers.hpp"
#include "harness.hpp"
#include "pandora/trash.hpp"

using test::TempDir;

namespace {
bool exists(const std::string& p) {
  struct stat st {};
  return lstat(p.c_str(), &st) == 0;
}
}  // namespace

TEST(trash_moves_lists_and_restores) {
  TempDir dir;
  const std::string trash = dir / ".Pandora/Trash";
  test::writeFile(dir / "photo.jpg", 100);
  test::makeDir(dir / "album");
  test::writeFile(dir / "album/a.jpg", 10);
  test::writeFile(dir / "album/.hidden", 5);

  const auto moved = pandora::moveToTrash({dir / "photo.jpg", dir / "album", dir / "missing"}, trash, 1000);
  CHECK_EQ(moved.size(), 3u);
  CHECK_EQ(moved[0].error, 0);
  CHECK_EQ(moved[1].error, 0);
  CHECK_EQ(moved[2].error, ENOENT);
  CHECK(!exists(dir / "photo.jpg"));
  CHECK(!exists(dir / "album"));
  CHECK(exists(trash + "/.nomedia"));

  const auto list = pandora::listTrash(trash);
  CHECK_EQ(list.size(), 2u);
  bool sawAlbum = false;
  for (const auto& r : list) {
    if (r.name == "album") {
      sawAlbum = true;
      CHECK_EQ(r.size, 15u);  // Recursive, hidden files included.
      CHECK(r.kind == pandora::EntryKind::Directory);
    }
  }
  CHECK(sawAlbum);

  const auto restored = pandora::restoreFromTrash(trash, moved[0].id);
  CHECK_EQ(restored.error, 0);
  CHECK_EQ(restored.restoredPath, dir / "photo.jpg");
  CHECK(exists(dir / "photo.jpg"));
  CHECK_EQ(pandora::listTrash(trash).size(), 1u);
}

TEST(trash_restore_never_overwrites_and_recreates_parents) {
  TempDir dir;
  const std::string trash = dir / ".Pandora/Trash";
  test::makeDir(dir / "docs");
  test::writeFile(dir / "docs/notes.txt", 3);
  const auto moved = pandora::moveToTrash({dir / "docs/notes.txt"}, trash, 1);
  test::writeFile(dir / "docs/notes.txt", 7);  // Something new took the name.
  const auto r = pandora::restoreFromTrash(trash, moved[0].id);
  CHECK_EQ(r.error, 0);
  CHECK_EQ(r.restoredPath, dir / "docs/notes (1).txt");

  test::writeFile(dir / "docs/report.pdf", 3);
  const auto moved2 = pandora::moveToTrash({dir / "docs/report.pdf"}, trash, 2);
  // Parent removed while the file was in the trash.
  std::system(("rm -rf '" + (dir / "docs") + "'").c_str());
  const auto r2 = pandora::restoreFromTrash(trash, moved2[0].id);
  CHECK_EQ(r2.error, 0);
  CHECK(exists(dir / "docs/report.pdf"));
}

TEST(trash_purge_and_delete_forever) {
  TempDir dir;
  const std::string trash = dir / ".Pandora/Trash";
  test::writeFile(dir / "old.txt", 1);
  test::writeFile(dir / "new.txt", 1);
  test::makeDir(dir / "tree");
  test::makeDir(dir / "tree/sub");
  test::writeFile(dir / "tree/sub/deep.txt", 1);
  pandora::moveToTrash({dir / "old.txt"}, trash, 100);
  const auto keep = pandora::moveToTrash({dir / "new.txt", dir / "tree"}, trash, 500);

  CHECK_EQ(pandora::purgeTrash(trash, 200), 1);  // Only old.txt is older than the cutoff.
  CHECK_EQ(pandora::listTrash(trash).size(), 2u);
  CHECK_EQ(pandora::deleteFromTrash(trash, keep[1].id), 0);  // Folder, recursively.
  CHECK_EQ(pandora::listTrash(trash).size(), 1u);
  CHECK_EQ(pandora::purgeTrash(trash, INT64_MAX), 1);  // Empty trash.
  CHECK_EQ(pandora::listTrash(trash).size(), 0u);
}

TEST(delete_permanently_removes_trees) {
  TempDir dir;
  test::makeDir(dir / "a");
  test::makeDir(dir / "a/b");
  test::writeFile(dir / "a/b/c.txt", 2);
  test::writeFile(dir / "file.txt", 2);
  CHECK_EQ(pandora::deletePermanently(dir / "a"), 0);
  CHECK_EQ(pandora::deletePermanently(dir / "file.txt"), 0);
  CHECK(!exists(dir / "a"));
  CHECK(!exists(dir / "file.txt"));
  CHECK_EQ(pandora::deletePermanently(dir / "missing"), ENOENT);
}

TEST(trash_paths_with_newlines_round_trip) {
  TempDir dir;
  const std::string trash = dir / ".Pandora/Trash";
  const std::string odd = dir / "line\nbreak 100%.txt";
  test::writeFile(odd, 1);
  const auto moved = pandora::moveToTrash({odd}, trash, 1);
  CHECK_EQ(moved[0].error, 0);
  const auto list = pandora::listTrash(trash);
  CHECK_EQ(list.size(), 1u);
  CHECK_EQ(list[0].originalPath, odd);
  CHECK_EQ(pandora::restoreFromTrash(trash, moved[0].id).restoredPath, odd);
}
