#include "pandora/hash.hpp"

#include <fcntl.h>
#include <sys/stat.h>
#include <unistd.h>

#include <cerrno>
#include <vector>

namespace pandora {

namespace {

constexpr uint32_t rotl(uint32_t x, int n) { return (x << n) | (x >> (32 - n)); }
constexpr uint32_t rotr(uint32_t x, int n) { return (x >> n) | (x << (32 - n)); }

uint32_t loadBe(const uint8_t* p) { return uint32_t(p[0]) << 24 | uint32_t(p[1]) << 16 | uint32_t(p[2]) << 8 | p[3]; }
uint32_t loadLe(const uint8_t* p) { return uint32_t(p[3]) << 24 | uint32_t(p[2]) << 16 | uint32_t(p[1]) << 8 | p[0]; }

std::string toHex(const uint8_t* bytes, size_t n) {
  static constexpr char kDigits[] = "0123456789abcdef";
  std::string out(n * 2, '0');
  for (size_t i = 0; i < n; ++i) {
    out[i * 2] = kDigits[bytes[i] >> 4];
    out[i * 2 + 1] = kDigits[bytes[i] & 15];
  }
  return out;
}

// Shared Merkle–Damgård buffering: fills 64-byte blocks and hands them to `block`.
template <typename Fn>
void feed(std::array<uint8_t, 64>& buf, size_t& used, uint64_t& total, const uint8_t* data, size_t size, Fn&& block) {
  total += size;
  if (used > 0) {
    const size_t take = std::min(size, 64 - used);
    std::copy(data, data + take, buf.begin() + static_cast<std::ptrdiff_t>(used));
    used += take;
    data += take;
    size -= take;
    if (used < 64) return;
    block(buf.data());
    used = 0;
  }
  for (; size >= 64; data += 64, size -= 64) block(data);
  std::copy(data, data + size, buf.begin());
  used = size;
}

// Final padding: 0x80, zeros, then the bit length (big- or little-endian).
template <typename Fn>
void pad(std::array<uint8_t, 64>& buf, size_t used, uint64_t total, bool bigEndian, Fn&& block) {
  const uint64_t bits = total * 8;
  buf[used++] = 0x80;
  if (used > 56) {
    std::fill(buf.begin() + static_cast<std::ptrdiff_t>(used), buf.end(), 0);
    block(buf.data());
    used = 0;
  }
  std::fill(buf.begin() + static_cast<std::ptrdiff_t>(used), buf.begin() + 56, 0);
  for (int i = 0; i < 8; ++i) buf[56 + i] = static_cast<uint8_t>(bigEndian ? bits >> (56 - 8 * i) : bits >> (8 * i));
  block(buf.data());
}

constexpr uint32_t kMd5K[64] = {
    0xd76aa478, 0xe8c7b756, 0x242070db, 0xc1bdceee, 0xf57c0faf, 0x4787c62a, 0xa8304613, 0xfd469501,
    0x698098d8, 0x8b44f7af, 0xffff5bb1, 0x895cd7be, 0x6b901122, 0xfd987193, 0xa679438e, 0x49b40821,
    0xf61e2562, 0xc040b340, 0x265e5a51, 0xe9b6c7aa, 0xd62f105d, 0x02441453, 0xd8a1e681, 0xe7d3fbc8,
    0x21e1cde6, 0xc33707d6, 0xf4d50d87, 0x455a14ed, 0xa9e3e905, 0xfcefa3f8, 0x676f02d9, 0x8d2a4c8a,
    0xfffa3942, 0x8771f681, 0x6d9d6122, 0xfde5380c, 0xa4beea44, 0x4bdecfa9, 0xf6bb4b60, 0xbebfbc70,
    0x289b7ec6, 0xeaa127fa, 0xd4ef3085, 0x04881d05, 0xd9d4d039, 0xe6db99e5, 0x1fa27cf8, 0xc4ac5665,
    0xf4292244, 0x432aff97, 0xab9423a7, 0xfc93a039, 0x655b59c3, 0x8f0ccc92, 0xffeff47d, 0x85845dd1,
    0x6fa87e4f, 0xfe2ce6e0, 0xa3014314, 0x4e0811a1, 0xf7537e82, 0xbd3af235, 0x2ad7d2bb, 0xeb86d391,
};
constexpr int kMd5S[16] = {7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21};

constexpr uint32_t kSha256K[64] = {
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
};

// Large reads keep FUSE (shared storage) round trips down.
constexpr size_t kChunk = 1 << 20;

struct Fd {
  int fd;
  explicit Fd(const std::string& path) : fd(::open(path.c_str(), O_RDONLY | O_CLOEXEC)) {}
  ~Fd() {
    if (fd >= 0) ::close(fd);
  }
};

// Reads [offset, offset + length) in chunks, passing each to `sink`. Returns 0 or errno.
template <typename Sink>
int readRange(int fd, uint64_t offset, uint64_t length, std::vector<uint8_t>& buf, uint64_t& done, const HashProgress& progress, Sink&& sink) {
  while (length > 0) {
    const size_t want = static_cast<size_t>(std::min<uint64_t>(length, buf.size()));
    const ssize_t got = ::pread(fd, buf.data(), want, static_cast<off_t>(offset));
    if (got < 0) {
      if (errno == EINTR) continue;
      return errno;
    }
    if (got == 0) break;  // File shrank while reading; hash what was there.
    sink(buf.data(), static_cast<size_t>(got));
    offset += static_cast<uint64_t>(got);
    length -= static_cast<uint64_t>(got);
    done += static_cast<uint64_t>(got);
    if (progress && !progress(done)) return ECANCELED;
  }
  return 0;
}

}  // namespace

// ---- MD5 ----

Md5::Md5() : h_{0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476} {}

void Md5::block(const uint8_t* p) {
  uint32_t m[16];
  for (int i = 0; i < 16; ++i) m[i] = loadLe(p + 4 * i);
  uint32_t a = h_[0], b = h_[1], c = h_[2], d = h_[3];
  for (int i = 0; i < 64; ++i) {
    uint32_t f;
    int g;
    if (i < 16) {
      f = (b & c) | (~b & d);
      g = i;
    } else if (i < 32) {
      f = (d & b) | (~d & c);
      g = (5 * i + 1) % 16;
    } else if (i < 48) {
      f = b ^ c ^ d;
      g = (3 * i + 5) % 16;
    } else {
      f = c ^ (b | ~d);
      g = (7 * i) % 16;
    }
    const uint32_t next = d;
    d = c;
    c = b;
    b = b + rotl(a + f + kMd5K[i] + m[g], kMd5S[(i / 16) * 4 + i % 4]);
    a = next;
  }
  h_[0] += a;
  h_[1] += b;
  h_[2] += c;
  h_[3] += d;
}

void Md5::update(const uint8_t* data, size_t size) {
  feed(buf_, used_, total_, data, size, [this](const uint8_t* p) { block(p); });
}

std::string Md5::hex() {
  pad(buf_, used_, total_, false, [this](const uint8_t* p) { block(p); });
  uint8_t out[16];
  for (int i = 0; i < 4; ++i)
    for (int j = 0; j < 4; ++j) out[i * 4 + j] = static_cast<uint8_t>(h_[i] >> (8 * j));
  return toHex(out, 16);
}

// ---- SHA-1 ----

Sha1::Sha1() : h_{0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476, 0xc3d2e1f0} {}

void Sha1::block(const uint8_t* p) {
  uint32_t w[80];
  for (int i = 0; i < 16; ++i) w[i] = loadBe(p + 4 * i);
  for (int i = 16; i < 80; ++i) w[i] = rotl(w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16], 1);
  uint32_t a = h_[0], b = h_[1], c = h_[2], d = h_[3], e = h_[4];
  for (int i = 0; i < 80; ++i) {
    uint32_t f, k;
    if (i < 20) {
      f = (b & c) | (~b & d);
      k = 0x5a827999;
    } else if (i < 40) {
      f = b ^ c ^ d;
      k = 0x6ed9eba1;
    } else if (i < 60) {
      f = (b & c) | (b & d) | (c & d);
      k = 0x8f1bbcdc;
    } else {
      f = b ^ c ^ d;
      k = 0xca62c1d6;
    }
    const uint32_t t = rotl(a, 5) + f + e + k + w[i];
    e = d;
    d = c;
    c = rotl(b, 30);
    b = a;
    a = t;
  }
  h_[0] += a;
  h_[1] += b;
  h_[2] += c;
  h_[3] += d;
  h_[4] += e;
}

