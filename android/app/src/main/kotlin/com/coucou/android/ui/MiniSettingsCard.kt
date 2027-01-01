package com.Day.android.ui

import android.os.Build
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.Day.android.app.AppModel
import com.Day.android.core.MotionChoice
import com.Day.android.core.Spacing
import com.Day.android.core.ThemeChoice
import com.Day.android.core.ThemePolicy
import com.Day.android.core.TypeScale
import com.Day.android.core.VibrationChoice
import com.Day.android.sound.SoundVolume

private enum class MiniTab(val label: String) {
    GENERAL("General"),
    APPEARANCE("Appearance"),
    SYSTEM("System Access"),
}

/**
 * Compact Mini Settings panel inside the Android Home screen, matching the
 * Windows Island mini settings flow: quick toggles for General, Appearance,
 * and System Access, plus a button to open the full Settings screen.
 */
@Composable
fun MiniSettingsCard(
    model: AppModel,
    onOverlay: (Boolean) -> Unit,
    onOpenFullSettings: () -> Unit,
    onClose: () -> Unit,
) {
    var activeTab by rememberSaveable { mutableStateOf(MiniTab.GENERAL) }
    val s = model.settings
    val t = tokens()

    Panel {
        Column(
            modifier = Modifier.fillMaxWidth().padding(Spacing.INSIDE.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text(
                    "Mini Settings",
                    modifier = Modifier.weight(1f),
                    style = TypeScale.HEADLINE.style(t.text.c()).copy(fontWeight = FontWeight.SemiBold),
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
                PillButton("Close", onClose, kind = PillKind.SECONDARY)
            }

            // Tab switcher matching the desktop mini settings sidebar.
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(6.dp),
            ) {
                for (tab in MiniTab.entries) {
                    val isSelected = activeTab == tab
                    Box(
                        modifier = Modifier
                            .weight(1f)
                            .heightIn(min = 38.dp)
                            .clip(RoundedCornerShape(10.dp))
                            .background(if (isSelected) t.text.c() else t.panel2.c())
                            .border(
                                1.dp,
                                if (isSelected) Color.Transparent else t.line.c(),
                                RoundedCornerShape(10.dp),
                            )
                            .clickable(role = Role.Tab) { activeTab = tab }
                            .semantics { selected = isSelected }
                            .padding(horizontal = 6.dp, vertical = 8.dp),
                        contentAlignment = Alignment.Center,
                    ) {
                        Text(
                            tab.label,
                            style = TypeScale.LABEL.style(
                                if (isSelected) Color(t.bg) else t.textDim.c(),
                            ).copy(fontWeight = FontWeight.SemiBold),
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                    }
                }
            }

            RowDivider()

            when (activeTab) {
                MiniTab.GENERAL -> {
                    MiniSwitchRow(
                        title = "Island overlay",
                        hint = "Show floating pill over other apps",
                        checked = model.overlayOn,
                        onChange = onOverlay,
                    )
                    RowDivider()
                    MiniSwitchRow(
                        title = "Sound",
                        hint = "Play alert chimes",
                        checked = s.soundOn,
                        onChange = { model.updateSettings(s.copy(soundOn = it)) },
                    )
                    Column(modifier = Modifier.fillMaxWidth()) {
                        Row(modifier = Modifier.fillMaxWidth()) {
                            Text("Volume", modifier = Modifier.weight(1f), style = TypeScale.SECONDARY.style(t.textDim.c()))
                            Text(
                                "${(s.volume / SoundVolume.MAX * 100).toInt().coerceIn(0, 100)}%",
                                style = TypeScale.SECONDARY.style(t.textDim.c()),
                            )
                        }
                        DaySlider(
                            value = s.volume,
                            onChange = { model.updateSettings(s.copy(volume = SoundVolume.clamp(it))) },
                            valueRange = 0f..SoundVolume.MAX,
                            enabled = s.soundOn,
                            label = "Volume",
                        )
                    }
                    RowDivider()
                    MiniSwitchRow(
                        title = "Finished & failed alerts",
                        hint = "Notify when an agent finishes or errors",
                        checked = s.notifyDone,
                        onChange = { model.updateSettings(s.copy(notifyDone = it)) },
                    )
                    RowDivider()
                    MiniSwitchRow(
                        title = "Quiet hours",
                        hint = "Mute non-urgent notices overnight",
                        checked = s.quiet.enabled,
                        onChange = { model.updateSettings(s.copy(quiet = s.quiet.copy(enabled = it))) },
                    )
                }

                MiniTab.APPEARANCE -> {
                    MiniChoiceRow(
                        title = "Theme",
                        options = listOf(
                            ThemeChoice.SYSTEM to "System",
                            ThemeChoice.LIGHT to "Light",
                            ThemeChoice.DARK to "Dark",
                        ),
                        selected = s.theme,
                        onSelect = { model.updateSettings(s.copy(theme = it)) },
                    )
                    if (ThemePolicy.dynamicAvailable(Build.VERSION.SDK_INT)) {
                        RowDivider()
                        MiniSwitchRow(
                            title = "Material You colors",
                            hint = "Match your wallpaper palette",
                            checked = s.dynamicColour,
                            onChange = { model.updateSettings(s.copy(dynamicColour = it)) },
                        )
                    }
                    RowDivider()
                    MiniChoiceRow(
                        title = "Motion",
                        options = listOf(
                            MotionChoice.SYSTEM to "System",
                            MotionChoice.REDUCE to "Reduce",
                            MotionChoice.FULL to "Full",
                        ),
                        selected = s.motion,
                        onSelect = { model.updateSettings(s.copy(motion = it)) },
                    )
                }

                MiniTab.SYSTEM -> {
                    MiniSwitchRow(
                        title = "Hide in Do Not Disturb",
                        hint = "Keep the island hidden while DND is on",
                        checked = s.hideIslandInDnd,
                        onChange = { model.updateSettings(s.copy(hideIslandInDnd = it)) },
                    )
                    RowDivider()
                    MiniSwitchRow(
                        title = "Keep screen off",
                        hint = "Do not wake the screen on incoming requests",
                        checked = s.keepScreenOff,
                        onChange = { model.updateSettings(s.copy(keepScreenOff = it)) },
                    )
                    RowDivider()
                    MiniSwitchRow(
                        title = "Use relay when away",
                        hint = "Stay connected outside local Wi-Fi",
                        checked = s.useRelay,
                        onChange = { model.updateSettings(s.copy(useRelay = it)) },
                    )
                    RowDivider()
                    MiniChoiceRow(
                        title = "Vibration",
                        options = listOf(
                            VibrationChoice.STANDARD to "Standard",
                            VibrationChoice.SHORT to "Short",
                            VibrationChoice.OFF to "Off",
                        ),
                        selected = s.vibration,
                        onSelect = { model.updateSettings(s.copy(vibration = it)) },
                    )
                }
            }

            RowDivider()
            PillButton(
                "Open Full Settings ↗",
                onOpenFullSettings,
                modifier = Modifier.fillMaxWidth(),
                kind = PillKind.PRIMARY,
            )
        }
    }
}

@Composable
private fun MiniSwitchRow(
    title: String,
    hint: String? = null,
    checked: Boolean,
    onChange: (Boolean) -> Unit,
) {
    val t = tokens()
    Row(
        modifier = Modifier.fillMaxWidth().padding(vertical = 2.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Column(modifier = Modifier.weight(1f)) {
            Text(title, style = TypeScale.BODY.style(t.text.c()), maxLines = 1, overflow = TextOverflow.Ellipsis)
            if (hint != null) {
                Text(hint, style = TypeScale.SECONDARY.style(t.textDim.c()), maxLines = 2, overflow = TextOverflow.Ellipsis)
            }
        }
        Spacer(Modifier.width(10.dp))
        DaySwitch(checked = checked, onChange = onChange, label = title)
    }
}

@Composable
private fun <T> MiniChoiceRow(
    title: String,
    options: List<Pair<T, String>>,
    selected: T,
    onSelect: (T) -> Unit,
) {
    val t = tokens()
    Column(modifier = Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(6.dp)) {
        Text(title, style = TypeScale.BODY.style(t.text.c()))
        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            for ((value, label) in options) {
                PillButton(
                    label,
                    { onSelect(value) },
                    modifier = Modifier.weight(1f).semantics { this.selected = value == selected },
                    kind = if (value == selected) PillKind.PRIMARY else PillKind.SECONDARY,
                )
            }
        }
    }
}
