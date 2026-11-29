# Sankara ID pour le Web

```html
<script src="https://cdn.jsdelivr.net/gh/sankara-id/sdks@stable/web/dist/sankara-id.js"></script>
```

```js
SankaraID.open({ sessionId, token, onResult: (result) => handle(result) });
```

Avec npm :

```bash
npm install https://github.com/sankara-id/sdks/releases/latest/download/sankara-id-web.tgz
```

```js
import { open } from '@sankara-id/web';
```

Le site doit être autorisé dans le tableau de bord. Sinon, utilisez `SankaraID.redirect({ sessionId, token })`.
