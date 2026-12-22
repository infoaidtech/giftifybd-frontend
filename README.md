# GiftifyBD storefront

Next.js 16.5.3 / React 19.3.1 frontend for the Medusa 2.25.0 backend. English and Bangla routes are `/en` and `/bn`.
The supplied GiftifyBD v10 archive is the exact visual specification. Its page markup, SVGs, CSS, images, fonts and responsive breakpoints are preserved. Do not replace it with an original design.

## Local setup

Use Node.js 20.9 or newer. Run a separately configured Medusa 2.25.0 backend.

```sh
npm ci
cp .env.example .env.local
# Set MEDUSA_BACKEND_URL and MEDUSA_PUBLISHABLE_KEY in .env.local.
npm run dev
```

The storefront runs on port 3000; the default backend URL is localhost:9000.
Keep admin, database, storage and payment credentials out of this repository.
The backend must allow the storefront origin and contain the GiftifyBD catalog.

```sh
npm run lint
npm run build
npm start
```

The production build requires the configured Medusa API to be reachable.
Keep STORE_LIVE=no and GIFTIFY_PAYMENTS_ENABLED=false for this preview.
The runtime generator is included in scripts/ so this repository builds independently.

## Rendering and data

Home, products and policies are pre-rendered; catalog data revalidates every
60 seconds. Filtered shop pages render on the server. Cart and account pages
have static shells with private, uncached REST data. Customer tokens and cart
IDs use HttpOnly same-site cookies. Only non-sensitive preferences (theme, delivery-area selection, saved product
keys/colours and save-for-later choices) use local storage. Cart data and gift
notes are read from Medusa, and contact details are not saved locally.

Medusa owns prices, carts, discounts, shipping, stock and orders. The storefront
never accesses PostgreSQL or aidly-pay directly. Development pages are noindex.
Product structured data omits offers for sample products and never invents
ratings. Sample image URLs currently point to this local storefront; replace
those with verified uploaded media URLs when preparing a deployment.

## Payments and launch limits

Medusa registers `pp_aidly_bkash`, `pp_aidly_nagad` and
`pp_aidly_sslcommerz`. The adapter calls aidly-pay's documented pay/verify API
and checks the saved transaction reference, amount and currency. Generic
callbacks and browser redirects cannot mark an order paid. Automatic refunds,
cancellation and webhook completion are unsupported for this integration.

Payments are disabled. A dedicated integration URL/token, provider sandbox
credentials, tested gateway-specific verification and callback routing are
still required. Backend settings are `AIDLY_PAY_URL`, `AIDLY_PAY_TOKEN` and
`AIDLY_PAY_SANDBOX_ENABLED`; frontend `GIFTIFY_PAYMENTS_ENABLED` controls the
checkout entry point. The backend explicitly disables this adapter in production.
Do not turn on real charging: aidly-pay's durable settlement/reconciliation and
restart-safe idempotency remain unresolved. Failed or ambiguous initiation must
be reconciled before creating another payment session.

Development data includes eight gifts, two colour variants each, BDT prices,
sample stock and an 80 BDT Dhaka delivery option. Zero sample tax is not a
business tax decision. Final catalog, policies, delivery coverage, payments,
HTTPS hosting and operational services require separate launch work. Existing
Medusa starter data is preserved.

BrowserOS comparison on 2026-12-21 found zero differing pixels in the top
670 pixels of the reference and Next.js homepages at desktop and mobile sizes,
including Bangla dark mode. This is a scoped comparison, not a claim that every
page and state has a complete screenshot baseline. Shop/product overflow and
image checks passed at 320px and 768px; the original cart/checkout controls were
exercised against Medusa. No public deployment or paid service was enabled.

## Preserving the supplied design

`src/design/v10/templates.json` contains the archive's body markup. The server
component in `src/components/design-page.tsx` renders it with escaped public
Medusa catalog values, localized routes and server-filtered shop results.
The three original stylesheets are byte-for-byte copies in `public/v10/`.
`src/design/v10/store.js` retains the original visual interactions; `bridge.js`
and `checkout.js` replace the demo commerce with private same-origin REST calls.
The archive's worker, demo order simulator and demo pricing engine are not used.
`npm run dev` and `npm run build` rebuild `public/v10/runtime.js` from those
reviewed sources. Do not edit the generated runtime directly.

Checkout preserves the drawer design but adds the email/postcode needed by the
backend and exposes bKash, Nagad and SSLCommerz. Totals come from Medusa; payment
and authenticated-account requirements remain enforced on the server.
