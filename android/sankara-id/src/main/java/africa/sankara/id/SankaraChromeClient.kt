package africa.sankara.id

import android.net.Uri
import android.webkit.PermissionRequest
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebView

internal class SankaraChromeClient(
    private val trusted: (Uri) -> Boolean,
    private val askCamera: (granted: (Boolean) -> Unit) -> Unit,
    private val pickFiles: (types: Array<String>, callback: ValueCallback<Array<Uri>>) -> Unit,
) : WebChromeClient() {

    override fun onPermissionRequest(request: PermissionRequest) {
        val wantsCamera = PermissionRequest.RESOURCE_VIDEO_CAPTURE in request.resources
        if (!wantsCamera || !trusted(request.origin)) {
            request.deny()
            return
        }
        askCamera { granted ->
            if (granted) request.grant(arrayOf(PermissionRequest.RESOURCE_VIDEO_CAPTURE)) else request.deny()
        }
    }

    override fun onShowFileChooser(
        webView: WebView,
        filePathCallback: ValueCallback<Array<Uri>>,
        fileChooserParams: FileChooserParams,
    ): Boolean {
        val types = fileChooserParams.acceptTypes.filter { it.isNotBlank() }.toTypedArray()
        pickFiles(types.ifEmpty { arrayOf("image/*", "application/pdf") }, filePathCallback)
        return true
    }
}
