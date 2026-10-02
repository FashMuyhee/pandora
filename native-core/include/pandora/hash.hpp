#pragma once

#include <array>
#include <cstddef>
#include <cstdint>
#include <functional>
#include <string>

namespace pandora {

// Streaming MD5 (RFC 1321). Only for checksums people compare against published values.
class Md5 {
 public:
  Md5();
  void update(const uint8_t* data, size_t size);
  // Lowercase hex; the hasher can't be updated afterwards.
  std::string hex();

 private:
  void block(const uint8_t* p);
  std::array<uint32_t, 4> h_;
  std::array<uint8_t, 64> buf_{};
  size_t used_ = 0;
  uint64_t total_ = 0;
};

// Streaming SHA-1 (FIPS 180-4).
class Sha1 {
 public:
  Sha1();
  void update(const uint8_t* data, size_t size);
  std::string hex();

 private:
  void block(const uint8_t* p);
  std::array<uint32_t, 5> h_;
  std::array<uint8_t, 64> buf_{};
  size_t used_ = 0;
  uint64_t total_ = 0;
};

// Streaming SHA-256 (FIPS 180-4). Also what duplicate detection compares.
class Sha256 {
 public:
  Sha256();
  void update(const uint8_t* data, size_t size);
  std::string hex();

 private:
  void block(const uint8_t* p);
  std::array<uint32_t, 8> h_;
  std::array<uint8_t, 64> buf_{};
  size_t used_ = 0;
  uint64_t total_ = 0;
};

struct FileDigests {
  std::string md5;
  std::string sha1;
  std::string sha256;
};

// Called after each chunk with the bytes read so far; return false to stop.
using HashProgress = std::function<bool(uint64_t bytesRead)>;

// MD5, SHA-1 and SHA-256 of a file in one read. Returns 0, the POSIX errno, or ECANCELED when
// `progress` asked to stop.
int digestFile(const std::string& path, FileDigests& out, const HashProgress& progress = {});

// SHA-256 of a whole file. With `sampleBytes` > 0 it is instead a cheap pre-filter: a hash of
// the first and last `sampleBytes` (the whole file when smaller than both) plus the size.
// Returns 0, errno or ECANCELED.
int sha256File(const std::string& path, std::string& hexOut, uint64_t sampleBytes = 0, const HashProgress& progress = {});

}  // namespace pandora
