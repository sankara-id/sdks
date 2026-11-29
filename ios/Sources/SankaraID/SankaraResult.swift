import Foundation

public enum SankaraResult: Equatable {
    case completed
    case interrupted(reason: String)
    case cancelled
    case expired
    case failed(code: String)
}

struct SankaraMessage: Equatable {
    let event: String
    var reason: String?
    var code: String?
    var stepType: String?

    init(event: String, reason: String? = nil, code: String? = nil, stepType: String? = nil) {
        self.event = event
        self.reason = reason
        self.code = code
        self.stepType = stepType
    }

    init?(body: Any) {
        var payload = body as? [String: Any]
        if payload == nil, let text = body as? String, let data = text.data(using: .utf8) {
            payload = (try? JSONSerialization.jsonObject(with: data)) as? [String: Any]
        }
        guard let fields = payload, fields["source"] as? String == "sankara-id",
              let event = fields["event"] as? String, !event.isEmpty else { return nil }
        self.init(event: event, reason: fields["reason"] as? String,
                  code: fields["code"] as? String, stepType: fields["step_type"] as? String)
    }

    var result: SankaraResult? {
        switch event {
        case "completed": return .completed
        case "interrupted": return .interrupted(reason: reason ?? "stopped")
        case "cancelled": return .cancelled
        case "expired": return .expired
        case "error": return .failed(code: code ?? "unknown")
        default: return nil
        }
    }
}
