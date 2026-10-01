#pragma once

#include <functional>
#include <string>

#include "pandora/entry.hpp"

namespace pandora {

struct WalkOptions {
  bool includeHidden = false;
  // 0 = unlimited. Depth 1 visits only the root's direct children.
  int maxDepth = 0;
  // Visit entries with names and kinds only (see ListOptions::typeOnly).
  bool typeOnly = false;
};

// Return false from the visitor to stop the walk entirely.
using WalkVisitor = std::function<bool(const std::string& parentPath, const Entry& entry, int depth)>;

// Iterative, depth-first walk under `root`. Never follows directory symlinks (no cycles),
// silently skips unreadable directories (e.g. Android/data). Never throws.
void walk(const std::string& root, const WalkOptions& options, const WalkVisitor& visit);

}  // namespace pandora
