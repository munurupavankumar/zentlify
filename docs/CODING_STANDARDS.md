# Zentlify Coding Standards

Zentlify is a Next.js (App Router) Amazon affiliate site. Its two commercial success
metrics are **organic search traffic** and **affiliate click-through**, so SEO and
frontend correctness are not "nice to have" — they are the product. This document is
the source of truth for how code should be written here. `CLAUDE.md` is a short
pointer to this file for AI assistants; humans should read this one.

Every rule below is written against something already found in this codebase, so
treat the "Violation found" notes as a live punch list, not hypotheticals.

---

## 1. SEO rules (non-negotiable for public pages)

Public, indexable routes are: `/`, `/about`, `/contact`, `/products`,
`/products/[id]`, `/disclosure`. Everything under `/admin`, `/login`, `/api` must
stay out of the index (already enforced in `robots.js` — keep it that way).

1. **Every public route must export `metadata` or `generateMetadata`**, with a
   unique `title` and `description`. A page cannot do this if it is a
   `"use client"` component — server-render the page shell and push interactivity
   into a child client component instead.
   - *Violation found*: `src/app/about/page.js` and `src/app/contact/page.js` are
     `"use client"` at the top of the file, so they have no `metadata` export and
     silently inherit the generic root title from `src/app/layout.js`.
2. **Every `metadata`/`generateMetadata` export must set `alternates.canonical`.**
   Product listing pages that accept query params (`/products?category=&q=`) must
   canonicalize to the clean `/products` (or `/products?category=X`) URL so search
   engines don't index infinite filter-combination duplicates.
   - *Violation found*: no `alternates.canonical` exists anywhere in the codebase.
3. **Structured data (JSON-LD) is required on product pages** and should be
   extended, not removed, as the schema evolves (price, availability, review
   aggregate if you ever add reviews).
   - Good pattern already in place: `src/app/products/[id]/page.js` (`generateMetadata`
     + `Product` JSON-LD). Copy this pattern for any new content type (e.g. a future
     `/categories/[slug]` page).
4. **Use `next/image` for every content image**, never a bare `<img>` or MUI
   `<Box component="img">`. `next/image` is how this app gets automatic lazy
   loading, responsive `srcset`, and CLS protection — all direct Core Web Vitals /
   SEO ranking signals.
   - *Violation found*: `src/components/CategoryImg.js`, `src/components/Trending.js`,
     `src/components/ProductCard.jsx`, `src/components/ProductGallery.jsx` all render
     real content photos through plain `<img>` or `<Box component="img">`.
   - Exception: admin-only screens (`/admin/**`) are not indexed and not part of
     Core Web Vitals scoring for the public site — optimizing images there is a
     "nice to have," not a rule.
5. **Every `<img>`/`next/image` must have a real, descriptive `alt`.** No copy-pasted
   `alt="Image 1"` placeholders.
   - *Violation found*: `src/components/CategoryImg.js` renders the same image 10+
     times with `alt="Image 1"`, `alt="Image 2"`, etc.
6. **No fake or placeholder content on indexable pages.** A "Trending" section
   showing hardcoded categories unrelated to real data actively hurts relevance
   signals and user trust once crawled/screenshotted.
   - *Violation found*: `src/components/Trending.js` hardcodes fake categories
     (`Board`, `Cars`, `Dogs`, `Home`) instead of using the real category data
     already available via `src/lib/categories.js`.
7. **Sitemap/robots stay in sync with real routes** and should read through the
   cached `src/lib/*` data layer, not query Firestore directly, so sitemap
   generation doesn't do a full uncached collection scan on every crawl.
   - *Violation found*: `src/app/sitemap.js` imports the client Firebase SDK
     directly instead of `getAllProducts()` from `src/lib/products.js`.
8. **Never display a manual/cached Amazon price.** Amazon's Operating Agreement
   prohibits displaying prices you don't refresh live. Keep the "check current
   price on Amazon" pattern (`src/lib/badges.js`) — do not add a `price` field to
   product cards without an explicit decision to solve live-price fetching first.

## 2. Amazon affiliate link rules

