// The owner dialog for a public Thor store: pure logic (web/src/shop-store.js), its agreement with the server's cleanPublicStore, and its words in every language.
import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { EMPTY, attachStore, detachStore, normalize, shopIdOf, validateStore } from '../web/src/shop-store.js';
import { cleanPublicStore } from '../src/shop.js';
import { UK } from '../src/i18n.js';
import { JA } from '../src/i18n-ja.js';

const OK = { slug: 'hearth-demo', storeId: 'st_1', priceChannelId: 'pc-1', country: 'DE', currency: 'EUR' };
const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');

describe('validateStore', () => {
  test('a good store passes; codes are upper-cased and fields trimmed', () => {
    expect(validateStore(OK)).toEqual({ store: OK, errors: {} });
    expect(validateStore({ ...OK, slug: ' hearth-demo ', country: 'de', currency: 'eur' }).store).toEqual(OK);
  });
  test('every empty field has its own message and no store', () => {
    const v = validateStore(EMPTY);
    expect(v.store).toBeNull();
    expect(Object.keys(v.errors).sort()).toEqual(['country', 'currency', 'priceChannelId', 'slug', 'storeId']);
  });
  test('agrees with the server on a table of good and bad values', () => {
    const cases = [OK, { ...OK, slug: 'Evil' }, { ...OK, slug: 'a/../b' }, { ...OK, slug: '-x' }, { ...OK, slug: 'a'.repeat(64) }, { ...OK, storeId: 'x y' }, { ...OK, storeId: 'a'.repeat(65) },
      { ...OK, priceChannelId: '../x' }, { ...OK, country: 'DEU' }, { ...OK, country: 'D1' }, { ...OK, currency: 'EURO' }, { ...OK, currency: '' }, { ...OK, slug: 'a@b' }];
    for (const c of cases) expect(!!validateStore(c).store, JSON.stringify(c)).toBe(!!cleanPublicStore(normalize(c)));
  });
  test('there is no token field, and a token-looking value is rejected as an id', () => {
    expect(Object.keys(EMPTY)).toEqual(['slug', 'storeId', 'priceChannelId', 'country', 'currency']);
    expect(validateStore({ ...OK, storeId: 'Bearer abc' }).errors.storeId).toBeTruthy();
  });
});

describe('shopIdOf', () => {
  test('reads the id from a shop link and nothing else', () => {
    expect(shopIdOf('https://chat.flisk.si/shop/0123456789abcdef')).toBe('0123456789abcdef');
    expect(shopIdOf('/shop/0123456789abcdef/cart')).toBe('0123456789abcdef');
    expect(shopIdOf('https://chat.flisk.si/s/0123456789abcdef')).toBe('');
    expect(shopIdOf('https://chat.flisk.si/shop/xyz')).toBe('');
    expect(shopIdOf('https://chat.flisk.si/shop/0123456789abcdef0')).toBe('');
    expect(shopIdOf('')).toBe('');
  });
});

describe('attachStore / detachStore', () => {
  const fake = (status, body) => { const calls = []; return { calls, f: async (u, init) => { calls.push({ u, body: JSON.parse(init.body) }); return new Response(JSON.stringify(body), { status }); } }; };
  test('attach posts the shop and store; detach posts detach: true and no store', async () => {
    const a = fake(200, { ok: true, source: 'thor' });
    expect(await attachStore('0123456789abcdef', OK, a.f)).toEqual({ ok: true, source: 'thor' });
    expect(a.calls[0].u).toBe('/api/shop-store');
    expect(a.calls[0].body).toEqual({ shop: '0123456789abcdef', store: OK });
    const d = fake(200, { ok: true, source: 'preview' });
    expect(await detachStore('0123456789abcdef', d.f)).toEqual({ ok: true, source: 'preview' });
    expect(d.calls[0].body).toEqual({ shop: '0123456789abcdef', detach: true });
  });
  test('a server error is shown as sent; a bad body and a dead network get plain messages', async () => {
    expect(await attachStore('x', OK, fake(404, { error: 'no such shop of yours' }).f)).toEqual({ error: 'no such shop of yours' });
    expect((await attachStore('x', OK, fake(500, 'nope').f)).error).toBe('The store could not be saved. Try again.');
    expect((await attachStore('x', OK, async () => { throw new Error('down'); })).error).toMatch(/Could not reach Chat/);
  });
});

describe('words', () => {
  test('every English string of the dialog, its validation and the server errors has Ukrainian and Japanese', () => {
    const strings = new Set();
    for (const f of [{}, { slug: 'A', storeId: '!', priceChannelId: '!', country: '1', currency: '1' }]) for (const e of Object.values(validateStore(f).errors)) strings.add(e);
    const jsx = read('../web/src/ShopStore.jsx');
    for (const m of jsx.matchAll(/\['\w+', '([^']+)', '[^']*'\]/g)) strings.add(m[1]);
    for (const m of jsx.matchAll(/(?:label|run\([^\n]*?, ?)="?'?([A-Z][^"'<{]+)/g)) strings.add(m[1].trim());
    for (const k of ['Connect a public Thor store', 'Connect store', 'Disconnect store', 'Close', 'Connect a store', 'Sign in with GitHub', 'Project slug', 'Store id', 'Price channel id',
      'The store could not be saved. Try again.', 'attaching a store needs GitHub sign-in', 'store limit for today', 'no such shop of yours', 'that shop could not be saved',
      'send the project slug, store id, price channel id, country (2 capitals) and currency (3 capitals)',
      'Show real products from a public Thor store. No token needed.',
      "Only public Thor stores (no token needed) work. Protected stores are not supported: they show the preview instead. Never paste a token here. Prices always come from Thor, and checkout is Thor's own page.",
      'Connected. Your shop now reads its products and prices from this store. Open the shop link to see it.', 'Disconnected. Your shop shows the preview again.',
      'Connecting a store needs GitHub sign-in, so only you can change your shop.']) strings.add(k);
    for (const s of strings) { expect(UK[s], 'uk: ' + s).toBeTruthy(); expect(JA[s], 'ja: ' + s).toBeTruthy(); }
    expect(strings.size).toBeGreaterThan(20);
  });
  test('the dialog says no token, protected stores unsupported, and GitHub sign-in', () => {
    const jsx = read('../web/src/ShopStore.jsx');
    expect(jsx).toContain('Protected stores are not supported');
    expect(jsx).toContain('Never paste a token here');
    expect(jsx).toContain('needs GitHub sign-in');
    expect(jsx).not.toMatch(/type="password"/);
  });
});
