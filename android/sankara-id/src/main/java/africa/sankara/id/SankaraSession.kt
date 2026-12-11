package africa.sankara.id

import android.net.Uri

data class SankaraSession(
    val sessionId: String,
    val token: String,
    val baseUrl: String = DEFAULT_BASE_URL,
) {
    fun url(platform: String = PLATFORM, version: String = BuildConfig.SDK_VERSION): String =
        Uri.parse(baseUrl).buildUpon()
            .appendPath("v")
            .appendPath(sessionId)
            .appendQueryParameter("token", token)
            .appendQueryParameter("sdk", platform)
            .appendQueryParameter("v", version)
            .build()
            .toString()

    companion object {
        const val DEFAULT_BASE_URL = "https://www.sankara.africa"
        const val PLATFORM = "android"
    }
}
