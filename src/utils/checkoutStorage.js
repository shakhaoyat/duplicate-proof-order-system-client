const CHECKOUT_STORAGE_KEY = 'maison_obsidian_pending_checkout_v1';

/**
 * Generates a fresh UUIDv4 checkout ID using the browser's Web Crypto API.
 */
export function generateCheckoutId() {
  if (typeof window !== 'undefined' && window.crypto?.randomUUID) {
    return window.crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * Reads persisted checkout state from sessionStorage so page refreshes
 * and login redirects preserve the active checkoutId and cart items.
 */
export function loadCheckoutSession() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(CHECKOUT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveCheckoutSession(session) {
  if (typeof window === 'undefined') return;
  try {
    if (!session) {
      window.sessionStorage.removeItem(CHECKOUT_STORAGE_KEY);
      return;
    }
    window.sessionStorage.setItem(CHECKOUT_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearCheckoutSession() {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(CHECKOUT_STORAGE_KEY);
  } catch {
    // Ignore
  }
}
