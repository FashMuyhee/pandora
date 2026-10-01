#include "pandora/sort.hpp"

#include <algorithm>

namespace pandora {
namespace {

bool isDigit(char c) { return c >= '0' && c <= '9'; }
char lower(char c) { return (c >= 'A' && c <= 'Z') ? static_cast<char>(c - 'A' + 'a') : c; }

std::string_view extensionOf(std::string_view name) {
  const auto dot = name.rfind('.');
  if (dot == std::string_view::npos || dot == 0) return {};
  return name.substr(dot + 1);
}

int compareKeys(const Entry& a, const Entry& b, SortKey key) {
  switch (key) {
    case SortKey::Name:
      return 0;  // handled by the name tie-break
    case SortKey::Size:
      return a.size < b.size ? -1 : (a.size > b.size ? 1 : 0);
    case SortKey::Modified:
      return a.modifiedMs < b.modifiedMs ? -1 : (a.modifiedMs > b.modifiedMs ? 1 : 0);
    case SortKey::Kind:
      return naturalCompare(extensionOf(a.name), extensionOf(b.name));
  }
  return 0;
}

}  // namespace

int naturalCompare(std::string_view a, std::string_view b) {
  size_t i = 0, j = 0;
  while (i < a.size() && j < b.size()) {
    if (isDigit(a[i]) && isDigit(b[j])) {
      // Compare numeric runs by value: skip leading zeros, then length, then digits.
      size_t zi = i, zj = j;
      while (zi < a.size() && a[zi] == '0') ++zi;
      while (zj < b.size() && b[zj] == '0') ++zj;
      size_t ei = zi, ej = zj;
      while (ei < a.size() && isDigit(a[ei])) ++ei;
      while (ej < b.size() && isDigit(b[ej])) ++ej;
      const size_t li = ei - zi, lj = ej - zj;
      if (li != lj) return li < lj ? -1 : 1;
      for (size_t k = 0; k < li; ++k) {
        if (a[zi + k] != b[zj + k]) return a[zi + k] < b[zj + k] ? -1 : 1;
      }
      // Same value: fewer leading zeros first ("1" < "01").
      if ((zi - i) != (zj - j)) return (zi - i) < (zj - j) ? -1 : 1;
      i = ei;
      j = ej;
      continue;
    }
    const char ca = lower(a[i]), cb = lower(b[j]);
    if (ca != cb) return static_cast<unsigned char>(ca) < static_cast<unsigned char>(cb) ? -1 : 1;
    ++i;
    ++j;
  }
  if (i < a.size()) return 1;
  if (j < b.size()) return -1;
  return 0;
}

void sortEntries(std::vector<Entry>& entries, const SortOptions& options) {
  std::stable_sort(entries.begin(), entries.end(), [&](const Entry& a, const Entry& b) {
    if (options.foldersFirst) {
      const bool da = a.kind == EntryKind::Directory, db = b.kind == EntryKind::Directory;
      if (da != db) return da;
    }
    int c = compareKeys(a, b, options.key);
    if (options.key == SortKey::Name) c = naturalCompare(a.name, b.name);
    if (c != 0) return options.descending ? c > 0 : c < 0;
    // Deterministic tie-break: natural name, then raw bytes (case variants).
    const int n = naturalCompare(a.name, b.name);
    if (n != 0) return n < 0;
    return a.name < b.name;
  });
}

}  // namespace pandora
