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
