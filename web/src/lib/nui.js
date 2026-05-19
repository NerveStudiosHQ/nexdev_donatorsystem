// nex_donatorsystem :: src/lib/nui.js — NEX Development | wreckzy
// NUI bridge — fetch() out to Lua, window.message listener for incoming events.

export function getResourceName() {
  return (typeof window !== 'undefined' && window.GetParentResourceName)
    ? window.GetParentResourceName()
    : 'nex_donatorsystem';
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

export function onMessage(handler) {
  const listener = (event) => handler(event.data || {});
  window.addEventListener('message', listener);
  return () => window.removeEventListener('message', listener);
}
