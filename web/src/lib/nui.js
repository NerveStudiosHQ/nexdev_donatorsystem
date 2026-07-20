// NUI bridge — fetch() out to Lua, window.message listener for incoming events.

export function getResourceName() {
  return (typeof window !== 'undefined' && window.GetParentResourceName)
    ? window.GetParentResourceName()
    : 'nexdev_donatorsystem';
}

export async function sendToLua(action, payload = {}) {
  if (typeof window === 'undefined') return null;
  // In-browser dev mode: short-circuit
  if (!window.GetParentResourceName && location.protocol === 'http:') {
    // eslint-disable-next-line no-console
    console.log('[NUI dev] →', action, payload);
    return null;
  }
  try {
    const res = await fetch(`https://${getResourceName()}/${action}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return null;
    const text = await res.text();
    try { return JSON.parse(text); } catch { return text || null; }
  } catch {
    return null;
  }
}

// Hand a URL to FiveM's built-in "open this website?" confirmation,
// which launches the player's real browser — CEF can't navigate to
// external sites itself. Falls back to window.open in browser dev.
export function openExternalUrl(url) {
  if (!url || typeof window === 'undefined') return;
  if (typeof window.invokeNative === 'function') {
    window.invokeNative('openUrl', url);
  } else {
    window.open(url, '_blank', 'noopener');
  }
}

export function onMessage(handler) {
  const listener = (event) => handler(event.data || {});
  window.addEventListener('message', listener);
  return () => window.removeEventListener('message', listener);
}
