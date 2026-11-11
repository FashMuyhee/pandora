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
  std::shared_ptr<Promise<std::vector<SearchHit>>> recentFiles(const std::string& root, double limit) override;
  std::shared_ptr<Promise<CategoryFiles>> categoryFiles(const std::string& root, FileCategory category, double limit) override;
  std::shared_ptr<Promise<CategoryFiles>> largeFiles(const std::string& root, double minBytes, double limit) override;
  std::shared_ptr<Promise<CategoryFiles>> findFiles(const std::string& root, const FileQuery& query) override;
  std::shared_ptr<Promise<FolderUsage>> folderUsage(const std::string& path) override;
  std::shared_ptr<Promise<std::vector<FolderSize>>> biggestFolders(const std::string& path, double limit) override;
  std::shared_ptr<Promise<CategoryScan>> indexStorage(const std::string& root, const std::string& snapshotFile) override;
  std::shared_ptr<Promise<CategoryScan>> refreshStorage(const std::string& root, const std::string& snapshotFile) override;
  std::shared_ptr<Promise<IndexInfo>> loadIndex(const std::string& snapshotFile) override;
  std::shared_ptr<Promise<void>> updateIndex(const std::vector<std::string>& removed, const std::vector<std::string>& added,
                                             const std::string& snapshotFile) override;
  double createFolder(const std::string& path) override;
  double createFile(const std::string& path) override;
  bool isValidName(const std::string& name) override;
  double renameEntry(const std::string& from, const std::string& to) override;
  std::shared_ptr<Promise<std::vector<double>>> renameBatch(const std::vector<std::string>& from,
                                                           const std::vector<std::string>& to) override;
  std::shared_ptr<Promise<std::vector<TrashMove>>> moveToTrash(const std::vector<std::string>& paths,
                                                               const std::string& trashRoot) override;
  std::shared_ptr<Promise<std::vector<TrashRecord>>> listTrash(const std::string& trashRoot) override;
  std::shared_ptr<Promise<std::vector<TrashRestore>>> restoreFromTrash(const std::string& trashRoot,
                                                                       const std::vector<std::string>& ids) override;
  std::shared_ptr<Promise<std::vector<double>>> deleteFromTrash(const std::string& trashRoot,
                                                                const std::vector<std::string>& ids) override;
  std::shared_ptr<Promise<double>> purgeTrash(const std::string& trashRoot, double cutoffMs) override;
  std::shared_ptr<Promise<std::vector<double>>> deletePermanently(const std::vector<std::string>& paths) override;
  std::string enqueueTransfer(const TransferJobSpec& spec) override;
  std::vector<TransferJob> listTransfers() override;
  std::vector<TransferProgress> listTransferProgress() override;
  std::optional<TransferJob> getTransfer(const std::string& jobId) override;
  void pauseTransfer(const std::string& jobId) override;
  void resumeTransfer(const std::string& jobId) override;
  void cancelTransfer(const std::string& jobId) override;
  void removeTransfer(const std::string& jobId) override;
  // Background tasks (HybridPandoraCoreTasks.cpp).
  std::string startDuplicateScan(const std::string& root, double minBytes) override;
  std::optional<DuplicateScan> getDuplicateScan(const std::string& scanId) override;
  void cancelDuplicateScan(const std::string& scanId) override;
  std::string startChecksum(const std::string& path) override;
  std::optional<ChecksumJob> getChecksum(const std::string& jobId) override;
  void cancelChecksum(const std::string& jobId) override;
};

}  // namespace margelo::nitro::pandora
