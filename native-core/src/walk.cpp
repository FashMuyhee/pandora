#include "pandora/walk.hpp"

#include <vector>

#include "pandora/listing.hpp"

namespace pandora {

void walk(const std::string& root, const WalkOptions& options, const WalkVisitor& visit) {
  struct Frame {
    std::string path;
    int depth;
  };
  std::vector<Frame> stack{{root, 1}};
  ListOptions listOptions;
  listOptions.includeHidden = options.includeHidden;
  listOptions.followSymlinks = false;
  listOptions.typeOnly = options.typeOnly;
  // Walks visit entries in order and may stop early; a parallel stat would mostly be wasted.
  listOptions.threads = 1;

  while (!stack.empty()) {
    Frame frame = std::move(stack.back());
    stack.pop_back();
    auto listing = listDirectory(frame.path, listOptions);
    if (!listing.ok()) continue;
    for (const auto& entry : listing.entries) {
      if (!visit(frame.path, entry, frame.depth)) return;
      const bool descend = entry.kind == EntryKind::Directory && !entry.isSymlink &&
                           (options.maxDepth == 0 || frame.depth < options.maxDepth);
      if (descend) stack.push_back({frame.path + "/" + entry.name, frame.depth + 1});
    }
  }
}

}  // namespace pandora
