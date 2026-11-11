#pragma once

#include <algorithm>
#include <atomic>
#include <cstddef>
#include <thread>
#include <vector>

namespace pandora {

// Threads for I/O-bound work on Android's FUSE-backed shared storage. The FUSE daemon answers
// concurrent requests, so a few in flight hide its round-trip latency (a full walk of a phone
// took ~14 s on one thread and ~5.5 s on four); more threads mostly add contention.
inline constexpr unsigned kIoThreads = 4;

// Calls fn(i) for every i in [0, count) on up to `threads` threads, the caller's included, and
// returns once all calls are done. Runs inline when one thread is enough. `fn` must be safe to
// call concurrently for different indexes and must not throw.
template <typename Fn>
void parallelFor(size_t count, unsigned threads, Fn&& fn) {
  const size_t workers = std::min<size_t>(threads, count);
  if (workers <= 1) {
    for (size_t i = 0; i < count; ++i) fn(i);
    return;
  }
  std::atomic<size_t> next{0};
  const auto run = [&] {
    for (size_t i; (i = next.fetch_add(1, std::memory_order_relaxed)) < count;) fn(i);
  };
  std::vector<std::thread> pool;
  pool.reserve(workers - 1);
  for (size_t t = 1; t < workers; ++t) pool.emplace_back(run);
  run();
  for (auto& t : pool) t.join();
}

}  // namespace pandora
