#include <jni.h>

#include "PandoraCoreOnLoad.hpp"

JNIEXPORT jint JNICALL JNI_OnLoad(JavaVM* vm, void*) {
  return margelo::nitro::pandora::initialize(vm);
}
