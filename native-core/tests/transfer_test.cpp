#include <sys/stat.h>

#include <cerrno>
#include <fstream>
#include <sstream>
#include <string>

#include "fs_helpers.hpp"
#include "harness.hpp"
#include "pandora/transfer.hpp"

using test::TempDir;

namespace {
bool exists(const std::string& p) {
  struct stat st {};
  return lstat(p.c_str(), &st) == 0;
}
off_t sizeOf(const std::string& p) {
  struct stat st {};
  return stat(p.c_str(), &st) == 0 ? st.st_size : -1;
}
std::string read(const std::string& p) {
  std::ifstream in(p);
  std::stringstream ss;
  ss << in.rdbuf();
  return ss.str();
}
void writeText(const std::string& p, const std::string& text) { std::ofstream(p) << text; }
}  // namespace

TEST(copy_files_and_folders_with_progress) {
  TempDir dir;
  test::makeDir(dir / "src");
  test::makeDir(dir / "src/album");
  test::writeFile(dir / "src/album/a.jpg", 3000);
  test::writeFile(dir / "src/album/.hidden", 10);
  test::writeFile(dir / "src/b.txt", 500);
  test::makeDir(dir / "dst");

  pandora::TransferControl ctl;
  const auto errs = pandora::transfer({{dir / "src/album", dir / "dst/album", false}, {dir / "src/b.txt", dir / "dst/b.txt", false}},
                                      pandora::TransferMode::Copy, ctl);
  CHECK_EQ(errs[0], 0);
  CHECK_EQ(errs[1], 0);
  CHECK_EQ(sizeOf(dir / "dst/album/a.jpg"), 3000);
  CHECK(exists(dir / "dst/album/.hidden"));
  CHECK(exists(dir / "src/b.txt"));  // Copy keeps the source.
  CHECK_EQ(ctl.bytesTotal.load(), 3510u);
  CHECK_EQ(ctl.bytesDone.load(), 3510u);
  CHECK_EQ(ctl.itemsDone.load(), 2);
  CHECK(!exists(dir / "dst/b.txt.pandora-part"));
}

TEST(copy_respects_overwrite_flag) {
  TempDir dir;
  writeText(dir / "new.txt", "new");
  writeText(dir / "old.txt", "old");
  pandora::TransferControl ctl;
  auto errs = pandora::transfer({{dir / "new.txt", dir / "old.txt", false}}, pandora::TransferMode::Copy, ctl);
  CHECK_EQ(errs[0], EEXIST);
  CHECK_EQ(read(dir / "old.txt"), "old");
  pandora::TransferControl ctl2;
  errs = pandora::transfer({{dir / "new.txt", dir / "old.txt", true}}, pandora::TransferMode::Copy, ctl2);
  CHECK_EQ(errs[0], 0);
  CHECK_EQ(read(dir / "old.txt"), "new");
}

TEST(move_renames_and_merges_folders) {
  TempDir dir;
  test::makeDir(dir / "a");
  test::writeFile(dir / "a/one.txt", 1);
  test::makeDir(dir / "b");
  test::makeDir(dir / "b/a");
  test::writeFile(dir / "b/a/two.txt", 2);
  test::writeFile(dir / "file.txt", 4);

  pandora::TransferControl ctl;
  const auto errs = pandora::transfer({{dir / "file.txt", dir / "b/file.txt", false}, {dir / "a", dir / "b/a", true}},
                                      pandora::TransferMode::Move, ctl);
  CHECK_EQ(errs[0], 0);
  CHECK_EQ(errs[1], 0);
  CHECK(!exists(dir / "file.txt"));
  CHECK(!exists(dir / "a"));
  CHECK(exists(dir / "b/a/one.txt"));  // Merged into the existing folder.
  CHECK(exists(dir / "b/a/two.txt"));
  CHECK(exists(dir / "b/file.txt"));
}

TEST(transfer_refuses_folder_into_itself) {
  TempDir dir;
  test::makeDir(dir / "box");
  test::makeDir(dir / "box/inner");
  pandora::TransferControl ctl;
  const auto errs = pandora::transfer({{dir / "box", dir / "box/inner/box", false}}, pandora::TransferMode::Move, ctl);
  CHECK_EQ(errs[0], EINVAL);
  CHECK(exists(dir / "box/inner"));
}

TEST(cancelled_transfer_leaves_nothing_half_done) {
  TempDir dir;
  test::makeDir(dir / "big");
  test::writeFile(dir / "big/a.bin", 3 << 20);
  pandora::TransferControl ctl;
  ctl.cancelled = true;
  const auto errs = pandora::transfer({{dir / "big", dir / "copy", false}}, pandora::TransferMode::Copy, ctl);
  CHECK_EQ(errs[0], ECANCELED);
  CHECK(!exists(dir / "copy"));
  CHECK(exists(dir / "big/a.bin"));
}
