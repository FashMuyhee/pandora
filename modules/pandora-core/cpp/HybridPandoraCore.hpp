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
  std::shared_ptr<Promise<SearchResult>> searchByName(const std::string& root, const std::string& query,
                                                      const std::optional<SearchOptions>& options) override;
  std::shared_ptr<Promise<CategoryScan>> indexStorage(const std::string& root, const std::string& snapshotFile) override;
  std::shared_ptr<Promise<IndexInfo>> loadIndex(const std::string& snapshotFile) override;
  double createFolder(const std::string& path) override;
  double createFile(const std::string& path) override;
  bool isValidName(const std::string& name) override;
  double renameEntry(const std::string& from, const std::string& to) override;
  std::shared_ptr<Promise<std::vector<double>>> renameBatch(const std::vector<std::string>& from,
                                                           const std::vector<std::string>& to) override;
};

}  // namespace margelo::nitro::pandora
