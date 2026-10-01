#pragma once

#include <array>
#include <cstdint>
#include <string>
#include <string_view>

namespace pandora {

enum class Category : uint8_t { Photos, Videos, Audio, Documents, Apps, Archives, Other };
inline constexpr size_t kCategoryCount = 7;

// Classifies a file name by extension (case-insensitive).
Category categoryOf(std::string_view name);

struct CategoryTotal {
  uint64_t bytes = 0;
  uint64_t files = 0;
};

struct ScanResult {
  std::array<CategoryTotal, kCategoryCount> categories{};
  uint64_t totalBytes = 0;
  uint64_t totalFiles = 0;
  uint64_t folders = 0;

  const CategoryTotal& operator[](Category c) const { return categories[static_cast<size_t>(c)]; }
};

// Sums file sizes per category under `root` (hidden files included: they take space too).
ScanResult scanCategories(const std::string& root);

}  // namespace pandora
