#pragma once

#include <condition_variable>
#include <cstdint>
#include <deque>
#include <memory>
#include <mutex>
#include <optional>
#include <string>
#include <thread>
#include <vector>

#include "pandora/transfer.hpp"

namespace pandora {

// What to run, plus the labels the Operations screen and the notification show.
struct JobSpec {
  std::vector<TransferItem> items;
  TransferMode mode = TransferMode::Copy;
  // "Copy 12 photos", "Move Invoices".
  std::string title;
  // "DCIM / Camera" -> "SD card / Backup".
  std::string from;
  std::string to;
};

enum class JobState : uint8_t { Queued, Running, Paused, Done, Cancelled };

// A point-in-time copy of a job, safe to hand to any thread.
struct JobSnapshot {
  std::string id;
  JobSpec spec;
  JobState state = JobState::Queued;
  uint64_t bytesDone = 0;
  uint64_t bytesTotal = 0;
  int itemsDone = 0;
  // Files and links inside the items; filesTotal is 0 until the job starts counting.
  int filesDone = 0;
  int filesTotal = 0;
  std::string currentName;
  int64_t queuedAtMs = 0;
  int64_t startedAtMs = 0;
  int64_t finishedAtMs = 0;
  // Bytes per second over the time the job was actually running (pauses excluded).
  double speed = 0;
  // One errno per item once finished; empty before.
  std::vector<int> errors;
};

// Runs transfer jobs one at a time, in the order they were queued, on one worker thread. Jobs
// can be paused (the worker waits), resumed, cancelled (running or queued) and removed (queued
// or finished). Finished jobs are kept so the Operations screen can list them.
class JobQueue {
 public:
  // The process-wide queue (the JS bridge and the Android service share it).
  static JobQueue& shared();

  JobQueue();
  ~JobQueue();
  JobQueue(const JobQueue&) = delete;
  JobQueue& operator=(const JobQueue&) = delete;

  // Adds a job and returns its id.
  std::string enqueue(JobSpec spec);
  // Every job, newest first.
  std::vector<JobSnapshot> list() const;
  std::optional<JobSnapshot> get(const std::string& id) const;
  // True while a job is running or paused, or jobs are waiting (keeps the service alive).
  bool busy() const;

  void pause(const std::string& id);
  void resume(const std::string& id);
  void cancel(const std::string& id);
  // Forgets a queued or finished job; ignored for the running one.
  void remove(const std::string& id);

 private:
  struct Job;
  std::shared_ptr<Job> find(const std::string& id) const;
  JobSnapshot snapshot(const Job& job) const;
  void run();

  mutable std::mutex mutex_;
  std::condition_variable wake_;
  std::deque<std::shared_ptr<Job>> jobs_;  // Newest at the front.
  bool stopping_ = false;
  std::thread worker_;
};

}  // namespace pandora
