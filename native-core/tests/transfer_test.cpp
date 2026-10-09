#include <dirent.h>
#include <fcntl.h>
#include <sys/stat.h>

#include <cerrno>
#include <fstream>
#include <sstream>
#include <string>
#include <thread>
#include <vector>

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
std::vector<std::string> namesIn(const std::string& p) {
  std::vector<std::string> out;
  if (DIR* d = opendir(p.c_str())) {
    while (const dirent* e = readdir(d)) {
      const std::string n = e->d_name;
      if (n != "." && n != "..") out.push_back(n);
    }
    closedir(d);
  }
  return out;
}
// Runs a transfer of `count` 2 MiB files in `from` and cancels it once the first file is done.
std::vector<int> cancelAfterFirstFile(const std::string& from, const std::string& to, pandora::TransferMode mode,
                                      bool overwrite, pandora::TransferControl& ctl) {
  std::vector<int> errs;
  std::thread worker([&] { errs = pandora::transfer({{from, to, overwrite}}, mode, ctl); });
  while (ctl.filesDone.load() < 1) std::this_thread::yield();
  ctl.cancelled = true;
  worker.join();
  return errs;
}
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

TEST(copy_overwrite_replaces_same_size_same_mtime) {
  // Different files can share size and timestamp (coarse FAT/exFAT clocks); Replace must still copy.
  TempDir dir;
  writeText(dir / "new.txt", "abc");
  writeText(dir / "old.txt", "xyz");
  const struct timespec when[2] = {{1700000000, 0}, {1700000000, 0}};
  utimensat(AT_FDCWD, (dir / "new.txt").c_str(), when, 0);
  utimensat(AT_FDCWD, (dir / "old.txt").c_str(), when, 0);
  pandora::TransferControl ctl;
  auto errs = pandora::transfer({{dir / "new.txt", dir / "old.txt", true}}, pandora::TransferMode::Copy, ctl);
  CHECK_EQ(errs[0], 0);
  CHECK_EQ(read(dir / "old.txt"), "abc");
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

TEST(cancel_keeps_finished_files_and_drops_the_half_written_one) {
  TempDir dir;
  test::makeDir(dir / "src");
  for (int i = 0; i < 20; ++i) test::writeFile(dir / ("src/f" + std::to_string(i)), 2 << 20);
  pandora::TransferControl ctl;
  const auto errs = cancelAfterFirstFile(dir / "src", dir / "copy", pandora::TransferMode::Copy, false, ctl);
  CHECK_EQ(errs[0], ECANCELED);
  CHECK_EQ(ctl.filesTotal.load(), 20);
  const auto copied = namesIn(dir / "copy");
  CHECK(!copied.empty());
  CHECK(copied.size() < 20);
  CHECK_EQ(static_cast<int>(copied.size()), ctl.filesDone.load());
  for (const auto& n : copied) {
    CHECK(n.find(".pandora-part") == std::string::npos);
    CHECK_EQ(sizeOf(dir / ("copy/" + n)), 2 << 20);
  }
  CHECK_EQ(namesIn(dir / "src").size(), 20u);
}

TEST(cancelled_move_leaves_each_file_in_exactly_one_place) {
  TempDir dir;
  test::makeDir(dir / "src");
  test::makeDir(dir / "dst");  // Moving onto an existing folder merges by copying, file by file.
  for (int i = 0; i < 20; ++i) test::writeFile(dir / ("src/f" + std::to_string(i)), 2 << 20);
  pandora::TransferControl ctl;
  const auto errs = cancelAfterFirstFile(dir / "src", dir / "dst", pandora::TransferMode::Move, true, ctl);
  CHECK_EQ(errs[0], ECANCELED);
  const auto moved = namesIn(dir / "dst");
  CHECK(!moved.empty());
  CHECK_EQ(moved.size() + namesIn(dir / "src").size(), 20u);
  for (const auto& n : moved) CHECK(!exists(dir / ("src/" + n)));
}

TEST(merge_move_removes_the_emptied_source) {
  TempDir dir;
  test::makeDir(dir / "src");
  test::makeDir(dir / "src/sub");
  test::writeFile(dir / "src/sub/a", 10);
  test::writeFile(dir / "src/b", 10);
  test::makeDir(dir / "dst");
  pandora::TransferControl ctl;
  const auto errs = pandora::transfer({{dir / "src", dir / "dst", true}}, pandora::TransferMode::Move, ctl);
  CHECK_EQ(errs[0], 0);
  CHECK(!exists(dir / "src"));
  CHECK(exists(dir / "dst/sub/a"));
  CHECK(exists(dir / "dst/b"));
  CHECK_EQ(ctl.filesTotal.load(), 2);
  CHECK_EQ(ctl.filesDone.load(), 2);
}

TEST(retry_skips_files_already_copied) {
  TempDir dir;
  test::makeDir(dir / "src");
  test::writeFile(dir / "src/a.bin", 4000);
  test::writeFile(dir / "src/b.bin", 2000);
  pandora::TransferControl first;
  pandora::transfer({{dir / "src", dir / "dst", false}}, pandora::TransferMode::Copy, first);
  // An identical earlier copy is skipped; a file that changed since is copied again.
  writeText(dir / "dst/b.bin", "stale");
  struct stat before {};
  stat((dir / "dst/a.bin").c_str(), &before);
  pandora::TransferControl retry;
  const auto errs = pandora::transfer({{dir / "src", dir / "dst", true}}, pandora::TransferMode::Copy, retry);
  CHECK_EQ(errs[0], 0);
  CHECK_EQ(sizeOf(dir / "dst/b.bin"), 2000);
  struct stat after {};
  stat((dir / "dst/a.bin").c_str(), &after);
  CHECK_EQ(before.st_ino, after.st_ino);  // Not rewritten (a copy lands as a new file).
  CHECK_EQ(retry.bytesDone.load(), 6000u);
}

TEST(copy_keeps_long_names) {
  TempDir dir;
  test::makeDir(dir / "src");
  test::makeDir(dir / "dst");
  // 250 bytes: valid, but "<name>.pandora-part" would pass the 255-byte limit.
  const std::string name = std::string(246, 'n') + ".jpg";
  writeText(dir / ("src/" + name), "long");
  pandora::TransferControl ctl;
  const auto errs = pandora::transfer({{dir / ("src/" + name), dir / ("dst/" + name), false}}, pandora::TransferMode::Copy, ctl);
  CHECK_EQ(errs[0], 0);
  CHECK_EQ(read(dir / ("dst/" + name)), std::string("long"));
  CHECK_EQ(namesIn(dir / "dst").size(), 1u);
}
