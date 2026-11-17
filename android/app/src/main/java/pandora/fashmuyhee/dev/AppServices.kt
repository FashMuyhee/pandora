package pandora.fashmuyhee.dev

import android.content.Context
import androidx.fragment.app.FragmentActivity
import java.lang.ref.WeakReference
import pandora.fashmuyhee.dev.data.SettingsStore
import pandora.fashmuyhee.dev.files.FileRepository
import pandora.fashmuyhee.dev.files.TransferQueue
import pandora.fashmuyhee.dev.files.TrashRepository
import pandora.fashmuyhee.dev.services.*

/** Process-wide native services; the activity is held weakly for biometric prompts. */
internal object AppServices {
    private var activityReference = WeakReference<FragmentActivity>(null)
    var activity: FragmentActivity?
        get() = activityReference.get()
        set(value) { activityReference = WeakReference(value) }
    lateinit var storage: StorageAccess; private set
    lateinit var settings: SettingsStore; private set
    lateinit var files: FileRepository; private set
    lateinit var trash: TrashRepository; private set
    lateinit var transfers: TransferQueue; private set
    lateinit var apps: AppManager; private set
    lateinit var archives: Archives; private set
    lateinit var vault: Vault; private set

    /** Opens the existing Pandora stores without changing their formats. */
    fun initialize(context: Context) {
        storage = StorageAccess(context)
        settings = SettingsStore(context)
        files = FileRepository(context, storage, settings)
        trash = TrashRepository(storage, settings)
        transfers = TransferQueue(context, settings) { files.changed() }
        apps = AppManager(context)
        archives = Archives(context)
        vault = Vault(context)
    }
}
