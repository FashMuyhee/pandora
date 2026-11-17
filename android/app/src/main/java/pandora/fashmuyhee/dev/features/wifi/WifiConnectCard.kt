package pandora.fashmuyhee.dev.features.wifi

import android.graphics.Bitmap
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.draw.*
import androidx.compose.ui.graphics.*
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.style.*
import androidx.compose.ui.unit.*
import pandora.fashmuyhee.dev.services.WifiTransferStatus
import pandora.fashmuyhee.dev.ui.*

/** How to connect: QR code, PIN, network, and the address with Copy; faded while stopped. */
@Composable internal fun WifiConnectCard(status: WifiTransferStatus, qr: Bitmap?, copied: Boolean, onCopy: () -> Unit) {
    val c = LocalPandoraColors.current
    val shape = RoundedCornerShape(24.dp)
    Column(Modifier.fillMaxWidth().background(c.surface, shape).border(1.dp, c.border, shape).padding(16.dp).semantics { contentDescription = "How to connect" }, verticalArrangement = Arrangement.spacedBy(14.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(16.dp)) {
            // Dark on white in every theme, so any camera can read it.
            Box(Modifier.size(132.dp).alpha(if (status.running) 1f else .25f).background(Color.White, RoundedCornerShape(16.dp)).semantics { contentDescription = "QR code for the transfer address" }, contentAlignment = Alignment.Center) {
                if (status.running && qr != null) Image(qr.asImageBitmap(), null, Modifier.size(112.dp), filterQuality = FilterQuality.None)
            }
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                Text("PIN", style = PandoraType.micro, color = c.tertiary)
                Text(spacedPin(if (status.running) status.pin else ""), style = PandoraType.code.copy(fontSize = 26.sp, lineHeight = 32.sp, letterSpacing = 2.sp), maxLines = 1)
                Text("Asked once per browser", style = PandoraType.caption, color = c.tertiary)
                Text("NETWORK", Modifier.padding(top = 10.dp), style = PandoraType.micro, color = c.tertiary)
                Text(status.network.ifBlank { "Same Wi-Fi as this phone" }, style = PandoraType.callout, maxLines = 2)
            }
        }
        Row(Modifier.fillMaxWidth().heightIn(min = 48.dp).background(c.control, RoundedCornerShape(14.dp)).padding(start = 14.dp, end = 8.dp, top = 6.dp, bottom = 6.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Text(status.url.ifBlank { "http://—" }, Modifier.weight(1f), style = PandoraType.code.copy(fontSize = 14.sp, lineHeight = 20.sp, textDecoration = if (status.running) null else TextDecoration.LineThrough),
                color = if (status.running) c.text else c.tertiary, maxLines = 1, overflow = TextOverflow.Ellipsis)
            Row(Modifier.heightIn(min = 36.dp).clickable(enabled = status.running, role = Role.Button, onClick = onCopy).semantics { contentDescription = "Copy address" }.padding(horizontal = 8.dp),
                verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                PandoraIcon(if (copied) "check" else "copy", Modifier.size(16.dp), if (copied) c.success else c.text); Text(if (copied) "Copied" else "Copy", style = PandoraType.callout)
            }
        }
    }
}
