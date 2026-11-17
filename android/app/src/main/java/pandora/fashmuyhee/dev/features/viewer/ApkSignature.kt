package pandora.fashmuyhee.dev.features.viewer

import android.content.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.text.selection.SelectionContainer
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.AppViewModel
import pandora.fashmuyhee.dev.services.ApkInfo
import pandora.fashmuyhee.dev.ui.*

/** Real signing certificate comparison and a copyable, grouped SHA-256 fingerprint. */
@Composable internal fun ApkSignature(info: ApkInfo, app: AppViewModel) {
    val c = LocalPandoraColors.current
    val context = LocalContext.current
    if (info.certSha256.isBlank()) Text("This APK isn't signed, so Android won't install it.", style = PandoraType.subhead, color = c.secondary)
    else GroupCard {
        if (info.installedVersion.isNotBlank()) Text(if (info.sameSigner) "Matches installed ${info.installedVersion}" else "Different signer from installed ${info.installedVersion}", style = PandoraType.caption, color = if (info.sameSigner) c.success else c.danger)
        Text("SHA-256${if (info.certSubject.isNotBlank()) " · ${info.certSubject}" else ""}", style = PandoraType.caption, color = c.secondary)
        Row(verticalAlignment = androidx.compose.ui.Alignment.CenterVertically) {
            SelectionContainer(Modifier.weight(1f)) { Text(info.certSha256.chunked(4).joinToString(" "), style = PandoraType.code) }
            ViewerButton("copy", "Copy SHA-256 fingerprint", { (context.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager).setPrimaryClip(ClipData.newPlainText("Certificate SHA-256", info.certSha256)); app.message("Certificate fingerprint copied") })
        }
    }
}
