<p align="center"><img src="assets/sankara-id-logo.svg" alt="Sankara ID" width="96"></p>

# SDK Sankara ID

Ces SDK ouvrent le parcours de vérification Sankara ID dans une application mobile. Ils gèrent la caméra, l'envoi de fichiers et préviennent l'application à la fin du parcours.

| Plateforme | Dossier | Paquet |
|---|---|---|
| Android | `android/` | `africa.sankara.id:sankara-id` |
| Flutter | `flutter/` | `sankara_id` |
| iOS | `ios/` (`Package.swift` à la racine) | Swift Package `SankaraID`, CocoaPods `SankaraID` |
| React Native | `react-native/` | `@sankara-id/react-native` |
| Web | `web/` | `@sankara-id/web` |

## Installation

Les commandes installent toujours la dernière version stable : la branche `stable` suit automatiquement la dernière release publiée.

**Android**, avec JitPack. Dans `settings.gradle.kts`, ajoutez `maven("https://jitpack.io")` aux dépôts, puis dans le module :

```kotlin
implementation("com.github.sankara-id:sdks:stable-SNAPSHOT")
```

**Flutter** :

```bash
flutter pub add sankara_id --git-url=https://github.com/sankara-id/sdks.git --git-path=flutter --git-ref=stable
```

**iOS**, Swift Package Manager : `https://github.com/sankara-id/sdks`, règle de dépendance **Branch** `stable`, ou dans `Package.swift` :

```swift
.package(url: "https://github.com/sankara-id/sdks", branch: "stable")
```

**iOS**, CocoaPods :

```ruby
pod 'SankaraID', :git => 'https://github.com/sankara-id/sdks.git', :branch => 'stable'
```

**React Native** :

```bash
npm install react-native-webview https://github.com/sankara-id/sdks/releases/latest/download/sankara-id-react-native.tgz
```

**Web** :

```html
<script src="https://cdn.jsdelivr.net/gh/sankara-id/sdks@stable/web/dist/sankara-id.js"></script>
```

## Publier une version

1. Mettez à jour la version dans `flutter/pubspec.yaml`, `SankaraID.podspec`, `android/sankara-id/build.gradle.kts`, `flutter/lib/src/session.dart`, `ios/Sources/SankaraID/SankaraSession.swift`, `react-native/package.json`, `react-native/src/session.ts`, `web/package.json` et `web/src/session.ts`, puis lancez `npm run build` dans `web/`.
2. Publiez une release GitHub avec le tag de la version, par exemple `1.1.0`, sans préfixe.
3. Le workflow `Stable` déplace la branche `stable` sur cette release : toutes les intégrations la reçoivent à leur prochaine mise à jour.

## Principe

1. Votre serveur crée la session avec votre clé d'API et transmet `uid` et `session_token` à l'application. La clé d'API ne doit jamais se trouver dans l'application.
2. L'application ouvre le parcours avec le SDK.
3. Le SDK renvoie un résultat : `completed`, `interrupted`, `cancelled`, `expired` ou `failed`.
4. `completed` signifie seulement que la personne est allée au bout du parcours. Lisez toujours la décision côté serveur, par webhook ou par API.

## Android

Le SDK déclare l'autorisation caméra et demande l'accord de l'utilisateur au moment voulu.

```kotlin
private val verification = registerForActivityResult(SankaraVerification()) { result ->
    when (result) {
        SankaraResult.Completed -> refreshFromServer()
        is SankaraResult.Interrupted -> refreshFromServer()
        SankaraResult.Cancelled -> Unit
        SankaraResult.Expired -> createNewSession()
        is SankaraResult.Failed -> showRetry(result.code)
    }
}

verification.launch(SankaraSession(sessionId = uid, token = sessionToken))
```

## Flutter

```dart
final result = await SankaraId.start(context, SankaraSession(sessionId: uid, token: sessionToken));
```

Ajoutez dans l'application :

- Android, `AndroidManifest.xml` : `<uses-permission android:name="android.permission.CAMERA" />`
- iOS, `Info.plist` : `NSCameraUsageDescription` et, pour l'import de photos, `NSPhotoLibraryUsageDescription`.

Le widget `SankaraVerificationView` permet aussi d'intégrer le parcours dans votre propre écran.

## iOS

```swift
SankaraID.start(from: self, session: SankaraSession(sessionId: uid, token: sessionToken)) { result in
    switch result {
    case .completed, .interrupted: refreshFromServer()
    case .cancelled: break
    case .expired: createNewSession()
    case .failed(let code): showRetry(code)
    }
}
```

Ajoutez `NSCameraUsageDescription` dans `Info.plist`. iOS 14.3 minimum pour la caméra dans le parcours. Sur iOS 15 et plus, l'autorisation de la caméra est demandée par le SDK.

## Événements

Le parcours hébergé, ouvert avec `?sdk=<plateforme>`, envoie au SDK des messages `{"source":"sankara-id","version":1,"event":...}` :

| Événement | Données |
|---|---|
| `ready` | |
| `step` | `step_type`, `position` |
| `completed` | |
| `interrupted` | `reason` |
| `cancelled` | |
| `expired` | |
| `error` | `code` : `network`, `camera_denied`, `unknown` |

Aucune donnée personnelle ni aucun résultat de contrôle ne passe par ces messages.

## Exemples

Chaque exemple ouvre le parcours à partir d'un `uid` et d'un `session_token` collés à l'écran.

- Android : `cd android && ./gradlew :example:installDebug`
- Flutter : `cd flutter/example && flutter run`
- iOS : `cd ios/Example && xcodegen && open SankaraIDExample.xcodeproj`

## Développement

- Android : `cd android && gradle :sankara-id:testDebugUnitTest :sankara-id:assembleRelease`
- Flutter : `cd flutter && flutter analyze && flutter test`
- iOS : `swift test` à la racine, puis compilation dans Xcode pour la partie interface.

## Licence

Apache 2.0, voir [LICENSE](LICENSE).
