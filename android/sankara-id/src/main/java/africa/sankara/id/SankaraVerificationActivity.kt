package africa.sankara.id

import android.Manifest
import android.annotation.SuppressLint
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.webkit.ValueCallback
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.OnBackPressedCallback
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat

class SankaraVerificationActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private var outcome: SankaraResult? = null
    private var cameraAnswer: ((Boolean) -> Unit)? = null
    private var filesAnswer: ValueCallback<Array<Uri>>? = null
    private val main = Handler(Looper.getMainLooper())

    private val cameraPermission =
        registerForActivityResult(ActivityResultContracts.RequestPermission()) { granted ->
            if (!granted) onMessage(SankaraMessage("error", code = "camera_denied"))
            cameraAnswer?.invoke(granted)
            cameraAnswer = null
        }

    private val documents =
        registerForActivityResult(ActivityResultContracts.OpenMultipleDocuments()) { uris ->
            filesAnswer?.onReceiveValue(uris.toTypedArray())
            filesAnswer = null
        }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val url = intent.getStringExtra(SankaraVerification.EXTRA_URL)
        val base = intent.getStringExtra(SankaraVerification.EXTRA_BASE_URL)
        if (url == null || base == null) return close(SankaraResult.Failed("invalid_session"))
        webView = WebView(this)
        setContentView(webView)
        configure(Uri.parse(base).host)
        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() = close(outcome ?: SankaraResult.Cancelled)
        })
        if (savedInstanceState == null) webView.loadUrl(url) else webView.restoreState(savedInstanceState)
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun configure(host: String?) {
        val trusted = { uri: Uri -> uri.scheme == "https" && uri.host == host }
        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            mediaPlaybackRequiresUserGesture = false
            allowFileAccess = false
            allowContentAccess = true
        }
        webView.addJavascriptInterface(SankaraBridge(::onMessage), SankaraBridge.NAME)
        webView.webChromeClient = SankaraChromeClient(trusted, ::askCamera, ::pickFiles)
        webView.webViewClient = navigation(trusted)
    }

    private fun navigation(trusted: (Uri) -> Boolean) = object : WebViewClient() {
        override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
            if (!request.isForMainFrame || trusted(request.url)) return false
            startActivity(Intent(Intent.ACTION_VIEW, request.url))
            return true
        }

        override fun onReceivedError(view: WebView, request: WebResourceRequest, error: WebResourceError) {
            if (request.isForMainFrame) onMessage(SankaraMessage("error", code = "network"))
        }
    }

    private fun askCamera(answer: (Boolean) -> Unit) {
        val granted = ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA) ==
            PackageManager.PERMISSION_GRANTED
        if (granted) return answer(true)
        cameraAnswer = answer
        cameraPermission.launch(Manifest.permission.CAMERA)
    }

    private fun pickFiles(types: Array<String>, callback: ValueCallback<Array<Uri>>) {
        filesAnswer?.onReceiveValue(null)
        filesAnswer = callback
        documents.launch(types)
    }

    private fun onMessage(message: SankaraMessage) {
        val result = message.result() ?: return
        if (result is SankaraResult.Failed && result.code == "camera_denied") return
        outcome = result
        when (result) {
            SankaraResult.Completed -> main.postDelayed({ close(result) }, CLOSE_DELAY_MS)
            SankaraResult.Cancelled -> close(result)
            else -> Unit
        }
    }

    private fun close(result: SankaraResult) {
        if (isFinishing) return
        setResult(RESULT_OK, Intent()
            .putExtra(SankaraVerification.EXTRA_KIND, result.kind())
            .putExtra(SankaraVerification.EXTRA_DETAIL, result.detail()))
        finish()
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        if (::webView.isInitialized) webView.saveState(outState)
    }

    override fun onDestroy() {
        main.removeCallbacksAndMessages(null)
        if (::webView.isInitialized) webView.destroy()
        super.onDestroy()
    }

    private companion object {
        const val CLOSE_DELAY_MS = 1500L
    }
}