1. Every outbound product link must:
   - open in a new tab: `target="_blank"`
   - carry `rel="sponsored nofollow noopener noreferrer"` (all four tokens — not
     just `noopener noreferrer`)
   - Reference implementation: `src/components/AffiliateButton.jsx`. Reuse this
     component; do not hand-roll a new `<a>` for a product CTA elsewhere.
2. **Validate affiliate URLs server-side on write**, not just trust admin input.
   When a product is created/edited via `POST/PUT /api/products`, reject or flag
   links that are not an `amazon.<tld>` host. This is currently not enforced.
   - *Violation found*: `product.link` is stored verbatim from the admin form
     (`src/app/admin/AddProduct/page.js`) with no host/format check.
3. Every page with affiliate links must render `<AffiliateDisclosure />` (already
   done on product list/detail/footer/`/disclosure` — keep this true for any new
   page type that lists products, e.g. a future category or search-results page).
4. Click tracking (`src/lib/trackClick.js` → `sendBeacon`) must stay
   fire-and-forget and must never block or delay navigation to the Amazon URL.

## 3. Data layer rules

1. **All server-side Firestore reads go through `src/lib/*.js`**, which wraps
   `unstable_cache` with a tag (`products`, `banners`, `categories`). Never call
   the client Firebase SDK from a Server Component or a route handler — use
   `getAdminDb()` (writes) or the cached `lib` getters (reads).
2. **All writes go through API routes using `getAdminDb()`**, followed by
   `revalidateTag(...)` for the affected tag. Client code never writes to
   Firestore directly — Firestore rules already deny this
   (`firestore.rules`), so any client-side write attempt is dead code by
   construction.
3. **Every admin-mutating API route must call `requireAdmin`/`getAdminSession`
   first**, before touching `getAdminDb()`. This is already consistent — keep it
   that way for every new route.
4. **Don't duplicate "fetch with client-SDK fallback" logic in presentational
   components.** If a component can receive data as a prop from a Server
   Component parent, it should *only* accept props — delete the fallback
   `useEffect` + Firestore-query branch entirely rather than keeping unreachable
   dead code in sync with three other copies of itself.
   - *Violation found*: `src/components/Bestseller.js`, `src/components/ImageSlider.js`,
     and `src/components/Carousel.js` each re-implement a near-identical
     props-or-fetch pattern. Extract one shared hook (e.g. `useProductsWithFallback`)
     in `src/lib/` if the fallback is genuinely needed, or remove it if it isn't.
5. **One category source of truth.** Use `useCategories()` /
   `src/lib/categoryConstants.js` everywhere a category list is needed. Do not
   hardcode a parallel category array in a component.
   - *Violation found*: `src/app/admin/ManageProducts/page.js` hardcodes
     `["Dogs","Cats","Home","Tech","Cars"]` as a filter list in the same file that
     also imports the real `useCategories()` data for its edit dialog.
6. Import shared constants instead of re-declaring them.
   - *Violation found*: `BRAND` from `src/theme.js` is re-declared locally in
     `src/app/admin/page.js` and `src/app/admin/Dashboard.jsx` instead of imported.

## 4. Styling rules

The project has accumulated four parallel styling systems (MUI `sx`, Tailwind,
styled-components, and hand-written CSS files/inline `style`). Going forward:

1. **MUI (`sx` prop) + `src/theme.js` `BRAND` tokens is the one system for all new
   UI.** Do not introduce Tailwind utility classes or new styled-components
   widgets. Tailwind is currently installed but has zero usages in JSX — either
   commit to removing it (see §6) or never use it; don't let a fifth system creep
   in by using it "just this once."
2. Reference colors/spacing via `BRAND`/theme tokens, never hardcode a hex value
   that duplicates one already in `src/theme.js`.
3. Legacy exceptions that are allowed to remain until touched, but must not be
   copied into new code: `src/components/Loader.js` and
   `src/app/products/components/Radio.jsx` (styled-components). If you touch
   either file for unrelated work, consider migrating it to MUI `sx` in the same
   PR only if the change is small; otherwise leave it.
