# Shops

A shop is not a one-page site. It has a home page, collection pages, product pages and a cart, and it ends at Thor's own hosted
checkout. The model sends words only; chat draws every page on the Worker. Prices always come from Thor, never from us.

Say "make me an online shop for candles" and the model sends one `shop` action. A "site" (`src/sites.js`) stays the one-page
website that only shows things.

## The spec

Stored as JSON by `cleanShop` (`src/shop.js`). Everything else the model sends (price, stock, sku, currency, checkoutUrl, image, any url) is dropped.

```json
{
  "name": "Hearth",
  "tagline": "Warm things",
  "look": "cinematic",
  "accent": "midnight",
  "collections": [{ "name": "Candles", "slug": "candles", "blurb": "Slow light" }],
  "source": "preview",
  "store": { "slug": "...", "storeId": "...", "channelId": "...", "market": "...", "currency": "..." }
}
```

- `look` is `cinematic` or `editorial` and `accent` one of the four in `src/sites.js`; an unknown value falls back.
- At most 12 collections. Emails and phone numbers are removed from every word.
- `store` is optional and holds opaque ids only (`[A-Za-z0-9_-]{1,64}`), from the connect flow, never typed into chat. With a `slug` and a `storeId` the model may ask for `source: "thor"`; without them the source is `preview`.
- The spec is capped at 32 KB.

## Routes

| Route | Page |
| --- | --- |
| `GET /shop/<id>` | Home: name, collections, products |
| `GET /shop/<id>/collections/<slug>` | One collection, with `?after=<cursor>` for the next page |
| `GET /shop/<id>/products/<handle>` | One product; the handle is Thor's product id |
| `GET /shop/<id>/cart` | The cart, drawn in the browser from Thor's last answer |
| `POST /shop/<id>/api/cart-create`, `cart-add-line` | The cart's only calls to Thor, through the Worker. Anything else is 400; in preview 409 |

`<id>` is 16 hex characters. The spec is one row of the existing `sites` table with the id `shop-<id>`, so there is no new table. A `/s/`
page can never be a shop and a `/shop/` page can never be a site. Sites cleanup skips `shop-` rows; shops are counted and dropped on their own.

## Preview and Thor

- `preview` (the default): the spec's words and collection names with placeholder tiles (outline art, no photo) and **no price**. A banner says "Preview: not connected to a Thor store. Prices and checkout appear once your store is connected." The cart and the Checkout button are off. We invent no fixture prices.
- `thor`: `thorSource` (`src/shop-source.js`) reads Thor live on every request through login.flisk.si's `/commerce/` proxy (`capabilities/commerce.json`). It is fully coded and tested against an injected fetch, but it only switches on when something hands the Worker a store grant (`commerceConn`). Nothing does yet, so every shop is a preview.

`thorSource` allows five operations only (`ProductGrid`, `ProductDetail`, `ProductPrice`, `CartCreate`, `CartAddLine`) with validated
variables. It quotes search text, times out after 12 seconds, refuses redirects, caps an answer at 512 KB, drops `extensions`, reduces an
error to one short message and never puts the grant in anything it returns. Credentials arrive only as the injected `conn`; nothing is read from the environment.

Collections are the shop's own named collections matched by name to Thor's categories, because the Storefront schema exposes categories only.

## Checkout

Checkout is a plain link to the `checkoutUrl` Thor returned with the cart, shown only when it is `https` (`http` only for a local dev
grant). There is no pay or order action, no payment form and no order record in chat. We never add up a total or work out tax: the cart
page shows the text of Thor's own numbers. The cart id and Thor's last answer sit in the visitor's `localStorage`, keyed by shop and
market; a market change drops them.

## Security

A `/shop/` page has one script, the cart, allowed by a per-response nonce. Its CSP (`shopCsp`): `script-src 'nonce-…'`, `connect-src 'self'`,
`img-src https: data:`, `form-action 'none'`, `frame-ancestors 'none'`. Only `/shop/` gets it; `/s/` pages stay sandboxed with no way to
call out, and `test/sites.test.js` and its no-script rule are untouched. Every word goes through `esc`/`clip`, links through `safeUrl`, pictures only from https. A `/shop/`
response with no CSP of its own gets `default-src 'none'; frame-ancestors 'none'` and no microphone (`src/security-headers.js`).

## The token gap

Nobody is asked for a token, in chat or anywhere. The Thor Storefront token has no home today:

- flisk-sh/login accepts only `connect=github-read` and `src/grant.js` there is GitHub-specific. There is no `connect=commerce-storefront` and no `/commerce/` allow-list proxy.
- Fleet's vault holds sandbox-provider ids only.
- How a merchant hands the token over (a login-hosted form, or a Thor OAuth flow if there is one) is undecided.
- It is unconfirmed whether a Thor Storefront token is public by design or secret. That decides whether login must hold it.

Until then the shop stays in preview. `capabilities/commerce.json`, flisk-sh/connectors `connectors/commerce.json` and login's future
allow list must change together; the sync script and tests pin only the first two, and the chat copy is a manual copy for now.

## Not built

- Login's `commerce-storefront` connect and `/commerce/` proxy.
- Thor cart read and line remove or update (thor-bff has none): the cart page shows only what `CartCreate` and `CartAddLine` answered.
- Admin collections (they need the Admin key, which has no vault home).
- A lasting shop on a custom domain, customer sign-in, a market switcher.
- The new GraphQL documents were checked against the reference storefront's `api.ts`, not Thor's public schema, and no live store was contacted. How thor-bff quotes search text is an assumption (`quoteSearch`).

## Open decisions

- **Retention.** A shop is kept 7 days, like a site, and the newest two per login. That is a poor fit for a shop that should last.
- **Storage.** Reusing the `sites` row (`html` holds JSON) is a stopgap. A column or table change on the shared D1 would need agreeing first; the row has no HTML-only constraint or size check in `schema.sql`.
- **Categories vs collections.** See above.
- **Numbers are proposals, not agreed:** `SHOPS_PER_LOGIN` = 2, `SHOP_QUOTA` = 600 store calls per visitor address per day (`src/limits.js`), at most 24 products shown per page (`MAX_PAGE_ITEMS`; Thor decides the page, because the reference grid operation takes no page-size variable), a 32 KB spec.
- **Public or secret token.** Decides where the grant lives.
- **Is a preview enough** for the owner to see a real shop? A product decision.
- **Name.** The connector is `commerce`, with Thor behind it; renaming it would touch both repos.
