#pragma once

#include <atomic>
#include <cstdint>
#include <mutex>
#include <string>
#include <vector>

namespace pandora {

// One thing to copy or move. `destination` is the final full path (the caller has already
// resolved conflicts, e.g. picked "photo (1).jpg" for Keep both).
struct TransferItem {
  std::string source;
  std::string destination;
  // Replace whatever is at `destination` (files are replaced; folders are merged into).
  bool overwrite = false;
};

enum class TransferMode : uint8_t { Copy, Move };

// Shared between the worker and readers: progress counters plus a cancel flag. All fields are
// safe to read from another thread while the transfer runs.
struct TransferControl {
  std::atomic<bool> cancelled{false};
  // While true the worker waits between chunks (a paused job keeps its place).
  std::atomic<bool> paused{false};
  std::atomic<uint64_t> bytesTotal{0};
  std::atomic<uint64_t> bytesDone{0};
  std::atomic<int> itemsDone{0};
  // Files (and links) inside the items, for "1,059 of 8,000 files".
  std::atomic<int> filesTotal{0};
  std::atomic<int> filesDone{0};

  // Name of the file being copied right now (for "Copying IMG_2291.jpg").
  std::string currentName() const;
  void setCurrentName(const std::string& name);

 private:
  mutable std::mutex mutex_;
  std::string current_;
};

// Copies or moves every item, updating `control` as it goes. Returns one errno per item
// (0 = done, ECANCELED = stopped before or during it, EEXIST = destination taken and not
// overwriting, EINVAL = folder into itself).
//
// Copies write each file to "<dest>.pandora-part" and rename it into place, so an interrupted
// copy never leaves a half-written file under the real name; modification times and permission
// bits are kept. Moves within one volume are a rename; across volumes they copy each file and
// delete its source only once that copy is in place. Cancelling stops between chunks, removes
// only the half-written file and keeps everything already copied (or moved).
std::vector<int> transfer(const std::vector<TransferItem>& items, TransferMode mode, TransferControl& control);

}  // namespace pandora
