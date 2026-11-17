package pandora.fashmuyhee.dev.services

import kotlinx.coroutines.suspendCancellableCoroutine
import java.util.concurrent.CompletableFuture
import java.util.concurrent.Executors
import kotlin.coroutines.resume
import kotlin.coroutines.resumeWithException

/** Asynchronous service result, also completed by Android's biometric callbacks. */
internal class NativeTask<T> {
    private val future = CompletableFuture<T>()
    fun resolve(value: T) { future.complete(value) }
    fun reject(error: Throwable) { future.completeExceptionally(error) }
    /** Suspends the caller without blocking the main thread. */
    suspend fun await(): T = suspendCancellableCoroutine { continuation ->
        future.whenComplete { value, error ->
            if (continuation.isActive) {
                if (error != null) continuation.resumeWithException(error.cause ?: error)
                else continuation.resume(value)
            }
        }
    }
    companion object {
        private val workers = Executors.newFixedThreadPool(4)
        /** Executes disk and platform operations on a bounded worker pool. */
        fun <T> async(work: () -> T): NativeTask<T> = NativeTask<T>().also { result ->
            workers.execute { try { result.resolve(work()) } catch (error: Throwable) { result.reject(error) } }
        }
    }
}
