# Account form migration

Only `/en/account` and `/bn/account` opt into the React account form. The
surrounding v10 markup and the authenticated order view remain under the existing
controller. `/orders` retains the original form implementation for this stage.

The local Button and Input components adapt shadcn/ui's MIT-licensed new-york
components. Their source and license are in `src/components/ui/`. Only the
dependencies needed for those components were added; Next.js and React remain
pinned to their previous versions. The migration uses Tailwind CSS 4.3.5.

`src/styles/account-tailwind.css` imports Tailwind's theme and utilities without
Preflight, uses the `gf:` prefix, and scans only the account/component sources.
The generated `public/v10/account.css` is loaded only by the account route.
Existing shared tokens remain the source of the raspberry/midnight colors.

`npm run dev` and `npm run build` generate the CSS before starting. While editing
utility classes, run `npm run watch:account-css` in another terminal, or use
`npm run build:account-css` for a one-time update. The generated stylesheet is
3,463 bytes for this initial component set.

The React form calls the existing controller's authentication callback. Field
names, required/minimum/maximum constraints, request payloads, authentication
cookies, registration/login endpoints and authenticated order rendering are
unchanged. React owns the account form's errors and pending state; the legacy
validation decorator skips this island. The controller unmounts the React root
before replacing it with the authenticated view.

Verification on 2026-12-22:

- Production build, TypeScript and lint passed without warnings.
- Desktop dark sign-in screenshot matched the original form exactly across the
  captured 1265 × 900 pixels at a 1280px browser viewport.
- Desktop geometry/style measurements matched the pre-migration baseline.
- Bangla dark registration at 320px and English light sign-in at 320px matched
  the original form's measured bounds, fonts, padding and colors, without overflow.
- Required errors, field correction, Tab focus, mode switching, loading state,
  failed sign-in feedback and button recovery were checked in BrowserOS.
- No real customer registration or successful sign-in was exercised in this pass.
- The three original v10 stylesheets remain byte-identical to the supplied ZIP.

The wider control migration has not started. For rollback, remove the account
route's `accountForm` opt-in; it will use the retained legacy form. Dependency and
source snapshots from before this step are under `.agent/runtime/account-migration-before/`
at the project root. No backend or database rollback is needed.
