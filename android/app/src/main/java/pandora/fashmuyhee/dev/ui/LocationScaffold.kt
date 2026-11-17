package pandora.fashmuyhee.dev.ui

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp

/**
 * File-location layout: one list, a collapsing large title and chips pinned below its fixed bar.
 *
 * @param eyebrow Line above the large title, such as the folder's breadcrumbs.
 */
@OptIn(ExperimentalFoundationApi::class)
@Composable internal fun LocationScaffold(
    title: String, subtitle: String, onBack: (() -> Unit)?, modifier: Modifier = Modifier,
    state: LazyListState = rememberLazyListState(), search: @Composable (() -> Unit)? = null,
    actions: @Composable RowScope.() -> Unit = {}, chips: @Composable (() -> Unit)? = null, eyebrow: (@Composable () -> Unit)? = null,
    content: LazyListScope.() -> Unit,
) {
    val c = LocalPandoraColors.current
    val collapsed by remember { derivedStateOf { state.firstVisibleItemIndex > 0 || state.firstVisibleItemScrollOffset > 56 } }
    Column(modifier.fillMaxSize()) {
        Column(Modifier.background(c.ground)) {
            Row(Modifier.fillMaxWidth().heightIn(min = 64.dp).padding(horizontal = 12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                if (onBack != null) RoundAction("back", "Back", onBack)
                if (search != null) Box(Modifier.weight(1f)) { search() }
                else Column(Modifier.weight(1f).padding(start = 8.dp)) {
                    if (collapsed) {
                        Text(title, style = PandoraType.headline, maxLines = 1, overflow = TextOverflow.Ellipsis)
                        if (subtitle.isNotBlank()) Text(subtitle, style = PandoraType.caption, color = c.secondary, maxLines = 1, overflow = TextOverflow.Ellipsis)
                    }
                }
                actions()
            }
            if (collapsed) HorizontalDivider(color = c.separator, thickness = .5.dp)
        }
        LazyColumn(state = state, contentPadding = PaddingValues(bottom = 150.dp), modifier = Modifier.fillMaxSize()) {
            if (search == null) item(key = "large-title") {
                Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 10.dp, bottom = if (chips != null) 0.dp else 20.dp), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                    if (eyebrow != null) Box(Modifier.padding(bottom = 2.dp)) { eyebrow() }
                    Text(title, style = PandoraType.large, modifier = Modifier.semantics { heading() }, maxLines = 2)
                    if (subtitle.isNotBlank()) Text(subtitle, style = PandoraType.subhead, color = c.secondary)
                }
            }
            if (chips != null) stickyHeader(key = "pinned-chips") { Box(Modifier.fillMaxWidth().background(c.ground).padding(top = 16.dp, bottom = 6.dp)) { chips() } }
            content()
        }
    }
}
