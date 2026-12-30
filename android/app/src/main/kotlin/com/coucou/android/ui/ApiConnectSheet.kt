package com.Day.android.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.Day.android.app.AppModel
import com.Day.android.core.ApiConnectPayload
import com.Day.android.core.Tokens
import com.Day.android.core.TypeScale
import com.Day.android.link.PairingPayload

/**
 * Day QR API Connect sheet: lets the user enter a temporary pair code (e.g. K8M-4P2)
 * or paste a QR Connect link, review the requested AI API access, and authorize
 * the connection from their Android device.
 */
@Composable
fun ApiConnectSheet(
    model: AppModel,
    onScanQr: () -> Unit,
    onDismiss: () -> Unit,
) {
    var input by remember { mutableStateOf("") }
    var pending by remember { mutableStateOf<ApiConnectPayload?>(null) }
    var authorized by remember { mutableStateOf<ApiConnectPayload?>(null) }
    var error by remember { mutableStateOf<String?>(null) }
    val clipboard = LocalClipboardManager.current
    val white = Color(tokens().heroText)
    val dim = Color(tokens().heroTextDim)
    val accent = Color(0xFF38BDF8)
    val ok = Color(0xFF34D399)

    fun review(raw: String) {
        val parsed = ApiConnectPayload.parse(raw)
        if (parsed == null) {
            error = "Enter a 6-character pair code (e.g. K8M-4P2) or a Day://api-connect link."
            pending = null
        } else if (parsed.isExpired) {
            error = "This temporary QR code has expired. Regenerate it on your PC."
            pending = null
        } else {
            error = null
            pending = parsed
        }
    }

    BottomSheetHost(onDismiss) {
        Text("Day QR API Connect", style = TypeScale.TITLE.style(white))
        Text(
            "Connect this phone to your PC's AI API configuration with a temporary QR code or pair code.",
            Modifier.padding(top = 4.dp, bottom = 14.dp),
            style = TypeScale.SECONDARY.style(dim),
        )

        val done = authorized
        val active = pending

        if (done != null) {
            Column(
                Modifier.fillMaxWidth()
                    .background(ok.copy(alpha = 0.12f), RoundedCornerShape(14.dp))
                    .border(1.dp, ok.copy(alpha = 0.45f), RoundedCornerShape(14.dp))
                    .padding(14.dp),
                verticalArrangement = Arrangement.spacedBy(6.dp),
            ) {
                Text("Authorized & Connected", color = ok, fontWeight = FontWeight.SemiBold, fontSize = 14.sp)
                Text("${done.desktopName} · ${done.code}", color = white, fontFamily = FontFamily.Monospace, fontSize = 13.sp)
                Text(
                    "AI providers: ${done.providers.joinToString(", ") { it.replaceFirstChar(Char::uppercase) }}",
                    color = dim,
                    fontSize = 12.sp,
                )
            }
            Spacer(Modifier.size(16.dp))
            PillButton("Done", onDismiss, Modifier.fillMaxWidth(), PillKind.PRIMARY, onDark = true)
        } else if (active != null) {
            Column(
                Modifier.fillMaxWidth()
                    .background(Color.White.copy(alpha = 0.05f), RoundedCornerShape(14.dp))
                    .border(1.dp, accent.copy(alpha = 0.4f), RoundedCornerShape(14.dp))
                    .padding(14.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                Row(
                    Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Text(active.desktopName, color = white, fontWeight = FontWeight.SemiBold, fontSize = 14.sp)
                    Text(
                        active.code,
                        color = accent,
                        fontFamily = FontFamily.Monospace,
                        fontWeight = FontWeight.Bold,
                        fontSize = 14.sp,
                        modifier = Modifier
                            .background(accent.copy(alpha = 0.15f), RoundedCornerShape(8.dp))
                            .padding(horizontal = 8.dp, vertical = 3.dp),
                    )
                }
                Text("Endpoint: ${active.host}:${active.port}", color = dim, fontSize = 12.sp)
                Text(
                    "Shared AI APIs: ${active.providers.joinToString(", ") { it.replaceFirstChar(Char::uppercase) }}",
                    color = white.copy(alpha = 0.85f),
                    fontSize = 12.sp,
                )
                Text(
                    "Authorize only if this pair code matches your PC screen.",
                    color = dim,
                    fontSize = 11.sp,
                )
            }
            Row(Modifier.fillMaxWidth().padding(top = 16.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                PillButton("Back", { pending = null }, Modifier.weight(1f), onDark = true)
                PillButton(
                    "Authorize",
                    {
                        if (active.rawLink.isNotBlank() && PairingPayload.parse(active.rawLink) != null) {
                            model.pair(active.rawLink)
                        }
                        authorized = active
                    },
                    Modifier.weight(1f),
                    PillKind.PRIMARY,
                    onDark = true,
                )
            }
        } else {
            OutlinedTextField(
                input,
                { input = it; error = null },
                Modifier.fillMaxWidth(),
                singleLine = true,
                shape = RoundedCornerShape(14.dp),
                placeholder = { Text("K8M-4P2 or Day://api-connect?…", color = Color(Tokens.DARK.textFaint)) },
                keyboardOptions = KeyboardOptions(
                    capitalization = KeyboardCapitalization.Characters,
                    keyboardType = KeyboardType.Ascii,
                ),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedTextColor = white,
                    unfocusedTextColor = white,
                    cursorColor = accent,
                    focusedBorderColor = accent,
                    unfocusedBorderColor = white.copy(alpha = 0.25f),
                ),
            )
            error?.let {
                Text(it, Modifier.padding(top = 8.dp), style = TypeScale.SECONDARY.style(Color(Tokens.DARK.danger)))
            }
            Row(Modifier.fillMaxWidth().padding(top = 14.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                PillButton(
                    "Paste",
                    {
                        val clip = clipboard.getText()?.text.orEmpty().trim()
                        input = clip
                        error = null
                    },
                    Modifier.weight(1f),
                    onDark = true,
                )
                PillButton(
                    "Continue",
                    { review(input) },
                    Modifier.weight(1f),
                    PillKind.PRIMARY,
                    enabled = input.isNotBlank(),
                    onDark = true,
                )
            }
            Spacer(Modifier.size(10.dp))
            PillButton(
                "Scan QR code instead",
                {
                    onDismiss()
                    onScanQr()
                },
                Modifier.fillMaxWidth(),
                onDark = true,
            )
        }
    }
}
