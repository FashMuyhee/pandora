cmake_minimum_required(VERSION 3.9.0)
project(PandoraCore)

set(PACKAGE_NAME PandoraCore)
set(CMAKE_VERBOSE_MAKEFILE ON)
set(CMAKE_CXX_STANDARD 20)

# Portable C++ core shared with the host test build.
add_subdirectory(../../../native-core ${CMAKE_BINARY_DIR}/native-core)

add_library(${PACKAGE_NAME} SHARED
  src/main/cpp/cpp-adapter.cpp
  src/main/cpp/TransferQueueJni.cpp
  ../cpp/HybridPandoraCore.cpp
  ../cpp/HybridPandoraCoreTasks.cpp
)

# Nitrogen-generated sources, includes and link setup.
include(${CMAKE_SOURCE_DIR}/../nitrogen/generated/android/PandoraCore+autolinking.cmake)

target_include_directories(${PACKAGE_NAME} PRIVATE src/main/cpp ../cpp)

find_library(LOG_LIB log)
target_link_libraries(${PACKAGE_NAME} ${LOG_LIB} android pandora_native_core)