4. **Delete dead stylesheets, don't leave them.** Any `.css` file not imported by
   anything is a maintenance trap for the next person who edits it, assumes it's
   live, and wonders why nothing changes.
   - *Violation found*: `src/app/about/about.css`, `src/app/admin/admin.css`,
     `src/app/admin/AddProduct/addProduct.css` are never imported.

## 5. Code quality / general engineering rules

1. **No routes with no purpose.** A folder under `src/app/**` should be a real,
   intentionally-navigable route. Don't leave a `page.js` reachable at a URL that
   is only meant to be imported as a component.
   - *Violation found*: `src/app/admin/AddProduct/page.js` and
     `src/app/admin/ManageProducts/page.js` are both real Next.js routes
     (`/admin/AddProduct`, `/admin/ManageProducts`) *and* are imported directly as
     components into `src/app/admin/page.js`'s single-page-app shell — the same UI
     is reachable two different ways. Pick one: either make these route segments
     genuinely standalone pages (remove the import-as-component usage), or move
     them out of `app/` into `src/components/admin/` so they can only be reached
     through the SPA shell.
2. **Name components/functions after what they are**, not after a copy-pasted
   template.
   - *Violation found*: `ManageProducts1` function name in
     `src/app/admin/ManageProducts/page.js`.
3. **Fix or delete stale header comments** that reference a file's old path —
   don't leave `// src/app/components/Footer.js` at the top of a file that now
   lives at `src/components/Footer.js`. A wrong comment is worse than no comment.
4. **No dead/commented-out logic left as if it were a TODO with no tracking.** If
   a feature is unfinished (e.g. the contact form), either finish it, remove the
   UI for it, or leave a single-line comment stating what's blocking it — not a
   commented-out API call plus a browser `alert()` standing in for the real
   behavior.
   - *Violation found*: `src/app/contact/page.js` posts nowhere; submission just
     shows `alert()`. Either wire it to a real `/api/contact` route (e.g. write to
     a Firestore `messages` collection or forward to an email service) or remove
     the form and replace it with a mailto/social link until it's implemented.
5. **ESLint must actually run.** `package.json` defines `"lint": "next lint"` but
   no ESLint config or dependency is pinned, so `npm run lint` is not enforcing
   anything today. Add `eslint` + `eslint-config-next` as devDependencies and a
   committed `eslint.config.mjs` (flat config, matching Next.js 16 + ESLint 9),
   and run `npm run lint` before every PR.
6. Keep the current logging discipline: `console.error` inside `catch` blocks is
   fine and already consistent; never introduce `console.log`/`console.warn` in
   committed code.
7. Every Firestore/Cloudinary/network call stays wrapped in `try/catch` with a
   typed JSON error response from API routes (status code + `{ error: "..." }`
   shape) — this is already consistent, keep it that way for new routes.

## 6. Decisions to make (flag to the user, don't decide silently)

These are project-level calls, not something to silently "fix" mid-task:

- **Tailwind**: keep and start using it, or remove `tailwindcss`/`postcss.config.mjs`
  and the `@tailwind` directives from `globals.css` entirely? It currently does
  nothing.
- **TypeScript**: this doc assumes the project stays JS + `jsconfig.json`. If the
  team wants type safety (e.g. for Firestore document shapes), that's a larger,
  deliberate migration — raise it as its own initiative, don't half-convert files.
- **Admin route duplication** (§5.1): pick SPA-shell-only vs. real-standalone-routes
  for `AddProduct`/`ManageProducts`.

---

## Adding a new page checklist

Before opening a PR for any new public page, confirm:

- [ ] Server Component (or a server shell wrapping a client child) so `metadata`/
      `generateMetadata` can be exported
- [ ] Unique `title` + `description`, plus `alternates.canonical`
- [ ] Images use `next/image` with real `alt` text
- [ ] Data is read via `src/lib/*` cached getters, not a direct Firestore call
- [ ] Any product link uses `<AffiliateButton />` (or its exact `rel`/`target`
      attributes) and the page includes `<AffiliateDisclosure />` if it lists
      products
- [ ] Styled with MUI `sx` + `BRAND` tokens — no new Tailwind/styled-components/
      inline `style` usage
- [ ] Added to `src/app/sitemap.js` if it's a static route not already covered
      by a dynamic loop
- [ ] `npm run lint` passes
