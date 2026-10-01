#pragma once

#include "HybridPandoraCoreSpec.hpp"

namespace margelo::nitro::pandora {

class HybridPandoraCore : public HybridPandoraCoreSpec {
 public:
  HybridPandoraCore() : HybridObject(TAG) {}

  std::string getVersion() override;
  std::shared_ptr<Promise<ListResult>> listDirectory(const std::string& path,
                                                     const std::optional<ListOptions>& options) override;
  std::vector<FileEntry> sortEntries(const std::vector<FileEntry>& entries, SortKey sortKey, bool descending,
                                     bool foldersFirst) override;
};

}  // namespace margelo::nitro::pandora
