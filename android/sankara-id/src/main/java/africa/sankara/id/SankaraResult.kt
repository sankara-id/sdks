package africa.sankara.id

sealed class SankaraResult {
    data object Completed : SankaraResult()
    data class Interrupted(val reason: String) : SankaraResult()
    data object Cancelled : SankaraResult()
    data object Expired : SankaraResult()
    data class Failed(val code: String) : SankaraResult()

    internal fun kind(): String = when (this) {
        Completed -> "completed"
        is Interrupted -> "interrupted"
        Cancelled -> "cancelled"
        Expired -> "expired"
        is Failed -> "error"
    }

    internal fun detail(): String? = when (this) {
        is Interrupted -> reason
        is Failed -> code
        else -> null
    }

    internal companion object {
        fun of(kind: String?, detail: String?): SankaraResult = when (kind) {
            "completed" -> Completed
            "interrupted" -> Interrupted(detail ?: "stopped")
            "cancelled" -> Cancelled
            "expired" -> Expired
            else -> Failed(detail ?: "unknown")
        }
    }
}
