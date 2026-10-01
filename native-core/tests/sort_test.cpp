#include <string>
#include <vector>

#include "harness.hpp"
#include "pandora/sort.hpp"

using pandora::Entry;
using pandora::EntryKind;
using pandora::SortKey;

namespace {

Entry file(std::string name, uint64_t size = 0, int64_t modified = 0) {
  Entry e;
  e.name = std::move(name);
  e.kind = EntryKind::File;
  e.size = size;
  e.modifiedMs = modified;
  return e;
}

Entry folder(std::string name, int64_t modified = 0) {
  Entry e;
  e.name = std::move(name);
  e.kind = EntryKind::Directory;
  e.modifiedMs = modified;
  return e;
}

std::string names(const std::vector<Entry>& entries) {
  std::string out;
  for (const auto& e : entries) {
    if (!out.empty()) out += ",";
    out += e.name;
  }
  return out;
}

}  // namespace

TEST(natural_compare_orders_numbers_by_value) {
  CHECK(pandora::naturalCompare("file2", "file10") < 0);
  CHECK(pandora::naturalCompare("IMG_0999", "IMG_1000") < 0);
  CHECK(pandora::naturalCompare("v1.10", "v1.9") > 0);
  CHECK(pandora::naturalCompare("a", "a") == 0);
}

TEST(natural_compare_is_case_insensitive) {
  CHECK(pandora::naturalCompare("Apple", "apple") == 0);
  CHECK(pandora::naturalCompare("apple", "Banana") < 0);
}

TEST(natural_compare_handles_leading_zeros_and_prefixes) {
  CHECK(pandora::naturalCompare("1", "01") < 0);
  CHECK(pandora::naturalCompare("file", "file1") < 0);
  CHECK(pandora::naturalCompare("", "a") < 0);
}

TEST(sort_by_name_folders_first) {
  std::vector<Entry> v{file("b10.txt"), folder("Zeta"), file("b2.txt"), folder("alpha"), file("A.txt")};
  pandora::sortEntries(v);
  CHECK_EQ(names(v), std::string("alpha,Zeta,A.txt,b2.txt,b10.txt"));
}

TEST(sort_descending_keeps_folders_first) {
  std::vector<Entry> v{file("a"), folder("x"), file("c"), folder("y")};
  pandora::sortEntries(v, {SortKey::Name, true, true});
  CHECK_EQ(names(v), std::string("y,x,c,a"));
}

TEST(sort_without_folders_first_mixes_kinds) {
  std::vector<Entry> v{file("b"), folder("c"), file("a")};
  pandora::sortEntries(v, {SortKey::Name, false, false});
  CHECK_EQ(names(v), std::string("a,b,c"));
}

TEST(sort_by_size_ties_break_on_name) {
  std::vector<Entry> v{file("big", 900), file("b", 10), file("a", 10), file("mid", 100)};
  pandora::sortEntries(v, {SortKey::Size, false, true});
  CHECK_EQ(names(v), std::string("a,b,mid,big"));
  pandora::sortEntries(v, {SortKey::Size, true, true});
  CHECK_EQ(names(v), std::string("big,mid,a,b"));
}

TEST(sort_by_modified) {
  std::vector<Entry> v{file("old", 0, 100), file("new", 0, 300), file("mid", 0, 200)};
  pandora::sortEntries(v, {SortKey::Modified, true, true});
  CHECK_EQ(names(v), std::string("new,mid,old"));
}

TEST(sort_by_kind_groups_extensions) {
  std::vector<Entry> v{file("b.png"), file("a.zip"), file("c.jpg"), file("a.png"), file("README")};
  pandora::sortEntries(v, {SortKey::Kind, false, true});
  CHECK_EQ(names(v), std::string("README,c.jpg,a.png,b.png,a.zip"));
}

TEST(sort_is_deterministic_for_case_variants) {
  std::vector<Entry> v{file("readme"), file("README"), file("ReadMe")};
  pandora::sortEntries(v);
  CHECK_EQ(names(v), std::string("README,ReadMe,readme"));
}
