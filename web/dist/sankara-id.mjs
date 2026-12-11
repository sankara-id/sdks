// src/modal.ts
var STYLE = `
.sankara-id-overlay{position:fixed;inset:0;z-index:2147483646;display:flex;align-items:center;justify-content:center;background:rgba(15,23,42,.55)}
.sankara-id-frame{position:relative;width:100%;max-width:480px;height:100%;max-height:760px;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 20px 50px rgba(15,23,42,.35)}
.sankara-id-frame iframe{width:100%;height:100%;border:0;display:block}
.sankara-id-close{position:absolute;top:10px;right:10px;width:32px;height:32px;border:0;border-radius:16px;background:#fff;color:#0f172a;box-shadow:0 1px 4px rgba(15,23,42,.25);font:20px/32px system-ui,sans-serif;cursor:pointer}
@media (max-width:540px){.sankara-id-frame{max-width:none;max-height:none;border-radius:0}}
`;
function styles(doc) {
  if (doc.getElementById("sankara-id-style")) return;
  const style = doc.createElement("style");
  style.id = "sankara-id-style";
  style.textContent = STYLE;
  doc.head.appendChild(style);
}
function mountModal(doc, url) {
  styles(doc);
  const root = doc.createElement("div");
  root.className = "sankara-id-overlay";
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-modal", "true");
  root.setAttribute("aria-label", "V\xE9rification Sankara ID");
  const box = doc.createElement("div");
  box.className = "sankara-id-frame";
  const frame = doc.createElement("iframe");
  frame.src = url;
  frame.title = "V\xE9rification Sankara ID";
  frame.allow = "camera; microphone; fullscreen; clipboard-write";
  const close = doc.createElement("button");
  close.type = "button";
  close.className = "sankara-id-close";
  close.setAttribute("aria-label", "Fermer");
  close.textContent = "\xD7";
  box.append(frame, close);
  root.appendChild(box);
  doc.body.appendChild(root);
  return { root, frame, close };
}

// src/result.ts
function text(value) {
  return typeof value === "string" && value ? value : void 0;
}
function parseMessage(raw) {
  let data;
  try {
    data = JSON.parse(raw);
  } catch (e) {
    return null;
  }
  if (!data || typeof data !== "object") return null;
  const record = data;
  const event = text(record.event);
  if (record.source !== "sankara-id" || !event) return null;
  return { event, reason: text(record.reason), code: text(record.code), stepType: text(record.step_type) };
}
function resultOf(message) {
  var _a, _b;
  switch (message.event) {
    case "completed":
      return { type: "completed" };
    case "interrupted":
      return { type: "interrupted", reason: (_a = message.reason) != null ? _a : "stopped" };
    case "cancelled":
      return { type: "cancelled" };
    case "expired":
      return { type: "expired" };
    case "error":
      return { type: "failed", code: (_b = message.code) != null ? _b : "unknown" };
    default:
      return null;
  }
}

// src/session.ts
var SDK_VERSION = "1.0.1";
var DEFAULT_BASE_URL = "https://www.sankara.africa";
function baseUrlOf(session) {
  var _a;
  return ((_a = session.baseUrl) != null ? _a : DEFAULT_BASE_URL).replace(/\/+$/, "");
}
function sessionUrl(session, origin) {
  const query = new URLSearchParams({ token: session.token });
  if (origin) {
    query.set("sdk", "web");
    query.set("v", SDK_VERSION);
    query.set("origin", origin);
  }
  return `${baseUrlOf(session)}/v/${encodeURIComponent(session.sessionId)}?${query}`;
}
function flowOrigin(session) {
  return new URL(baseUrlOf(session)).origin;
}

// src/index.ts
var CLOSE_DELAY_MS = 1500;
function open(options) {
  const { root, frame, close } = mountModal(document, sessionUrl(options, window.location.origin));
  const origin = flowOrigin(options);
  let outcome = null;
  let timer;
  let settle = () => void 0;
  const result = new Promise((resolve) => {
    settle = resolve;
  });
  let done = false;
  const finish = (value) => {
    var _a;
    if (done) return;
    done = true;
    clearTimeout(timer);
    window.removeEventListener("message", receive);
    document.removeEventListener("keydown", escape);
    root.remove();
    settle(value);
    (_a = options.onResult) == null ? void 0 : _a.call(options, value);
  };
  const dismiss = () => finish(outcome != null ? outcome : { type: "cancelled" });
  function escape(event) {
    if (event.key === "Escape") dismiss();
  }
  function receive(event) {
    var _a;
    if (event.origin !== origin || event.source !== frame.contentWindow) return;
    const message = parseMessage(typeof event.data === "string" ? event.data : JSON.stringify(event.data));
    if (!message) return;
    if (message.event === "step" && message.stepType) (_a = options.onStep) == null ? void 0 : _a.call(options, message.stepType);
    const value = resultOf(message);
    if (!value) return;
    outcome = value;
    if (value.type === "completed") timer = setTimeout(() => finish(value), CLOSE_DELAY_MS);
    if (value.type === "cancelled") finish(value);
  }
  window.addEventListener("message", receive);
  document.addEventListener("keydown", escape);
  close.addEventListener("click", dismiss);
  return { close: dismiss, result };
}
function redirect(session) {
  window.location.assign(sessionUrl(session));
}
export {
  SDK_VERSION,
  open,
  redirect
};
