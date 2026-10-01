#include <sys/stat.h>

#include <cerrno>
#include <chrono>
#include <string>
#include <thread>

#include "fs_helpers.hpp"
#include "harness.hpp"
#include "pandora/jobs.hpp"

using test::TempDir;

namespace {
bool exists(const std::string& p) {
  struct stat st {};
  return lstat(p.c_str(), &st) == 0;
}
// Waits until `id` reaches a finished state (or ~5 s pass).
pandora::JobSnapshot waitFinished(pandora::JobQueue& q, const std::string& id) {
  for (int i = 0; i < 500; ++i) {
    const auto s = q.get(id);
    if (s && (s->state == pandora::JobState::Done || s->state == pandora::JobState::Cancelled)) return *s;
    std::this_thread::sleep_for(std::chrono::milliseconds(10));
  }
  return *q.get(id);
}
}  // namespace

TEST(jobs_run_in_order_and_report_results) {
  TempDir dir;
  test::writeFile(dir / "a.txt", 100);
  test::writeFile(dir / "b.txt", 200);
  test::makeDir(dir / "out");
  pandora::JobQueue q;
  const auto first = q.enqueue({{{dir / "a.txt", dir / "out/a.txt", false}}, pandora::TransferMode::Copy, "Copy a", "here", "out"});
  const auto second = q.enqueue({{{dir / "b.txt", dir / "out/b.txt", false}, {dir / "missing", dir / "out/m", false}},
                                 pandora::TransferMode::Move, "Move b", "here", "out"});
  const auto s1 = waitFinished(q, first);
  const auto s2 = waitFinished(q, second);
  CHECK(s1.state == pandora::JobState::Done);
  CHECK(s2.state == pandora::JobState::Done);
  CHECK(s1.startedAtMs <= s2.startedAtMs);
  CHECK_EQ(s1.errors.size(), 1u);
  CHECK_EQ(s1.errors[0], 0);
  CHECK_EQ(s2.errors[0], 0);
  CHECK_EQ(s2.errors[1], ENOENT);
  CHECK_EQ(s1.spec.title, std::string("Copy a"));
  CHECK(exists(dir / "out/a.txt"));
  CHECK(exists(dir / "out/b.txt"));
  CHECK(!exists(dir / "b.txt"));
  const auto all = q.list();
  CHECK_EQ(all.front().id, second);  // Newest first.
  CHECK(!q.busy());
}

TEST(jobs_pause_resume_cancel_and_remove) {
  TempDir dir;
  test::writeFile(dir / "big.bin", 64 << 20);
  test::writeFile(dir / "small.txt", 10);
  pandora::JobQueue q;
  const auto running = q.enqueue({{{dir / "big.bin", dir / "copy.bin", false}}, pandora::TransferMode::Copy, "big", "", ""});
  // Pause only once it is actually running: pausing the running job holds up the queue
  // (a job paused while still waiting doesn't).
  for (int i = 0; i < 500 && q.get(running)->state != pandora::JobState::Running; ++i) std::this_thread::sleep_for(std::chrono::milliseconds(1));
  q.pause(running);
  const auto waiting = q.enqueue({{{dir / "small.txt", dir / "copy.txt", false}}, pandora::TransferMode::Copy, "small", "", ""});
  std::this_thread::sleep_for(std::chrono::milliseconds(150));
  CHECK(q.get(running)->state == pandora::JobState::Paused);
  CHECK(q.get(waiting)->state == pandora::JobState::Queued);  // Waits behind the paused job.
  CHECK(q.busy());

  q.cancel(waiting);
  CHECK(q.get(waiting)->state == pandora::JobState::Cancelled);
  q.remove(waiting);
  CHECK(!q.get(waiting).has_value());

  q.resume(running);
  const auto done = waitFinished(q, running);
  CHECK(done.state == pandora::JobState::Done || done.state == pandora::JobState::Running);
  CHECK(exists(dir / "copy.bin") || done.state != pandora::JobState::Done);
}
