import SankaraID
import UIKit

final class ExampleViewController: UIViewController {
    private let uidField = ExampleViewController.field("uid de la session")
    private let tokenField = ExampleViewController.field("session_token")
    private let statusLabel = UILabel()

    override func viewDidLoad() {
        super.viewDidLoad()
        title = "Sankara ID Exemple"
        view.backgroundColor = .systemBackground
        let button = UIButton(type: .system)
        button.setTitle("Vérifier mon identité", for: .normal)
        button.addTarget(self, action: #selector(start), for: .touchUpInside)
        statusLabel.numberOfLines = 0
        let stack = UIStackView(arrangedSubviews: [uidField, tokenField, button, statusLabel])
        stack.axis = .vertical
        stack.spacing = 16
        stack.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(stack)
        NSLayoutConstraint.activate([
            stack.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor, constant: 24),
            stack.leadingAnchor.constraint(equalTo: view.leadingAnchor, constant: 24),
            stack.trailingAnchor.constraint(equalTo: view.trailingAnchor, constant: -24),
        ])
    }

    @objc private func start() {
        let session = SankaraSession(sessionId: uidField.text ?? "", token: tokenField.text ?? "")
        SankaraID.start(from: self, session: session) { [weak self] result in
            self?.statusLabel.text = Self.describe(result)
        }
    }

    private static func field(_ placeholder: String) -> UITextField {
        let field = UITextField()
        field.placeholder = placeholder
        field.borderStyle = .roundedRect
        field.autocapitalizationType = .none
        field.autocorrectionType = .no
        return field
    }

    private static func describe(_ result: SankaraResult) -> String {
        switch result {
        case .completed: return "Parcours terminé. Lisez la décision sur votre serveur."
        case .interrupted(let reason): return "Parcours interrompu : \(reason)"
        case .cancelled: return "Parcours annulé."
        case .expired: return "Session expirée. Créez une nouvelle session."
        case .failed(let code): return "Erreur : \(code)"
        }
    }
}
