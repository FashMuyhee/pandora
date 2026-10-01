#include "pandora/scan.hpp"

#include <algorithm>
#include <cctype>
#include <string>

#include "pandora/walk.hpp"

namespace pandora {
namespace {

bool oneOf(std::string_view ext, std::initializer_list<std::string_view> list) {
  return std::find(list.begin(), list.end(), ext) != list.end();
}

}  // namespace

Category categoryOf(std::string_view name) {
  const auto dot = name.rfind('.');
  if (dot == std::string_view::npos || dot == 0 || dot + 1 == name.size()) return Category::Other;
  std::string ext(name.substr(dot + 1));
  std::transform(ext.begin(), ext.end(), ext.begin(), [](unsigned char c) { return static_cast<char>(std::tolower(c)); });

  if (oneOf(ext, {"jpg", "jpeg", "png", "gif", "webp", "heic", "heif", "bmp", "dng", "raw", "avif", "svg"}))
    return Category::Photos;
  if (oneOf(ext, {"mp4", "mkv", "mov", "webm", "avi", "3gp", "m4v", "wmv", "flv", "ts"})) return Category::Videos;
  if (oneOf(ext, {"mp3", "m4a", "aac", "flac", "wav", "ogg", "opus", "amr", "wma", "mid"})) return Category::Audio;
  if (oneOf(ext, {"pdf", "doc", "docx", "xls", "xlsx", "ppt", "pptx", "odt", "ods", "odp", "txt", "md", "rtf", "csv",
                  "epub", "json", "xml", "html", "htm"}))
    return Category::Documents;
  if (oneOf(ext, {"apk", "apks", "xapk", "aab", "apkm"})) return Category::Apps;
  if (oneOf(ext, {"zip", "rar", "7z", "tar", "gz", "tgz", "bz2", "xz", "zst"})) return Category::Archives;
  return Category::Other;
}

ScanResult scanCategories(const std::string& root) {
  ScanResult result;
  walk(root, {.includeHidden = true, .maxDepth = 0}, [&](const std::string&, const Entry& entry, int) {
    if (entry.kind == EntryKind::Directory) {
      ++result.folders;
    } else if (entry.kind == EntryKind::File) {
      auto& bucket = result.categories[static_cast<size_t>(categoryOf(entry.name))];
      bucket.bytes += entry.size;
      ++bucket.files;
      result.totalBytes += entry.size;
      ++result.totalFiles;
    }
    return true;
  });
  return result;
}

}  // namespace pandora
