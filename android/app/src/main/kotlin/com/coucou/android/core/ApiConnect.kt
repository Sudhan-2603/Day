package com.Day.android.core

import java.net.URI
import java.net.URLDecoder

/**
 * Payload for Day QR API Connect — lets an Android device authenticate against
 * a desktop's AI API configuration via a temporary QR code, URI link, or
 * 6-character pair code (e.g. "K8M-4P2").
 */
data class ApiConnectPayload(
    val code: String,
    val host: String,
    val port: Int,
    val desktopName: String,
    val providers: List<String>,
    val expiresAtEpochSec: Long?,
    val rawLink: String,
) {
    val isExpired: Boolean
        get() = expiresAtEpochSec != null && (System.currentTimeMillis() / 1000L) > expiresAtEpochSec

    val isManualCodeOnly: Boolean
        get() = rawLink.isBlank()

    companion object {
        private val PAIR_CODE_REGEX = Regex("^[A-Za-z0-9]{3}-?[A-Za-z0-9]{3}$")

        /** Normalizes a 6-character pair code to "XXX-XXX". Returns null if invalid. */
        fun normalizePairCode(input: String): String? {
            val clean = input.trim().uppercase()
            if (!PAIR_CODE_REGEX.matches(clean)) return null
            val raw = clean.replace("-", "")
            return "${raw.substring(0, 3)}-${raw.substring(3, 6)}"
        }

        /**
         * Parses:
         * - `Day://api-connect?v=1&code=XXX-XXX&host=...&port=...&providers=...&exp=...`
         * - `Day://pair?v=1&...&api_code=XXX-XXX`
         * - Manual pair code `XXX-XXX` or `XXXXXX`
         */
        fun parse(text: String): ApiConnectPayload? {
            val trimmed = text.trim()
            if (trimmed.isEmpty()) return null

            val normalizedCode = normalizePairCode(trimmed)
            if (normalizedCode != null) {
                return ApiConnectPayload(
                    code = normalizedCode,
                    host = "local",
                    port = 38420,
                    desktopName = "Day PC",
                    providers = listOf("anthropic", "google", "openai"),
                    expiresAtEpochSec = null,
                    rawLink = "",
                )
            }

            val uri = try { URI(trimmed) } catch (_: Exception) { return null }
            val scheme = uri.scheme?.lowercase() ?: return null
            if (scheme != "day") return null
            val uriHost = uri.host?.lowercase() ?: return null
            if (uriHost != "api-connect" && uriHost != "pair") return null

            val q = (uri.rawQuery ?: return null).split("&").mapNotNull {
                val i = it.indexOf('=')
                if (i <= 0) null
                else it.substring(0, i) to URLDecoder.decode(it.substring(i + 1), "UTF-8")
            }.toMap()

            val code = (q["code"] ?: q["api_code"])?.let(::normalizePairCode) ?: "API-OK"
            val host = q["host"]?.takeIf { it.isNotBlank() && it.length <= 253 } ?: "127.0.0.1"
            val port = q["port"]?.toIntOrNull()?.takeIf { it in 1..65535 } ?: 38420
            val name = q["name"].orEmpty().ifBlank { "Day PC" }.take(64)
            val providers = q["providers"]
                ?.split(",")
                ?.map { it.trim().lowercase() }
                ?.filter { it.isNotEmpty() }
                ?.ifEmpty { null }
                ?: listOf("anthropic", "google", "openai")
            val exp = (q["exp"] ?: q["api_exp"])?.toLongOrNull()

            return ApiConnectPayload(
                code = code,
                host = host,
                port = port,
                desktopName = name,
                providers = providers,
                expiresAtEpochSec = exp,
                rawLink = trimmed,
            )
        }
    }
}
