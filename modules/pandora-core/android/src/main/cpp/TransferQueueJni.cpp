// JNI view of the native transfer queue for TransferService (the foreground notification).
// Kept deliberately small: one flat snapshot string, plus pause / resume / cancel by id.

#include <jni.h>

#include <pandora/jobs.hpp>

#include <string>

namespace {

namespace core = pandora;

std::string fromJava(JNIEnv* env, jstring s) {
  const char* chars = env->GetStringUTFChars(s, nullptr);
  std::string out(chars);
  env->ReleaseStringUTFChars(s, chars);
  return out;
}

}  // namespace

extern "C" {

// The job holding the queue (running, or paused after it started) as fields separated by
// U+001F: id, state (0 queued, 1 running, 2 paused), mode (0 copy, 1 move), title, to,
// bytesDone, bytesTotal, filesDone, filesTotal, waiting (other unfinished jobs). Before the job
// has counted its files, the files fields fall back to the selected items.
// Empty when nothing is unfinished.
JNIEXPORT jstring JNICALL Java_com_margelo_nitro_pandora_nativecore_TransferQueueNative_snapshot(JNIEnv* env, jclass) {
  const auto jobs = core::JobQueue::shared().list();
  const core::JobSnapshot* active = nullptr;
  int unfinished = 0;
  for (const auto& j : jobs) {
    if (j.state == core::JobState::Done || j.state == core::JobState::Cancelled) continue;
    unfinished++;
    const bool holds = j.state == core::JobState::Running || (j.state == core::JobState::Paused && j.startedAtMs > 0);
    if (holds && (!active || active->state != core::JobState::Running)) active = &j;
  }
  // Nothing started yet (e.g. only queued or paused-before-start jobs): show the next one.
  if (!active) {
    for (auto it = jobs.rbegin(); it != jobs.rend(); ++it) {
      if (it->state == core::JobState::Queued || it->state == core::JobState::Paused) {
        active = &*it;
        break;
      }
    }
  }
  if (!active) return env->NewStringUTF("");
  const char sep = '\x1f';
  std::string out;
  out += active->id + sep;
  out += std::to_string(static_cast<int>(active->state)) + sep;
  out += std::to_string(active->spec.mode == core::TransferMode::Move ? 1 : 0) + sep;
  out += active->spec.title + sep;
  out += active->spec.to + sep;
  out += std::to_string(active->bytesDone) + sep;
  out += std::to_string(active->bytesTotal) + sep;
  const bool counted = active->filesTotal > 0;
  out += std::to_string(counted ? active->filesDone : active->itemsDone) + sep;
  out += std::to_string(counted ? active->filesTotal : static_cast<int>(active->spec.items.size())) + sep;
  out += std::to_string(unfinished - 1);
  return env->NewStringUTF(out.c_str());
}

JNIEXPORT void JNICALL Java_com_margelo_nitro_pandora_nativecore_TransferQueueNative_pause(JNIEnv* env, jclass, jstring id) {
  core::JobQueue::shared().pause(fromJava(env, id));
}

JNIEXPORT void JNICALL Java_com_margelo_nitro_pandora_nativecore_TransferQueueNative_resume(JNIEnv* env, jclass, jstring id) {
  core::JobQueue::shared().resume(fromJava(env, id));
}

JNIEXPORT void JNICALL Java_com_margelo_nitro_pandora_nativecore_TransferQueueNative_cancel(JNIEnv* env, jclass, jstring id) {
  core::JobQueue::shared().cancel(fromJava(env, id));
}

}  // extern "C"
