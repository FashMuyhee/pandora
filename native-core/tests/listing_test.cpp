#include <fcntl.h>
#include <sys/stat.h>
#include <unistd.h>

#include <algorithm>
#include <cerrno>
#include <cstdlib>
#include <string>

#include "harness.hpp"
#include "pandora/listing.hpp"

using pandora::EntryKind;

namespace {

struct TempDir {
  std::string path;
  TempDir() {
    char tmpl[] = "/tmp/pandora-core-XXXXXX";
    path = mkdtemp(tmpl);
  }
  ~TempDir() { std::system(("rm -rf '" + path + "'").c_str()); }
  std::string operator/(const std::string& name) const { return path + "/" + name; }
};

void writeFile(const std::string& path, size_t bytes) {
  const int fd = open(path.c_str(), O_CREAT | O_WRONLY | O_TRUNC, 0644);
  std::string data(bytes, 'x');
  (void)!write(fd, data.data(), data.size());
  close(fd);
}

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