void Sha1::update(const uint8_t* data, size_t size) {
  feed(buf_, used_, total_, data, size, [this](const uint8_t* p) { block(p); });
}

std::string Sha1::hex() {
  pad(buf_, used_, total_, true, [this](const uint8_t* p) { block(p); });
  uint8_t out[20];
  for (int i = 0; i < 5; ++i)
    for (int j = 0; j < 4; ++j) out[i * 4 + j] = static_cast<uint8_t>(h_[i] >> (24 - 8 * j));
  return toHex(out, 20);
}

// ---- SHA-256 ----

Sha256::Sha256() : h_{0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19} {}

void Sha256::block(const uint8_t* p) {
  uint32_t w[64];
  for (int i = 0; i < 16; ++i) w[i] = loadBe(p + 4 * i);
  for (int i = 16; i < 64; ++i) {
    const uint32_t s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >> 3);
    const uint32_t s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >> 10);
    w[i] = w[i - 16] + s0 + w[i - 7] + s1;
  }
  uint32_t a = h_[0], b = h_[1], c = h_[2], d = h_[3], e = h_[4], f = h_[5], g = h_[6], h = h_[7];
  for (int i = 0; i < 64; ++i) {
    const uint32_t s1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
    const uint32_t ch = (e & f) ^ (~e & g);
    const uint32_t t1 = h + s1 + ch + kSha256K[i] + w[i];
    const uint32_t s0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
    const uint32_t maj = (a & b) ^ (a & c) ^ (b & c);
    const uint32_t t2 = s0 + maj;
    h = g;
    g = f;
    f = e;
    e = d + t1;
    d = c;
    c = b;
    b = a;
    a = t1 + t2;
  }
  h_[0] += a;
  h_[1] += b;
  h_[2] += c;
  h_[3] += d;
  h_[4] += e;
  h_[5] += f;
  h_[6] += g;
  h_[7] += h;
}

