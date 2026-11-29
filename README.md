<p align="center"><img src="assets/sankara-id-logo.svg" alt="Sankara ID" width="96"></p>

# SDK Sankara ID

Ces SDK ouvrent le parcours de vérification Sankara ID dans une application mobile. Ils gèrent la caméra, l'envoi de fichiers et préviennent l'application à la fin du parcours.

| Plateforme | Dossier | Paquet |
|---|---|---|
| Android | `android/` | `africa.sankara.id:sankara-id` |
| Flutter | `flutter/` | `sankara_id` |
| iOS | `ios/` (`Package.swift` à la racine) | Swift Package `SankaraID`, CocoaPods `SankaraID` |

## Installation

Remplacez `1.0.0` par la dernière version publiée dans les [releases](https://github.com/sankara-id/sdks/releases).

**Android**, avec JitPack. Dans `settings.gradle.kts` :

```kotlin
dependencyResolutionManagement {
    repositories {
        google()
        mavenCentral()
        maven("https://jitpack.io")
    }
}
```

Puis dans le `build.gradle.kts` du module :

```kotlin
implementation("com.github.sankara-id:sdks:1.0.0")
```

**Flutter** :

```bash
flutter pub add sankara_id --git-url=https://github.com/sankara-id/sdks.git --git-path=flutter --git-ref=1.0.0
```

**iOS**, avec Swift Package Manager : ajoutez `https://github.com/sankara-id/sdks` dans Xcode (File, Add Package Dependencies), ou dans `Package.swift` :

```swift
.package(url: "https://github.com/sankara-id/sdks", from: "1.0.0")
```

**iOS**, avec CocoaPods :

```ruby
pod 'SankaraID', :git => 'https://github.com/sankara-id/sdks.git', :tag => '1.0.0'
```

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

## Développement

- Android : `cd android && gradle :sankara-id:testDebugUnitTest :sankara-id:assembleRelease`
- Flutter : `cd flutter && flutter analyze && flutter test`
- iOS : `swift test` à la racine, puis compilation dans Xcode pour la partie interface.

## Licence

Apache 2.0, voir [LICENSE](LICENSE).
