#include <cerrno>
#include <string>

#include "fs_helpers.hpp"
#include "harness.hpp"
#include "pandora/hash.hpp"

using pandora::FileDigests;
using pandora::Md5;
using pandora::Sha1;
using pandora::Sha256;
using test::TempDir;
using test::writeFile;

namespace {

template <typename H>
std::string hashOf(const std::string& s) {
  H h;
  h.update(reinterpret_cast<const uint8_t*>(s.data()), s.size());
  return h.hex();
}

// One million 'a', fed in uneven pieces to exercise the block buffering.
template <typename H>
std::string millionA() {
  H h;
  const std::string piece(997, 'a');
  size_t left = 1000000;
  while (left > 0) {
    const size_t n = std::min(left, piece.size());
    h.update(reinterpret_cast<const uint8_t*>(piece.data()), n);
    left -= n;
  }
  return h.hex();
}

}  // namespace

TEST(hash_known_vectors) {
  CHECK_EQ(hashOf<Md5>(""), std::string("d41d8cd98f00b204e9800998ecf8427e"));
  CHECK_EQ(hashOf<Md5>("abc"), std::string("900150983cd24fb0d6963f7d28e17f72"));
  CHECK_EQ(hashOf<Md5>("The quick brown fox jumps over the lazy dog"), std::string("9e107d9d372bb6826bd81d3542a419d6"));
  CHECK_EQ(hashOf<Sha1>(""), std::string("da39a3ee5e6b4b0d3255bfef95601890afd80709"));
  CHECK_EQ(hashOf<Sha1>("abc"), std::string("a9993e364706816aba3e25717850c26c9cd0d89d"));
  CHECK_EQ(hashOf<Sha256>(""), std::string("e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"));
  CHECK_EQ(hashOf<Sha256>("abc"), std::string("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"));
  // 56 bytes: the padding spills into a second block.
  CHECK_EQ(hashOf<Sha256>("abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq"),
           std::string("248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1"));
  CHECK_EQ(millionA<Md5>(), std::string("7707d6ae4e027c70eea2a935c2296f21"));
  CHECK_EQ(millionA<Sha1>(), std::string("34aa973cd4c4daa4f61eeb2bdbad27316534016f"));
  CHECK_EQ(millionA<Sha256>(), std::string("cdc76e5c9914fb9281a1c7e284d73e67f1809a48a497200e046d39ccc7112cd0"));
}

TEST(hash_file_digests_match_memory_and_cancel) {
  TempDir dir;
  writeFile(dir / "a.bin", 3'000'000);  // 'x' * 3 MB, more than one read chunk
  FileDigests d;
  CHECK_EQ(pandora::digestFile(dir / "a.bin", d), 0);
  const std::string data(3'000'000, 'x');
  CHECK_EQ(d.md5, hashOf<Md5>(data));
  CHECK_EQ(d.sha1, hashOf<Sha1>(data));
  CHECK_EQ(d.sha256, hashOf<Sha256>(data));

  uint64_t seen = 0;
  CHECK_EQ(pandora::digestFile(dir / "a.bin", d, [&](uint64_t n) {
             seen = n;
             return false;
           }),
           ECANCELED);
  CHECK(seen > 0 && seen < 3'000'000);
  CHECK_EQ(pandora::digestFile(dir / "missing", d), ENOENT);
}

TEST(hash_sampled_sha256_tells_sizes_apart) {
  TempDir dir;
  writeFile(dir / "a", 500'000);
  writeFile(dir / "b", 500'000);
  writeFile(dir / "c", 600'000);
  std::string a, b, c, full;
  CHECK_EQ(pandora::sha256File(dir / "a", a, 65536), 0);
  CHECK_EQ(pandora::sha256File(dir / "b", b, 65536), 0);
  CHECK_EQ(pandora::sha256File(dir / "c", c, 65536), 0);
  CHECK_EQ(a, b);
  CHECK(a != c);  // same sampled bytes, different size
  CHECK_EQ(pandora::sha256File(dir / "a", full), 0);
  CHECK_EQ(full, hashOf<Sha256>(std::string(500'000, 'x')));
}