void Sha256::update(const uint8_t* data, size_t size) {
  feed(buf_, used_, total_, data, size, [this](const uint8_t* p) { block(p); });
}

std::string Sha256::hex() {
  pad(buf_, used_, total_, true, [this](const uint8_t* p) { block(p); });
  uint8_t out[32];
  for (int i = 0; i < 8; ++i)
    for (int j = 0; j < 4; ++j) out[i * 4 + j] = static_cast<uint8_t>(h_[i] >> (24 - 8 * j));
  return toHex(out, 32);
}

// ---- Files ----

int digestFile(const std::string& path, FileDigests& out, const HashProgress& progress) {
  Fd file(path);
  if (file.fd < 0) return errno;
  struct stat st {};
  if (::fstat(file.fd, &st) != 0) return errno;
  Md5 md5;
  Sha1 sha1;
  Sha256 sha256;
  std::vector<uint8_t> buf(kChunk);
  uint64_t done = 0;
  const int err = readRange(file.fd, 0, static_cast<uint64_t>(st.st_size), buf, done, progress, [&](const uint8_t* p, size_t n) {
    md5.update(p, n);
    sha1.update(p, n);
    sha256.update(p, n);
  });
  if (err) return err;
  out = {md5.hex(), sha1.hex(), sha256.hex()};
  return 0;
}

int sha256File(const std::string& path, std::string& hexOut, uint64_t sampleBytes, const HashProgress& progress) {
  Fd file(path);
  if (file.fd < 0) return errno;
  struct stat st {};
  if (::fstat(file.fd, &st) != 0) return errno;
  const auto size = static_cast<uint64_t>(st.st_size);
  Sha256 hash;
  std::vector<uint8_t> buf(static_cast<size_t>(sampleBytes > 0 ? std::min<uint64_t>(sampleBytes, kChunk) : kChunk));
  uint64_t done = 0;
  const auto sink = [&](const uint8_t* p, size_t n) { hash.update(p, n); };
  int err;
  if (sampleBytes == 0 || size <= sampleBytes * 2) {
    err = readRange(file.fd, 0, size, buf, done, progress, sink);
  } else {
    err = readRange(file.fd, 0, sampleBytes, buf, done, progress, sink);
    if (!err) err = readRange(file.fd, size - sampleBytes, sampleBytes, buf, done, progress, sink);
  }
  if (err) return err;
  if (sampleBytes > 0) {
    // The size goes in too, so a sample never matches a file of another length.
    uint8_t len[8];
    for (int i = 0; i < 8; ++i) len[i] = static_cast<uint8_t>(size >> (8 * i));
    hash.update(len, 8);
  }
  hexOut = hash.hex();
  return 0;
}

}  // namespace pandora
