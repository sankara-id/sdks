package africa.sankara.id

import org.json.JSONException
import org.json.JSONObject

internal data class SankaraMessage(
    val event: String,
    val reason: String? = null,
    val code: String? = null,
    val stepType: String? = null,
) {
    fun result(): SankaraResult? = when (event) {
        "completed" -> SankaraResult.Completed
        "interrupted" -> SankaraResult.Interrupted(reason ?: "stopped")
        "cancelled" -> SankaraResult.Cancelled
        "expired" -> SankaraResult.Expired
        "error" -> SankaraResult.Failed(code ?: "unknown")
        else -> null
    }

    companion object {
        fun parse(text: String?): SankaraMessage? {
            val json = try {
                JSONObject(text ?: return null)
            } catch (error: JSONException) {
                return null
            }
            if (json.optString("source") != "sankara-id") return null
            val event = json.optString("event").takeIf { it.isNotEmpty() } ?: return null
            return SankaraMessage(
                event = event,
                reason = json.optString("reason").takeIf { it.isNotEmpty() },
                code = json.optString("code").takeIf { it.isNotEmpty() },
                stepType = json.optString("step_type").takeIf { it.isNotEmpty() },
            )
        }
    }
}
