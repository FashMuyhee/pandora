cmake_minimum_required(VERSION 3.18)
project(pandora_native_core LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

add_library(pandora_native_core STATIC
  src/listing.cpp
  src/sort.cpp
  src/walk.cpp
  src/search.cpp
  src/scan.cpp
  src/index.cpp
  src/mutate.cpp
  src/trash.cpp
  src/transfer.cpp
  src/jobs.cpp
  src/hash.cpp
  src/duplicates.cpp
)
find_package(Threads REQUIRED)
target_link_libraries(pandora_native_core PUBLIC Threads::Threads)
target_include_directories(pandora_native_core PUBLIC ${CMAKE_CURRENT_SOURCE_DIR}/include)
target_compile_options(pandora_native_core PRIVATE -Wall -Wextra -Wpedantic)

# Host tests are only built when native-core is the top-level project (not inside the Android build).
if(CMAKE_SOURCE_DIR STREQUAL CMAKE_CURRENT_SOURCE_DIR)
  enable_testing()
  add_executable(native_core_tests tests/main.cpp tests/listing_test.cpp tests/sort_test.cpp tests/walk_test.cpp tests/mutate_test.cpp tests/index_test.cpp tests/trash_test.cpp tests/transfer_test.cpp tests/jobs_test.cpp tests/hash_test.cpp tests/duplicates_test.cpp)
  target_link_libraries(native_core_tests PRIVATE pandora_native_core)
  target_compile_options(native_core_tests PRIVATE -Wall -Wextra)
  add_test(NAME native_core_tests COMMAND native_core_tests)
endif()
