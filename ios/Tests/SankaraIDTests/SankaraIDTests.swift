import XCTest
@testable import SankaraID

final class SankaraIDTests: XCTestCase {

    func testTheSessionURLOpensTheHostedFlowInIOSMode() {
        let session = SankaraSession(sessionId: "abc", token: "t0k")
        XCTAssertEqual(session.url()?.absoluteString,
                       "https://www.sankara.africa/v/abc?token=t0k&sdk=ios&v=\(sankaraSdkVersion)")
    }

    func testADictionaryMessageFromWebKitIsRead() {
        let body: [String: Any] = ["source": "sankara-id", "version": 1, "event": "completed"]
        XCTAssertEqual(SankaraMessage(body: body)?.result, .completed)
    }

    func testATextMessageKeepsTheInterruptionReason() {
        let text = #"{"source":"sankara-id","event":"interrupted","reason":"company_link_not_confirmed"}"#
        XCTAssertEqual(SankaraMessage(body: text)?.result, .interrupted(reason: "company_link_not_confirmed"))
    }

    func testAStepIsNotAResult() {
        let message = SankaraMessage(body: ["source": "sankara-id", "event": "step", "step_type": "liveness"])
        XCTAssertEqual(message?.stepType, "liveness")
        XCTAssertNil(message?.result)
    }

    func testForeignOrBrokenMessagesAreIgnored() {
        XCTAssertNil(SankaraMessage(body: ["source": "other", "event": "completed"]))
        XCTAssertNil(SankaraMessage(body: "not json"))
    }
}
