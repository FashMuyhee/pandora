#include <dirent.h>
#include <sys/stat.h>

#include <cerrno>
#include <string>

#include "fs_helpers.hpp"
#include "harness.hpp"
#include "pandora/mutate.hpp"

using test::TempDir;

namespace {
bool isDir(const std::string& p) {
  struct stat st {};
  return stat(p.c_str(), &st) == 0 && S_ISDIR(st.st_mode);
}
bool isFile(const std::string& p) {
  struct stat st {};
  return stat(p.c_str(), &st) == 0 && S_ISREG(st.st_mode);
}
}  // namespace

TEST(create_directory_and_report_conflicts) {
  TempDir dir;
  CHECK_EQ(pandora::createDirectory(dir / "Receipts"), 0);
  CHECK(isDir(dir / "Receipts"));
  CHECK_EQ(pandora::createDirectory(dir / "Receipts"), EEXIST);
  CHECK_EQ(pandora::createDirectory(dir / "missing/child"), ENOENT);
}

TEST(create_empty_file_never_overwrites) {
  TempDir dir;
  CHECK_EQ(pandora::createEmptyFile(dir / "notes.txt"), 0);
  CHECK(isFile(dir / "notes.txt"));
  CHECK_EQ(pandora::createEmptyFile(dir / "notes.txt"), EEXIST);
}

TEST(valid_names) {
  CHECK(pandora::isValidName("Receipts 2026"));
  CHECK(pandora::isValidName(".nomedia"));
  CHECK(!pandora::isValidName(""));
  CHECK(!pandora::isValidName(".."));
  CHECK(!pandora::isValidName("a/b"));
  CHECK(!pandora::isValidName("what?"));
  CHECK(!pandora::isValidName("trailing "));
  CHECK(!pandora::isValidName("trailing."));
  CHECK(!pandora::isValidName(std::string(256, 'a')));
}

TEST(rename_entry_never_overwrites) {
  TempDir dir;
  test::writeFile(dir / "a.txt", 3);
  test::writeFile(dir / "b.txt", 5);
  CHECK_EQ(pandora::renameEntry(dir / "a.txt", dir / "b.txt"), EEXIST);
  CHECK(isFile(dir / "a.txt"));
  CHECK_EQ(pandora::renameEntry(dir / "a.txt", dir / "c.txt"), 0);
  CHECK(isFile(dir / "c.txt"));
  CHECK(!isFile(dir / "a.txt"));
  CHECK_EQ(pandora::renameEntry(dir / "missing.txt", dir / "d.txt"), ENOENT);
}

TEST(rename_entry_allows_case_change) {
  TempDir dir;
  test::writeFile(dir / "photo.jpg", 3);
  CHECK_EQ(pandora::renameEntry(dir / "photo.jpg", dir / "Photo.jpg"), 0);
  CHECK(isFile(dir / "Photo.jpg"));
  // The new spelling is what's on disk (not just reachable through a case-insensitive lookup).
  bool renamed = false;
  if (DIR* d = opendir(dir.path.c_str())) {
    while (const dirent* e = readdir(d)) renamed = renamed || std::string(e->d_name) == "Photo.jpg";
    closedir(d);
  }
  CHECK(renamed);
}

TEST(rename_entry_renames_folders) {
  TempDir dir;
  test::makeDir(dir / "old");
  test::makeDir(dir / "taken");
  CHECK_EQ(pandora::renameEntry(dir / "old", dir / "taken"), EEXIST);
  CHECK_EQ(pandora::renameEntry(dir / "old", dir / "new"), 0);
  CHECK(isDir(dir / "new"));
}

TEST(rename_batch_swaps_and_chains) {
  TempDir dir;
  test::writeFile(dir / "a", 1);
  test::writeFile(dir / "b", 2);
  test::writeFile(dir / "c", 3);
  // a<->b swap, c->d.
  const auto errs = pandora::renameBatch({dir / "a", dir / "b", dir / "c"}, {dir / "b", dir / "a", dir / "d"});
  CHECK_EQ(errs.size(), 3u);
  CHECK_EQ(errs[0], 0);
  CHECK_EQ(errs[1], 0);
  CHECK_EQ(errs[2], 0);
  struct stat st {};
  CHECK(stat((dir / "a").c_str(), &st) == 0 && st.st_size == 2);
  CHECK(stat((dir / "b").c_str(), &st) == 0 && st.st_size == 1);
  CHECK(isFile(dir / "d"));
  CHECK(!isFile(dir / "c"));
}

TEST(rename_batch_reports_conflicts_and_keeps_originals) {
  TempDir dir;
  test::writeFile(dir / "one", 1);
  test::writeFile(dir / "two", 2);
  test::writeFile(dir / "outsider", 3);
  const auto errs =
      pandora::renameBatch({dir / "one", dir / "two"}, {dir / "outsider", dir / "renamed"});
  CHECK_EQ(errs[0], EEXIST);
  CHECK_EQ(errs[1], 0);
  CHECK(isFile(dir / "one"));
  CHECK(isFile(dir / "renamed"));

  test::writeFile(dir / "x", 1);
  test::writeFile(dir / "y", 1);
  const auto dup = pandora::renameBatch({dir / "x", dir / "y"}, {dir / "z", dir / "z"});
  CHECK_EQ(dup[0], 0);
  CHECK_EQ(dup[1], EEXIST);
  CHECK(isFile(dir / "y"));
}
