package com.margelo.nitro.pandora.nativecore

import com.facebook.react.BaseReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.module.model.ReactModuleInfoProvider

// No TurboModule of its own: loading the package loads libPandoraCore, which registers
// the HybridObject with Nitro's registry.
class PandoraCorePackage : BaseReactPackage() {
  override fun getModule(name: String, reactContext: ReactApplicationContext): NativeModule? = null

  override fun getReactModuleInfoProvider(): ReactModuleInfoProvider = ReactModuleInfoProvider { HashMap() }

  companion object {
    init {
      PandoraCoreOnLoad.initializeNative()
    }
  }
}
