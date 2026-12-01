// Finding a Thor store from the owner's Thor sign-in: no typed ids.
import { describe, expect, test } from 'bun:test';
import { discoverThorStore } from '../src/thor-discover.js';
import { saveConnectorGrant } from '../src/connector-grants.js';
import { savePendingShop, takePendingShop } from '../web/src/shop-store.js';

function env() {
  const rows = new Map();
  const DB = { prepare: (sql) => ({ bind: (...a) => ({
    run: async () => { if (sql.startsWith('INSERT')) rows.set(`${a[0]}|${a[1]}`, { grant_enc: a[2] }); return {}; },
    first: async () => rows.get(`${a[0]}|${a[1]}`) || null,
  }) }) };
  return { KEY_SECRET: 'k3', DB };
}
const sc = (structuredContent) => ({ status: 200, results: [{ result: { structuredContent } }] });
// login's /thor/read and Thor's public storefront, faked.
function fake({ projects = [{ projectId: 'store-abc', name: 'CandleGlow' }], storefrontOk = (country) => country === 'NL' } = {}) {
  const seen = [];
  const f = async (u, init) => {
    const url = String(u);
    if (url.endsWith('/thor/read')) {
      const call = JSON.parse(init.body).calls[0];
      seen.push(call.name);
      if (call.name === 'list_projects') return Response.json(sc({ projects }));
      return Response.json(sc({ data: {
        stores: { edges: [{ node: { id: 'store_1', name: 'S', priceChannels: { edges: [{ node: { id: 'ch_1', status: 'ACTIVE', flags: ['PRICE'] } }] } } }] },
        productVariants: { edges: [{ node: { prices: { edges: [{ node: { channel: { id: 'ch_1' }, value: { currencyCode: 'EUR' } } }] } } }] },
      } }));
    }
    const vars = JSON.parse(init.body).variables;
    return storefrontOk(vars.priceCountry) ? Response.json({ data: { products: { edges: [] } } }) : Response.json({ errors: [{ message: 'no market' }] });
  };
  return { f, seen };
}

describe('discoverThorStore', () => {
  test('finds project, store, channel, currency and a country with prices', async () => {
    const e = env();
    await saveConnectorGrant(e, 'octo', 'thor', 't1.g.x');
    const { f } = fake({ storefrontOk: (c) => c === 'DE' });
    expect(await discoverThorStore(e, 'octo', f)).toEqual({ store: { slug: 'store-abc', storeId: 'store_1', priceChannelId: 'ch_1', country: 'DE', currency: 'EUR', name: 'CandleGlow' } });
  });
  test('no Thor grant asks to connect', async () => {
    expect(await discoverThorStore(env(), 'octo', async () => { throw new Error('no call'); })).toEqual({ connect: true });
  });
  test('no project or no priced store is an error, not a guess', async () => {
    const e = env();
    await saveConnectorGrant(e, 'octo', 'thor', 't1.g.x');
    expect((await discoverThorStore(e, 'octo', fake({ projects: [] }).f)).error).toMatch(/no project/);
    expect((await discoverThorStore(e, 'octo', fake({ storefrontOk: () => false }).f)).error).toMatch(/No Thor store/);
  });
});

describe('pending shop across the trip to Thor', () => {
  const mem = () => { const m = new Map(); return { setItem: (k, v) => m.set(k, v), getItem: (k) => m.get(k) ?? null, removeItem: (k) => m.delete(k) }; };
  test('is taken once, and expires after an hour', () => {
    const s = mem();
    savePendingShop({ name: 'Thor’s Forge' }, s);
    expect(takePendingShop(s)).toEqual({ name: 'Thor’s Forge' });
    expect(takePendingShop(s)).toBeNull();
    savePendingShop({ name: 'x' }, s);
    expect(takePendingShop(s, Date.now() + 3600001)).toBeNull();
  });
});
