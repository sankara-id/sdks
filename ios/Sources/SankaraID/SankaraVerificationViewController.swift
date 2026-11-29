#if canImport(UIKit) && canImport(WebKit)
import AVFoundation
import UIKit
import WebKit

public protocol SankaraVerificationDelegate: AnyObject {
    func sankaraVerification(_ controller: SankaraVerificationViewController, didFinishWith result: SankaraResult)
    func sankaraVerification(_ controller: SankaraVerificationViewController, didReachStep stepType: String)
}

public extension SankaraVerificationDelegate {
    func sankaraVerification(_ controller: SankaraVerificationViewController, didReachStep stepType: String) {}
}

private final class WeakMessageHandler: NSObject, WKScriptMessageHandler {
    weak var target: WKScriptMessageHandler?

    init(_ target: WKScriptMessageHandler) {
        self.target = target
    }

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        target?.userContentController(controller, didReceive: message)
    }
}

public final class SankaraVerificationViewController: UIViewController {
    public weak var delegate: SankaraVerificationDelegate?
    public var onResult: ((SankaraResult) -> Void)?

    private let session: SankaraSession
    private var webView: WKWebView!
    private var outcome: SankaraResult?
    private var finished = false

    public init(session: SankaraSession) {
        self.session = session
        super.init(nibName: nil, bundle: nil)
    }

    @available(*, unavailable)
    required init?(coder: NSCoder) {
        fatalError("init(coder:) is not supported")
    }

    public override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .systemBackground
        navigationItem.leftBarButtonItem = UIBarButtonItem(
            title: "Fermer", style: .plain, target: self, action: #selector(closeTapped))
        webView = makeWebView()
        view.addSubview(webView)
        webView.translatesAutoresizingMaskIntoConstraints = false
        NSLayoutConstraint.activate([
            webView.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor),
            webView.bottomAnchor.constraint(equalTo: view.bottomAnchor),
            webView.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            webView.trailingAnchor.constraint(equalTo: view.trailingAnchor),
        ])
        guard let url = session.url() else { return finish(.failed(code: "invalid_session")) }
        webView.load(URLRequest(url: url))
    }

    private func makeWebView() -> WKWebView {
        let configuration = WKWebViewConfiguration()
        configuration.allowsInlineMediaPlayback = true
        configuration.mediaTypesRequiringUserActionForPlayback = []
        configuration.userContentController.add(WeakMessageHandler(self), name: "sankara")
        let view = WKWebView(frame: .zero, configuration: configuration)
        view.navigationDelegate = self
        view.uiDelegate = self
        return view
    }

    @objc private func closeTapped() {
        finish(outcome ?? .cancelled)
    }

    private func trusted(_ url: URL?) -> Bool {
        url?.scheme == "https" && url?.host == session.baseURL.host
    }

    private func handle(_ message: SankaraMessage) {
        if message.event == "step", let step = message.stepType {
            delegate?.sankaraVerification(self, didReachStep: step)
        }
        guard let result = message.result else { return }
        outcome = result
        switch result {
        case .completed:
            DispatchQueue.main.asyncAfter(deadline: .now() + 1.5) { [weak self] in self?.finish(result) }
        case .cancelled:
            finish(result)
        default:
            break
        }
    }

    private func finish(_ result: SankaraResult) {
        guard !finished else { return }
        finished = true
        webView?.configuration.userContentController.removeScriptMessageHandler(forName: "sankara")
        delegate?.sankaraVerification(self, didFinishWith: result)
        onResult?(result)
    }
}

extension SankaraVerificationViewController: WKScriptMessageHandler {
    public func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard trusted(message.frameInfo.request.url), let parsed = SankaraMessage(body: message.body) else { return }
        handle(parsed)
    }
}

extension SankaraVerificationViewController: WKNavigationDelegate {
    public func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                        decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = action.request.url, !trusted(url), action.targetFrame?.isMainFrame ?? true else {
            return decisionHandler(.allow)
        }
        UIApplication.shared.open(url)
        decisionHandler(.cancel)
    }

    public func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        handle(SankaraMessage(event: "error", code: "network"))
    }
}

extension SankaraVerificationViewController: WKUIDelegate {
    public func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration,
                        for action: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let url = action.request.url { UIApplication.shared.open(url) }
        return nil
    }

    @available(iOS 15.0, *)
    public func webView(_ webView: WKWebView, requestMediaCapturePermissionFor origin: WKSecurityOrigin,
                        initiatedByFrame frame: WKFrameInfo, type: WKMediaCaptureType,
                        decisionHandler: @escaping (WKPermissionDecision) -> Void) {
        guard origin.protocol == "https", origin.host == session.baseURL.host, type == .camera else {
            return decisionHandler(.deny)
        }
        AVCaptureDevice.requestAccess(for: .video) { granted in
            DispatchQueue.main.async { decisionHandler(granted ? .grant : .deny) }
        }
    }
}

public enum SankaraID {
    public static func start(from presenter: UIViewController, session: SankaraSession,
                             completion: @escaping (SankaraResult) -> Void) {
        let controller = SankaraVerificationViewController(session: session)
        let navigation = UINavigationController(rootViewController: controller)
        navigation.modalPresentationStyle = .fullScreen
        controller.onResult = { [weak navigation] result in
            navigation?.dismiss(animated: true) { completion(result) }
        }
        presenter.present(navigation, animated: true)
    }
}
#endif
