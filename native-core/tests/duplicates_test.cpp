#include <fcntl.h>
#include <unistd.h>

#include <string>

#include "fs_helpers.hpp"
#include "harness.hpp"
#include "pandora/duplicates.hpp"

using pandora::NameIndex;
using test::makeDir;
using test::TempDir;
using test::writeFile;

namespace {

// Writes `bytes` of 'x' with one byte changed at `at` (so sizes match but content differs).
void writeVariant(const std::string& path, size_t bytes, size_t at) {
  std::string data(bytes, 'x');
  data[at] = 'y';
  const int fd = open(path.c_str(), O_CREAT | O_WRONLY | O_TRUNC, 0644);
  (void)!write(fd, data.data(), data.size());
  close(fd);
}

}  // namespace

TEST(duplicates_groups_identical_files_only) {
  TempDir dir;
  makeDir(dir / "DCIM");
  makeDir(dir / "Download");
  makeDir(dir / "Android");
  makeDir(dir / "Android/data");
  makeDir(dir / ".Pandora");
  writeFile(dir / "DCIM/a.jpg", 400'000);
  writeFile(dir / "Download/a copy.jpg", 400'000);
  writeFile(dir / "Download/a again.jpg", 400'000);
  writeVariant(dir / "Download/same size.jpg", 400'000, 200'000);  // middle differs: only phase 2 tells
  writeFile(dir / "DCIM/small.png", 1'000);
  writeFile(dir / "Download/small.png", 1'000);
  writeFile(dir / "Android/data/cache.bin", 400'000);  // app-private: never offered
  writeFile(dir / ".Pandora/trashed.jpg", 400'000);    // already in the trash
  writeFile(dir / "DCIM/unique.mp4", 777);
  const auto built = NameIndex::build(dir.path);

  const auto candidates = pandora::duplicateCandidates(built.index, dir.path, 1);
  CHECK_EQ(candidates.size(), size_t{6});

  bool cancelled = true;
  int phases = 0;
  const auto groups = pandora::findDuplicates(candidates, [&](const pandora::DuplicateProgress& p) {
    phases = std::max(phases, p.phase);
    return true;
  }, cancelled);
  CHECK(!cancelled);
  CHECK_EQ(phases, 2);
  CHECK_EQ(groups.size(), size_t{2});
  CHECK_EQ(groups[0].size, uint64_t{400'000});  // most space to free first
  CHECK_EQ(groups[0].files.size(), size_t{3});
  CHECK_EQ(groups[0].sha256.size(), size_t{64});
  CHECK_EQ(groups[1].files.size(), size_t{2});

  // A minimum size leaves the small pair out.
  CHECK_EQ(pandora::duplicateCandidates(built.index, dir.path, 10'000).size(), size_t{4});
}

TEST(duplicates_cancel_stops_the_scan) {
  TempDir dir;
  writeFile(dir / "a", 5'000);
  writeFile(dir / "b", 5'000);
  const auto built = NameIndex::build(dir.path);
  bool cancelled = false;
  const auto groups = pandora::findDuplicates(pandora::duplicateCandidates(built.index, dir.path, 1),
                                              [](const pandora::DuplicateProgress&) { return false; }, cancelled);
  CHECK(cancelled);
  CHECK(groups.empty());
}
