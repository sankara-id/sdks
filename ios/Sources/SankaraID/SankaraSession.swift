import Foundation

public let sankaraSdkVersion = "1.0.1"

public struct SankaraSession: Equatable {
    public let sessionId: String
    public let token: String
    public let baseURL: URL

    public init(sessionId: String, token: String, baseURL: URL = URL(string: "https://www.sankara.africa")!) {
        self.sessionId = sessionId
        self.token = token
        self.baseURL = baseURL
    }

    public func url(platform: String = "ios") -> URL? {
        guard var components = URLComponents(url: baseURL, resolvingAgainstBaseURL: false) else { return nil }
        let base = components.path.hasSuffix("/") ? String(components.path.dropLast()) : components.path
        components.path = "\(base)/v/\(sessionId)"
        components.queryItems = [
            URLQueryItem(name: "token", value: token),
            URLQueryItem(name: "sdk", value: platform),
            URLQueryItem(name: "v", value: sankaraSdkVersion),
        ]
        return components.url
    }
}
