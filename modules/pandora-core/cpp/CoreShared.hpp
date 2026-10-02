#pragma once

// Helpers shared by the HybridPandoraCore translation units.

#include <memory>

#include <pandora/entry.hpp>
#include <pandora/index.hpp>

#include "EntryKind.hpp"
#include "FileEntry.hpp"

namespace margelo::nitro::pandora {

inline EntryKind toJs(::pandora::EntryKind kind) {
  switch (kind) {
    case ::pandora::EntryKind::File: return EntryKind::FILE;
    case ::pandora::EntryKind::Directory: return EntryKind::DIRECTORY;
    case ::pandora::EntryKind::Symlink: return EntryKind::SYMLINK;
    case ::pandora::EntryKind::Other: return EntryKind::OTHER;
  }
  return EntryKind::OTHER;
}

inline FileEntry toJs(const ::pandora::Entry& e) {
  return FileEntry(e.name, toJs(e.kind), static_cast<double>(e.size), static_cast<double>(e.modifiedMs), e.hidden,
                   e.isSymlink, static_cast<double>(e.childCount));
}

// The loaded name index (null before the first load or walk). Safe from any thread.
std::shared_ptr<const ::pandora::NameIndex> loadedIndex();

}  // namespace margelo::nitro::pandora
