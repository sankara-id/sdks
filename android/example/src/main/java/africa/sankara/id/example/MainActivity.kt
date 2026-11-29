package africa.sankara.id.example

import android.os.Bundle
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity
import africa.sankara.id.SankaraResult
import africa.sankara.id.SankaraSession
import africa.sankara.id.SankaraVerification

class MainActivity : AppCompatActivity() {

    private lateinit var status: TextView

    private val verification = registerForActivityResult(SankaraVerification()) { result ->
        status.text = describe(result)
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val uid = EditText(this).apply { hint = "uid de la session" }
        val token = EditText(this).apply { hint = "session_token" }
        status = TextView(this).apply { textSize = 16f }
        val start = Button(this).apply {
            text = "Vérifier mon identité"
            setOnClickListener {
                verification.launch(SankaraSession(uid.text.toString().trim(), token.text.toString().trim()))
            }
        }
        setContentView(LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(48, 48, 48, 48)
            listOf(uid, token, start, status).forEach(::addView)
        })
    }

    private fun describe(result: SankaraResult): String = when (result) {
        SankaraResult.Completed -> "Parcours terminé. Lisez la décision sur votre serveur."
        is SankaraResult.Interrupted -> "Parcours interrompu : ${result.reason}"
        SankaraResult.Cancelled -> "Parcours annulé."
        SankaraResult.Expired -> "Session expirée. Créez une nouvelle session."
        is SankaraResult.Failed -> "Erreur : ${result.code}"
    }
}
