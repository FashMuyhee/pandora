package pandora.fashmuyhee.dev.features.browser

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.selection.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.draw.clip
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.ui.*

/** Layouts with their labels and icons, in the original order. */
private val LAYOUTS = listOf(Triple("list", "List", "listBullets"), Triple("grid", "Grid", "grid"), Triple("gallery", "Gallery", "gallery"))

/** Three large radio cards for the folder layout: List, Grid, Gallery. */
@Composable internal fun LayoutPicker(value: String, onChange: (String) -> Unit) {
    val c = LocalPandoraColors.current
    Row(Modifier.selectableGroup(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        LAYOUTS.forEach { (key, label, icon) ->
            val on = value == key
            val tint = if (on) c.accent else c.secondary
            val shape = RoundedCornerShape(18.dp)
            Column(Modifier.weight(1f).height(80.dp).clip(shape).background(if (on) c.accentSoft else c.surface).border(1.5.dp, if (on) c.accent else c.border, shape)
                .selectable(on, role = Role.RadioButton) { onChange(key) }, horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterVertically)) {
                PandoraIcon(icon, Modifier.size(22.dp), tint)
                Text(label, style = PandoraType.callout.copy(fontWeight = FontWeight.Medium), color = tint)
            }
        }
    }
}
