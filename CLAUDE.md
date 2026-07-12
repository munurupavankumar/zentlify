# CLAUDE.md

Guidance for Claude Code when working in this repository.

## What this project is

Zentlify — a Next.js (App Router) Amazon affiliate site. Public pages recommend
products and link out to Amazon with affiliate tags; an `/admin` dashboard manages
products/banners/categories. Revenue depends on organic search ranking and
affiliate click-through, so **SEO correctness and affiliate-link correctness are
treated as functional requirements, not polish.**

Full engineering rules, with concrete before/after examples from this codebase,
live in **[docs/CODING_STANDARDS.md](docs/CODING_STANDARDS.md) — read it before
making non-trivial changes**, especially before:
- adding or editing any route under `src/app/**`
- touching anything under `src/components/` that renders a product, image, or
  outbound link
- adding a Firestore read or write

This file is the short version for quick orientation; the standards doc is the
one to actually follow rule-by-rule.

## Stack

Next.js 16 (App Router) · React 19 · MUI (`sx` prop, theme in `src/theme.js`) ·
Firebase/Firestore (client SDK for reads, Admin SDK for writes) · NextAuth v4
(credentials, admin-only) · Cloudinary (image hosting) · plain JS/JSX, no
TypeScript.

## Structure

- `src/app/` — routes (App Router). Public: `/`, `/about`, `/contact`,
  `/products`, `/products/[id]`, `/disclosure`, `/login`. Admin-only:
  `/admin/**`. API route handlers: `src/app/api/**`.
- `src/app/api/firebase.js` / `firebaseAdmin.js` — the two Firebase entry points
  (client SDK vs. Admin SDK). Yes, they live under `app/api`, not `lib` — that's
  existing layout, not a typo.
- `src/lib/` — server data-access layer (`products.js`, `banners.js`,
  `categories.js`, each wrapped in `unstable_cache`), auth (`auth.js`,
  `requireAdmin.js`), and small helpers.
- `src/components/` — shared UI, all rendered through MUI `sx` + the `BRAND`
  tokens from `src/theme.js`.
- `middleware.js` — gates `/admin/**` via NextAuth; API routes gate themselves
  individually with `requireAdmin`.

## The rules that matter most (see docs/CODING_STANDARDS.md for why)

1. Every public page needs `metadata`/`generateMetadata` with a unique title,
   description, and `alternates.canonical` — which means it can't be a
   `"use client"` page at the top level.
2. Real content images use `next/image`, never `<img>` or `Box component="img"`,
   and always get a real, descriptive `alt`.
3. Affiliate product links always go through `<AffiliateButton />`
   (`target="_blank"`, `rel="sponsored nofollow noopener noreferrer"`) and any
   page listing products includes `<AffiliateDisclosure />`.
4. Server-side Firestore reads go through `src/lib/*` cached getters; writes go
   through API routes using `getAdminDb()` + `revalidateTag(...)`. Never call
   the client Firebase SDK from a Server Component or route handler.
5. Styling is MUI `sx` + `BRAND` theme tokens only. Don't add Tailwind classes,
   new styled-components, or ad-hoc `style={{...}}` objects — legacy instances
   of these are known debt, not a pattern to extend.
6. Don't leave dead code behind: no unused CSS files, no commented-out logic
   standing in for an unfinished feature, no duplicate "fetch with fallback"
   blocks copy-pasted across components — extract a shared helper or delete the
   fallback.
7. Never display a manual/cached Amazon price (Amazon Associates Operating
   Agreement compliance) — keep the "check current price on Amazon" pattern.

## Before finishing any task

- Run `npm run lint` (note: no ESLint config is currently pinned — see
  docs/CODING_STANDARDS.md §5.5 if asked to fix this) and `npm run build`.
- For anything touching a public route, walk through the "Adding a new page
  checklist" at the bottom of `docs/CODING_STANDARDS.md`.
- Don't fix unrelated pre-existing issues you notice in passing (e.g. the
  `ManageProducts1` naming, dead CSS files) unless asked — flag them instead,
  since `docs/CODING_STANDARDS.md` §6 lists some as needing a project-level
  decision first.
