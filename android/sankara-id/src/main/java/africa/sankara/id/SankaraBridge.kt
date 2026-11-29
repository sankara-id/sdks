package africa.sankara.id

import android.os.Handler
import android.os.Looper
import android.webkit.JavascriptInterface

internal class SankaraBridge(private val onMessage: (SankaraMessage) -> Unit) {
    private val main = Handler(Looper.getMainLooper())

    @JavascriptInterface
    fun postMessage(text: String?) {
        val message = SankaraMessage.parse(text) ?: return
        main.post { onMessage(message) }
    }

    companion object {
        const val NAME = "SankaraAndroid"
    }
}
