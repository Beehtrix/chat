// Pure helpers for the "Connect a public Thor store" dialog. They mirror cleanPublicStore in src/shop.js (the server checks again),
// and are kept free of React so they can be tested directly. No token is ever asked for, kept or sent.
const SLUG = /^[a-z0-9][a-z0-9-]{0,62}$/;
const ID = /^[A-Za-z0-9_-]{1,64}$/;
export const FIELDS = ['slug', 'storeId', 'priceChannelId', 'country', 'currency'];
export const EMPTY = { slug: '', storeId: '', priceChannelId: '', country: '', currency: '' };

// The id of a shop from its link (https://host/shop/<16 hex>, any path after it), or '' when the link is not a shop.
export function shopIdOf(url, base = 'https://chat.flisk.si') {
  try {
    const m = /^\/shop\/([a-f0-9]{16})(?:\/|$)/.exec(new URL(String(url), base).pathname);
    return m ? m[1] : '';
  } catch { return ''; }
}

// Trim every field; the two codes are upper-cased because the server wants capitals (DE, EUR).
export function normalize(f = {}) {
  const t = (k) => String(f[k] ?? '').trim();
  return { slug: t('slug'), storeId: t('storeId'), priceChannelId: t('priceChannelId'), country: t('country').toUpperCase(), currency: t('currency').toUpperCase() };
}

// -> { store, errors }. `errors` maps a field to an English message (translated on the page); `store` is null unless there are none.
export function validateStore(f = {}) {
  const s = normalize(f);
  const errors = {};
  if (!s.slug) errors.slug = 'Enter the project slug.';
  else if (!SLUG.test(s.slug)) errors.slug = 'The slug is lowercase letters, digits and dashes only, and starts with a letter or digit.';
  if (!s.storeId) errors.storeId = 'Enter the store id.';
  else if (!ID.test(s.storeId)) errors.storeId = 'The store id is letters, digits, dashes and underscores only (up to 64).';
  if (!s.priceChannelId) errors.priceChannelId = 'Enter the price channel id.';
  else if (!ID.test(s.priceChannelId)) errors.priceChannelId = 'The price channel id is letters, digits, dashes and underscores only (up to 64).';
  if (!/^[A-Z]{2}$/.test(s.country)) errors.country = 'The country is 2 letters, for example DE.';
  if (!/^[A-Z]{3}$/.test(s.currency)) errors.currency = 'The currency is 3 letters, for example EUR.';
  return { store: Object.keys(errors).length ? null : s, errors };
}

// POST /api/shop-store. Resolves { ok, source } or { error } (an English or server message). Never throws.
export async function sendStore(body, fetchImpl = fetch) {
  try {
    const res = await fetchImpl('/api/shop-store', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    const j = await res.json().catch(() => ({}));
    if (res.ok && j.ok) return { ok: true, source: j.source };
    return { error: j.error || 'The store could not be saved. Try again.' };
  } catch { return { error: 'Could not reach Chat. Check your connection and try again.' }; }
}
export const attachStore = (shop, store, fetchImpl) => sendStore({ shop, store }, fetchImpl);
export const detachStore = (shop, fetchImpl) => sendStore({ shop, detach: true }, fetchImpl);
