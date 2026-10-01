#include "pandora/search.hpp"

#include <algorithm>
#include <cctype>

#include "pandora/listing.hpp"
#include "pandora/walk.hpp"

namespace pandora {
namespace {

std::string lowered(std::string s) {
  std::transform(s.begin(), s.end(), s.begin(), [](unsigned char c) { return static_cast<char>(std::tolower(c)); });
  return s;
}

}  // namespace

SearchResult searchByName(const std::string& root, const std::string& query, const SearchOptions& options) {
  SearchResult result;
  if (query.empty() || options.limit == 0) return result;
  const std::string needle = lowered(query);

  // Names only while walking; only the hits pay for a stat (size, date).
  walk(root, {options.includeHidden, options.maxDepth, /*typeOnly=*/true}, [&](const std::string& parent, const Entry& entry, int) {
    ++result.scanned;
    if (lowered(entry.name).find(needle) != std::string::npos) {
      if (result.hits.size() >= options.limit) {
        result.truncated = true;
        return false;
      }
      Entry hit = entry;
      statEntry(parent + "/" + entry.name, hit);
      result.hits.push_back({parent, std::move(hit)});
    }
    return true;
  });
  return result;
}

}  // namespace pandora
