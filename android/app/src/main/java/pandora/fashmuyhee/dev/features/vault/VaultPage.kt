package pandora.fashmuyhee.dev.features.vault

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.ui.*

/**
 * The vault's form page: back button, optional eyebrow, large title, intro (announced when it
 * changes), scrolling body and a fixed footer.
 */
@Composable internal fun VaultPage(title: String, onBack: () -> Unit, eyebrow: String = "", intro: String = "", introColor: androidx.compose.ui.graphics.Color? = null, footer: (@Composable () -> Unit)? = null, content: @Composable ColumnScope.() -> Unit) {
    val c = LocalPandoraColors.current
    Column(Modifier.fillMaxSize().background(c.ground).imePadding()) {
        Box(Modifier.padding(start = 8.dp, top = 16.dp).height(48.dp), contentAlignment = Alignment.CenterStart) { BackButton(onBack) }
        Column(Modifier.weight(1f).verticalScroll(rememberScrollState()).padding(horizontal = 20.dp).padding(top = 6.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
            if (eyebrow.isNotBlank()) Text(eyebrow.uppercase(), style = PandoraType.micro, color = c.tertiary)
            Text(title, Modifier.semantics { heading() }, style = PandoraType.large)
            if (intro.isNotBlank()) Text(intro, Modifier.semantics { liveRegion = LiveRegionMode.Polite }, style = PandoraType.subhead, color = introColor ?: c.secondary)
            content()
        }
        if (footer != null) Box(Modifier.padding(horizontal = 20.dp).padding(top = 10.dp, bottom = 16.dp)) { footer() }
    }
}
