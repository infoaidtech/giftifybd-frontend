# GiftifyBD staging verification — 22 December 2026

Store: https://stage.giftifybd.com/en
Dashboard: https://stage.giftifybd.com/dashboard
Bangla store: https://stage.giftifybd.com/bn

## Latest retest — 23 December 2026

The catalog startup, checkout subtotal, cashflow-event mapping and inventory-location fixes are deployed and rechecked on staging. All eight products and 16 variants match database/API values; home displays four featured cards and shop displays eight with stock. Checkout correctly shows 980 + 80 = 1060 BDT at desktop, tablet and mobile sizes. See [the detailed retest](QA-E2E-FIXES-2026-12-23.md) for the PASS/SKIPPED table, exact coverage and limits.

Payments remain disabled. The user explicitly skipped payment integration and paid-order testing. No successful charge, order confirmation, revenue posting or stock deduction is claimed. Test customer/cart cleanup is complete; prices, inventory, reservations and financial aggregates match the pre-test snapshot. The earlier verified checks below are historical evidence, not a claim that every mutation was repeated in this retest.

## Verified

| Area | Result and evidence |
| --- | --- |
| Authenticated dashboard | Real staging login and HTML return 200; supplied v15 dashboard loads. Launcher-directory production regression passes for EN and BN. |
| Dashboard screens | Overview, Orders, Products, Categories, Inventory, Customers, Promotions, Analytics and Settings load through BrowserOS without retry screens. |
| Browser product flow | Created and published a temporary product through the dashboard with title, description, price 123 BDT, stock 3, SEO and an uploaded image. Public route rendered the new record and its SEO title; image decoded from the B2 proxy. |
| Database edits | API tests persist title, SEO, price, stock and multiple variant options; stale revisions are rejected. |
| Categories | Create, bilingual rename, cyclic-parent rejection and deletion passed against staging. |
| Images | Real dashboard upload, byte-identical download and invalid-signature rejection pass. Product, variant and cart images use the restricted public-images proxy. Bucket privacy was retained. |
| Cart | Browser quantity change produced 123 × 2 = 246 BDT. Cart image decoded from B2. API add, quantity, removal and authoritative totals pass. |
| Checkout | Real browser reached review at 1890 + 80 = 1970 BDT and received the intended disabled-payment error. Shipping, consent, account access and disabled completion checked through APIs. |
| Customer association | Updated hosted regression confirms an existing guest cart transfers to the signed-in customer. Registration, login, orders access and logout pass. |
| Responsive | Desktop 1440×900, tablet 1024×768 and mobile 390×844 checked for public product, cart, checkout review and dashboard products. No horizontal overflow in those checked states. |
| Keyboard | Cart retained focus during Tab/Shift+Tab checks. Product zoom keyboard/Escape behavior was checked in the earlier checkout accessibility batch. |
| Runtime | No failed resource entries or broken product images on the temporary product page. Interaction monitoring recorded zero errors/rejections during the checked cart interactions. Startup-wide console capture was unavailable in BrowserOS. |
| Staging protection | robots.txt Disallow: / and X-Robots-Tag noindex/nofollow/noarchive verified. Payments remain disabled. |
| Builds | Next production build, TypeScript and lint pass. Standalone repository installation, build and lint also passed before the final location-only adapter adjustment. |

## Fixes made during verification

- Embedded dashboard templates at build time to remove the cPanel working-directory dependency that caused authenticated HTML to return 500.
- Corrected Medusa option updates and variant metadata, preserved variant ordering and connected all supplied gallery images.
- Connected cart thumbnails to B2, replaced static delivery estimates with current cart charges, and associated carts earlier during sign-in/delivery.
- Removed the active reference catalog and sample dashboard route/order simulation. Dashboard exposes only Giftify products, categories and stock locations.
- Preserved the supplied v15 styles and layout structure with existing shared control/accessibility styles.

## Boundaries

This verifies the implemented staging shopping path through payment denial. It does not establish live gateway acceptance, shipment operations, refunds or captures. Shipment mutations and video uploads are unavailable; the private media endpoint remains raster-only. No paid order was placed. This is not a full WCAG certification, cross-browser/device lab test, performance benchmark or whole-site pixel-difference certification.

Temporary API products, categories, images and test customers were removed. The browser verification cart was emptied; the temporary browser-created product and its B2 image were removed. The final catalog again contains 8 Giftify products and 6 categories.

Builds were performed locally and uploaded through cPanel. GitHub Actions remains disabled; automatic CD is not configured. Staging currently shares the development database/storage, so it is not a production launch handover.
