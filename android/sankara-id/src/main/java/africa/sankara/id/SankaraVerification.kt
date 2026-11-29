package africa.sankara.id

import android.app.Activity
import android.content.Context
import android.content.Intent
import androidx.activity.result.contract.ActivityResultContract

class SankaraVerification : ActivityResultContract<SankaraSession, SankaraResult>() {

    override fun createIntent(context: Context, input: SankaraSession): Intent =
        Intent(context, SankaraVerificationActivity::class.java)
            .putExtra(EXTRA_URL, input.url())
            .putExtra(EXTRA_BASE_URL, input.baseUrl)

    override fun parseResult(resultCode: Int, intent: Intent?): SankaraResult {
        if (resultCode != Activity.RESULT_OK || intent == null) return SankaraResult.Cancelled
        return SankaraResult.of(intent.getStringExtra(EXTRA_KIND), intent.getStringExtra(EXTRA_DETAIL))
    }

    internal companion object {
        const val EXTRA_URL = "africa.sankara.id.URL"
        const val EXTRA_BASE_URL = "africa.sankara.id.BASE_URL"
        const val EXTRA_KIND = "africa.sankara.id.KIND"
        const val EXTRA_DETAIL = "africa.sankara.id.DETAIL"
    }
}
