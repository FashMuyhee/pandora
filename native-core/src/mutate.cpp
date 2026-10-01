#include "pandora/mutate.hpp"

#include <fcntl.h>
#include <sys/stat.h>
#include <unistd.h>

#include <cerrno>

namespace pandora {

int createDirectory(const std::string& path) {
  if (mkdir(path.c_str(), 0775) != 0) return errno;
  return 0;
}

int createEmptyFile(const std::string& path) {
  const int fd = open(path.c_str(), O_CREAT | O_EXCL | O_WRONLY, 0664);
  if (fd < 0) return errno;
  close(fd);
  return 0;
}

bool isValidName(const std::string& name) {
  if (name.empty() || name.size() > 255 || name == "." || name == "..") return false;
  for (const char c : name) {
    // FAT/exFAT SD cards reject these too, so refuse them everywhere.
    if (c == '/' || c == '\0' || c == '\\' || c == ':' || c == '*' || c == '?' || c == '"' || c == '<' ||
        c == '>' || c == '|' || static_cast<unsigned char>(c) < 0x20)
      return false;
  }
  return name.back() != ' ' && name.back() != '.';
}

}  // namespace pandora
