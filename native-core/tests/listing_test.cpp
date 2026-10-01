#include <fcntl.h>
#include <sys/stat.h>
#include <unistd.h>

#include <algorithm>
#include <cerrno>
#include <cstdlib>
#include <string>

#include "fs_helpers.hpp"
#include "harness.hpp"
#include "pandora/listing.hpp"

using pandora::EntryKind;
using test::TempDir;
using test::writeFile;

namespace {

const pandora::Entry* find(const pandora::ListResult& r, const std::string& name) {
  auto it = std::find_if(r.entries.begin(), r.entries.end(), [&](const auto& e) { return e.name == name; });
  return it == r.entries.end() ? nullptr : &*it;
}

}  // namespace

TEST(lists_files_and_folders_with_metadata) {
  TempDir dir;
  writeFile(dir / "photo.jpg", 1234);
  mkdir((dir / "Camera").c_str(), 0755);

  const auto r = pandora::listDirectory(dir.path);
  CHECK(r.ok());
  CHECK_EQ(r.entries.size(), size_t{2});

  const auto* photo = find(r, "photo.jpg");
  CHECK(photo != nullptr);
  if (photo) {
    CHECK(photo->kind == EntryKind::File);
    CHECK_EQ(photo->size, uint64_t{1234});
    CHECK(photo->modifiedMs > 0);
    CHECK(!photo->hidden);
  }
  const auto* camera = find(r, "Camera");
  CHECK(camera != nullptr);
  if (camera) {
    CHECK(camera->kind == EntryKind::Directory);
    CHECK_EQ(camera->size, uint64_t{0});
  }
}

TEST(hidden_entries_are_opt_in) {
  TempDir dir;
  writeFile(dir / ".nomedia", 0);
  writeFile(dir / "visible", 0);

  CHECK_EQ(pandora::listDirectory(dir.path).entries.size(), size_t{1});
  const auto all = pandora::listDirectory(dir.path, {.includeHidden = true});
  CHECK_EQ(all.entries.size(), size_t{2});
  const auto* hidden = find(all, ".nomedia");
  CHECK(hidden != nullptr && hidden->hidden);
}

TEST(symlinks_follow_target_kind_unless_disabled) {
  TempDir dir;
  mkdir((dir / "real").c_str(), 0755);
  symlink((dir / "real").c_str(), (dir / "link").c_str());
  symlink((dir / "missing").c_str(), (dir / "broken").c_str());

  const auto followed = pandora::listDirectory(dir.path);
  const auto* link = find(followed, "link");
  CHECK(link != nullptr && link->kind == EntryKind::Directory && link->isSymlink);
  const auto* broken = find(followed, "broken");
  CHECK(broken != nullptr && broken->kind == EntryKind::Symlink && broken->isSymlink);

  const auto raw = pandora::listDirectory(dir.path, {.includeHidden = false, .followSymlinks = false});
  const auto* rawLink = find(raw, "link");
  CHECK(rawLink != nullptr && rawLink->kind == EntryKind::Symlink);
}

TEST(missing_directory_reports_errno) {
  const auto r = pandora::listDirectory("/definitely/not/here");
  CHECK(!r.ok());
  CHECK_EQ(r.errorCode, ENOENT);
  CHECK(!r.error.empty());
  CHECK(r.entries.empty());
}

TEST(empty_directory_lists_nothing) {
  TempDir dir;
  const auto r = pandora::listDirectory(dir.path);
  CHECK(r.ok());
  CHECK(r.entries.empty());
}

TEST(counts_children_of_folders_when_asked) {
  TempDir dir;
  mkdir((dir / "Camera").c_str(), 0755);
  writeFile(dir / "Camera/a.jpg", 1);
  writeFile(dir / "Camera/b.jpg", 1);
  writeFile(dir / "Camera/.hidden", 1);
  writeFile(dir / "file.txt", 1);

  const auto plain = pandora::listDirectory(dir.path);
  const auto* camera = find(plain, "Camera");
  CHECK(camera != nullptr && camera->childCount == -1);

  const auto counted = pandora::listDirectory(dir.path, {.includeHidden = false, .followSymlinks = true, .countChildren = true});
  camera = find(counted, "Camera");
  CHECK(camera != nullptr && camera->childCount == 2);
  const auto* file = find(counted, "file.txt");
  CHECK(file != nullptr && file->childCount == -1);
}

TEST(type_only_listing_reports_kinds_without_stat) {
  TempDir dir;
  writeFile(dir / "photo.jpg", 1234);
  mkdir((dir / "Camera").c_str(), 0755);
  symlink("photo.jpg", (dir / "link").c_str());
  pandora::ListOptions opts;
  opts.typeOnly = true;
  const auto r = pandora::listDirectory(dir.path, opts);
  CHECK(r.ok());
  CHECK_EQ(r.entries.size(), size_t{3});
  const auto* photo = find(r, "photo.jpg");
  const auto* camera = find(r, "Camera");
  const auto* link = find(r, "link");
  CHECK(photo && camera && link);
  if (photo && camera && link) {
    CHECK(photo->kind == EntryKind::File);
    CHECK_EQ(photo->size, uint64_t{0});  // not stat'ed
    CHECK(camera->kind == EntryKind::Directory);
    CHECK(link->isSymlink);
  }
}

TEST(stat_entry_fills_size_and_date) {
  TempDir dir;
  writeFile(dir / "a.bin", 77);
  pandora::Entry e;
  CHECK(pandora::statEntry(dir / "a.bin", e));
  CHECK(e.kind == EntryKind::File);
  CHECK_EQ(e.size, uint64_t{77});
  CHECK(e.modifiedMs > 0);
  CHECK(!pandora::statEntry(dir / "missing", e));
}
