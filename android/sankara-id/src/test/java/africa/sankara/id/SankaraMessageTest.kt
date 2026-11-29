package africa.sankara.id

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class SankaraMessageTest {

    @Test
    fun aCompletedMessageBecomesACompletedResult() {
        val message = SankaraMessage.parse("""{"source":"sankara-id","version":1,"event":"completed"}""")
        assertEquals(SankaraResult.Completed, message?.result())
    }

    @Test
    fun anInterruptionKeepsItsReason() {
        val text = """{"source":"sankara-id","event":"interrupted","reason":"company_link_not_confirmed"}"""
        assertEquals(SankaraResult.Interrupted("company_link_not_confirmed"), SankaraMessage.parse(text)?.result())
    }

    @Test
    fun aStepIsNotAResult() {
        val text = """{"source":"sankara-id","event":"step","step_type":"liveness"}"""
        val message = SankaraMessage.parse(text)
        assertEquals("liveness", message?.stepType)
        assertNull(message?.result())
    }

    @Test
    fun foreignOrBrokenMessagesAreIgnored() {
        assertNull(SankaraMessage.parse("""{"source":"other","event":"completed"}"""))
        assertNull(SankaraMessage.parse("not json"))
        assertNull(SankaraMessage.parse(null))
    }

    @Test
    fun resultsSurviveTheTripThroughTheIntent() {
        val results = listOf(
            SankaraResult.Completed, SankaraResult.Cancelled, SankaraResult.Expired,
            SankaraResult.Interrupted("stopped"), SankaraResult.Failed("network"),
        )
        results.forEach { assertEquals(it, SankaraResult.of(it.kind(), it.detail())) }
    }
}
