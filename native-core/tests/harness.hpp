#pragma once

// Minimal dependency-free test harness for host builds.
#include <functional>
#include <iostream>
#include <string>
#include <vector>

namespace test {

struct Case {
  const char* name;
  std::function<void()> fn;
};

inline std::vector<Case>& registry() {
  static std::vector<Case> cases;
  return cases;
}

inline int& failures() {
  static int count = 0;
  return count;
}

struct Register {
  Register(const char* name, std::function<void()> fn) { registry().push_back({name, std::move(fn)}); }
};

}  // namespace test

#define TEST_CONCAT_(a, b) a##b
#define TEST_CONCAT(a, b) TEST_CONCAT_(a, b)
#define TEST(name)                                                              \
  static void name();                                                           \
  static ::test::Register TEST_CONCAT(reg_, name)(#name, name);                 \
  static void name()

#define CHECK(cond)                                                             \
  do {                                                                          \
    if (!(cond)) {                                                              \
      ++::test::failures();                                                     \
      std::cerr << "  FAIL " << __FILE__ << ":" << __LINE__ << "  " #cond "\n"; \
    }                                                                           \
  } while (0)

#define CHECK_EQ(a, b)                                                          \
  do {                                                                          \
    const auto& va_ = (a);                                                      \
    const auto& vb_ = (b);                                                      \
    if (!(va_ == vb_)) {                                                        \
      ++::test::failures();                                                     \
      std::cerr << "  FAIL " << __FILE__ << ":" << __LINE__ << "  " #a " == " #b \
                << "  (" << va_ << " vs " << vb_ << ")\n";                      \
    }                                                                           \
  } while (0)
