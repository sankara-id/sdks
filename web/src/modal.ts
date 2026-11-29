const STYLE = `
.sankara-id-overlay{position:fixed;inset:0;z-index:2147483646;display:flex;align-items:center;justify-content:center;background:rgba(15,23,42,.55)}
.sankara-id-frame{position:relative;width:100%;max-width:480px;height:100%;max-height:760px;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 20px 50px rgba(15,23,42,.35)}
.sankara-id-frame iframe{width:100%;height:100%;border:0;display:block}
.sankara-id-close{position:absolute;top:10px;right:10px;width:32px;height:32px;border:0;border-radius:16px;background:#fff;color:#0f172a;box-shadow:0 1px 4px rgba(15,23,42,.25);font:20px/32px system-ui,sans-serif;cursor:pointer}
@media (max-width:540px){.sankara-id-frame{max-width:none;max-height:none;border-radius:0}}
`;

export type ModalElements = { root: HTMLElement; frame: HTMLIFrameElement; close: HTMLButtonElement };

function styles(doc: Document) {
  if (doc.getElementById('sankara-id-style')) return;
  const style = doc.createElement('style');
  style.id = 'sankara-id-style';
  style.textContent = STYLE;
  doc.head.appendChild(style);
}

export function mountModal(doc: Document, url: string): ModalElements {
  styles(doc);
  const root = doc.createElement('div');
  root.className = 'sankara-id-overlay';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-label', 'Vérification Sankara ID');
  const box = doc.createElement('div');
  box.className = 'sankara-id-frame';
  const frame = doc.createElement('iframe');
  frame.src = url;
  frame.title = 'Vérification Sankara ID';
  frame.allow = 'camera; microphone; fullscreen; clipboard-write';
  const close = doc.createElement('button');
  close.type = 'button';
  close.className = 'sankara-id-close';
  close.setAttribute('aria-label', 'Fermer');
  close.textContent = '×';
  box.append(frame, close);
  root.appendChild(box);
  doc.body.appendChild(root);
  return { root, frame, close };
}
