package pandora.fashmuyhee.dev.ui

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalWindowInfo
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.*
import pandora.fashmuyhee.dev.R

/** Welcome, step 1 of 3: drifting photo collage, wordmark, tagline, expandable promises and Get started. */
@Composable internal fun OnboardingWelcome(onStart: () -> Unit) {
    val c = LocalPandoraColors.current
    val scale = with(LocalDensity.current) { LocalWindowInfo.current.containerSize.width.toDp().value } / 390f
    Box(Modifier.fillMaxSize().background(c.ground)) {
        OnboardingCollage(scale)
        Text("1 / 3", Modifier.align(Alignment.TopEnd).padding(top = 20.dp, end = 24.dp).clip(RoundedCornerShape(12.dp))
            .background(if (c.dark) Color(0xB30A0A0C) else Color(0xDBFFFFFF)).padding(horizontal = 10.dp, vertical = 5.dp)
            .semantics { contentDescription = "Step 1 of 3" }, style = PandoraType.code, color = c.text)
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(top = (352 * scale).dp).padding(horizontal = 24.dp).padding(bottom = 28.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                Image(painterResource(R.drawable.pandora_brand), null, Modifier.size(52.dp).clip(RoundedCornerShape(15.dp)))
                Text("Pandora", Modifier.semantics { heading() }, style = PandoraType.display.copy(fontSize = 44.sp, lineHeight = 48.sp, letterSpacing = (-2).sp))
            }
            Text("Every file on your phone, calm and in order.", Modifier.padding(top = 16.dp), style = PandoraType.title.copy(fontSize = 22.sp, lineHeight = 28.sp, letterSpacing = (-0.5).sp))
            OnboardingValueList()
            Spacer(Modifier.height(24.dp))
            PandoraButton(onStart, Modifier.fillMaxWidth().heightIn(min = 58.dp)) { Text("Get started"); Spacer(Modifier.width(8.dp)); PandoraIcon("arrowRight", Modifier.size(18.dp), c.onAccent) }
            Text("No account. No ads. Your files never leave your phone unless you send them.", Modifier.fillMaxWidth().padding(top = 12.dp), style = PandoraType.caption, color = c.tertiary, textAlign = TextAlign.Center)
        }
    }
}
