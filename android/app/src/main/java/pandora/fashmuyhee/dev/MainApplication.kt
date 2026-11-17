package pandora.fashmuyhee.dev

import android.app.Application
import android.os.Build
import coil3.ImageLoader
import coil3.SingletonImageLoader
import coil3.gif.AnimatedImageDecoder
import coil3.gif.GifDecoder
import coil3.video.VideoFrameDecoder

/** Initializes native services and the shared, bounded image cache. */
class MainApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        AppServices.initialize(this)
        SingletonImageLoader.setSafe {
            ImageLoader.Builder(this).components {
                add(VideoFrameDecoder.Factory())
                if (Build.VERSION.SDK_INT >= 28) add(AnimatedImageDecoder.Factory()) else add(GifDecoder.Factory())
            }.build()
        }
    }
}
