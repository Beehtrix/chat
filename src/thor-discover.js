// Finds a connected person's Thor store without asking them for ids: project, store, price channel and currency come from Thor's
// Admin API (read-only, through login with their Thor grant); the country is the first one whose public storefront shows prices.
import { thorStores } from './connect-thor.js';
import { publicThorSource } from './shop-source.js';

// Countries tried per currency, most likely first. A currency not listed falls back to trying nothing and asks for ids.
const COUNTRIES = {
  EUR: ['NL', 'DE', 'FR', 'BE', 'ES', 'IT', 'IE', 'AT', 'FI', 'PT', 'SI', 'SK', 'EE', 'LV', 'LT', 'LU', 'GR', 'CY', 'MT', 'HR'],
  USD: ['US'], GBP: ['GB'], DKK: ['DK'], SEK: ['SE'], NOK: ['NO'], CHF: ['CH'], PLN: ['PL'], CZK: ['CZ'], CAD: ['CA'], AUD: ['AU'],
  UAH: ['UA'], HUF: ['HU'], RON: ['RO'], BGN: ['BG'], JPY: ['JP'], NZD: ['NZ'],
};

const STORE_QUERY = `query FliskStore {
  stores(first: 10) { edges { node { id name priceChannels(first: 20) { edges { node { id status flags } } } } } }
  productVariants(first: 5) { edges { node { prices(first: 10) { edges { node { channel { id } value { currencyCode } } } } } } }
}`;

const resultOf = (r) => r?.body?.results?.[0]?.result?.structuredContent ?? null;

// { store: {slug, storeId, priceChannelId, country, currency, name} } | { connect: true } (no grant, or Thor wants a new one) | { error }
export async function discoverThorStore(env, login, fetchImpl = fetch) {
  const call = (name, args) => thorStores(env, login, fetchImpl, [{ name, arguments: args }]);
  const listed = await call('list_projects', {});
  if (listed.status === 404 || listed.status === 401) return { connect: true };
  const projects = resultOf(listed)?.projects;
  if (!Array.isArray(projects) || !projects.length) return { error: 'Thor shows no project for this account.' };
  for (const p of projects.slice(0, 5)) {
    const slug = String(p?.projectId || '');
    if (!/^[a-z0-9][a-z0-9-]{0,62}$/.test(slug)) continue;
    const q = resultOf(await call('query_graphql', { projectId: slug, document: STORE_QUERY }));
    const store = q?.data?.stores?.edges?.[0]?.node;
    const channels = (store?.priceChannels?.edges || []).map((e) => e.node);
    const channel = channels.find((c) => c.status === 'ACTIVE' && (c.flags || []).includes('PRICE')) || channels[0];
    if (!store?.id || !channel?.id) continue;
    const prices = (q.data.productVariants?.edges || []).flatMap((e) => e.node?.prices?.edges || []).map((e) => e.node);
    const currency = prices.find((x) => x?.channel?.id === channel.id)?.value?.currencyCode || prices[0]?.value?.currencyCode;
    if (!/^[A-Z]{3}$/.test(currency || '')) continue;
    const country = await firstCountryWithPrices({ slug, storeId: store.id, priceChannelId: channel.id, currency }, fetchImpl);
    if (!country) continue;
    return { store: { slug, storeId: store.id, priceChannelId: channel.id, country, currency, name: String(p.name || store.name || '').slice(0, 80) } };
  }
  return { error: 'No Thor store with prices was found. Add a product with a price in Thor, then try again.' };
}

async function firstCountryWithPrices(base, fetchImpl) {
  for (const country of COUNTRIES[base.currency] || []) {
    const src = publicThorSource({ fetchImpl, store: { ...base, country } });
    const r = await src.call('ProductGrid', {}).catch(() => null);
    if (r?.data) return country;
  }
  return '';
}
