package pandora.fashmuyhee.dev.ui

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.*
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.*

/**
 * Standard page with the original 20 dp gutters. Stacked pages (with [onBack]) follow the Settings
 * layout: back chevron, optional [parent] breadcrumb, large title, then sections 24 dp apart.
 * Tab pages (Tools, Clean) put [actions] beside the title and space sections 28 dp apart.
 *
 * @param parent Parent screen name shown above the title; tapping it goes back.
 * @param actions Controls at the top-right of the back bar, or beside a tab page's title.
 * @param note Status line above the title that is not a link, such as "Scanned just now".
 * @param gap Space between sections, overriding the 24 or 28 dp default.
 * A blank [title] on a tab page (Clean) drops the header and starts the content 20 dp down.
 */
@Composable internal fun PageScaffold(title: String, subtitle: String = "", onBack: (() -> Unit)? = null, actions: @Composable RowScope.() -> Unit = {}, parent: String? = null, note: String? = null, gap: Dp? = null, content: LazyListScope.() -> Unit) {
    val c = LocalPandoraColors.current
    LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(start = 20.dp, end = 20.dp, top = if (title.isBlank() && onBack == null) 20.dp else 0.dp, bottom = 150.dp), verticalArrangement = Arrangement.spacedBy(gap ?: if (onBack != null) 24.dp else 28.dp)) {
        if (title.isNotBlank() || onBack != null) item {
            Column {
                if (onBack != null) Row(Modifier.fillMaxWidth().padding(top = 16.dp).height(48.dp), verticalAlignment = Alignment.CenterVertically) {
                    BackButton(onBack, Modifier.offset(x = (-12).dp))
                    Spacer(Modifier.weight(1f))
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically, content = actions)
                }
                Row(Modifier.fillMaxWidth().padding(top = if (onBack != null) 6.dp else 20.dp), verticalAlignment = Alignment.Top) {
                    Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                        if (parent != null) Text(parent, Modifier.padding(bottom = 2.dp).then(if (onBack != null) Modifier.clickable(onClick = onBack) else Modifier), style = PandoraType.subhead, color = c.tertiary)
                        if (note != null) Text(note, Modifier.padding(bottom = 2.dp), style = PandoraType.subhead, color = c.tertiary)
                        if (title.isNotBlank()) Text(title, Modifier.semantics { heading() }, style = PandoraType.large)
                        if (subtitle.isNotBlank()) Text(subtitle, style = PandoraType.subhead, color = c.secondary)
                    }
                    if (onBack == null) Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically, content = actions)
                }
            }
        }
        content()
    }
}

