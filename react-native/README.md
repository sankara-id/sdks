# Sankara ID pour React Native

```bash
npm install react-native-webview https://github.com/sankara-id/sdks/releases/latest/download/sankara-id-react-native.tgz
```

```tsx
import { SankaraVerificationModal } from '@sankara-id/react-native';

<SankaraVerificationModal session={session} onResult={(result) => { setSession(null); handle(result); }} />
```

`session` vaut `{ sessionId, token }` pour ouvrir le parcours, `null` pour le fermer. L'application d'exemple est dans `example/`.
