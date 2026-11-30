# anatomy.md

> Project structure index. Kigumi marketing site — Astro 7 static, deployed
> with Cloudflare Workers Static Assets (kigumi.app). Config entries updated 2026-11-30;
> older component/content entries below retain the original migration layout.

## Config & deploy (~1.5K tok total)

- `package.json` — Astro 7 + MDX 8 + sitemap + RSS; scripts dev/build/preview/check/test:support; Node ≥22.23.4.
- `astro.config.mjs` — site=https://kigumi.app, static output, mdx + sitemap integrations.
- `tsconfig.json` — extends astro/tsconfigs/strict.
- `.nvmrc` — `22.23.4` (local and Cloudflare build version).
- `.gitignore` — node_modules/, dist/, .astro/, .DS_Store.
- `DEPLOY.md` — Current Workers build settings and security verification; historical Pages migration/rollback notes are explicitly separated. READ before any deploy question.
- `scripts/build-og.mjs` — rasterizes public/og-default.svg → og-default.png via sharp. Run after editing the SVG.

## Layout & components (~4K tok)

- `src/layouts/Layout.astro` — html shell: head, exact Google Fonts link (Fraunces SOFT axis — load-bearing), favicons, sitemap/RSS links, Seo, .vignette, reveal+smooth-scroll inline script. Props: title, description, ogType, ogImage, twitter*, publishedTime, bodyClass.
- `src/layouts/EssayLayout.astro` — wraps Layout for a single essay: Nav, back-link, pillar+date meta, Fraunces title, Lora standfirst, prose slot, footer CTA.
- `src/components/LogoMark.astro` — the Kigumi K-form SVG path (single source; props width/height/fill/class).
- `src/components/Nav.astro` — fixed nav: logo, How it works, Writing, Request Access. `active` prop sets aria-current.
- `src/components/Footer.astro` — wordmark + © + Writing + Contact.
- `src/components/Seo.astro` — title/description/canonical/OG/Twitter/article meta. Defaults og:image=/og-default.png.
- `src/components/CutLine.astro` — dashed cut-line + diamond signature (in .container).
- `src/components/NewsletterForm.astro` — Loops.so form markup + handlers verbatim, `<script is:inline>`. Do not refactor the script.
- `src/components/home/{Hero,ProblemLines,Payoff,Proof,Positioning,CtaSection}.astro` — home page sections, verbatim ports.

## Pages (~2K tok)

- `src/pages/index.astro` — home; composes Nav + home/* + CutLine + Footer in Layout. SEO meta preserved verbatim from legacy.
- `src/pages/how-it-works.astro` — 4-step walkthrough; bodyClass="page-how-it-works".
- `src/pages/writing/index.astro` — essay list, newest-first, drafts hidden in prod.
- `src/pages/writing/[...slug].astro` — essay page; getStaticPaths from published essays.
- `src/pages/rss.xml.js` — RSS feed over published essays.
- `src/pages/404.astro` — brand-safe not-found.

## Content & styles

- `src/content.config.ts` — `essays` collection: glob loader, Zod schema (title, description, pubDate, updatedDate?, pillar enum, draft, ogImage?, slug?).
- `src/lib/essays.ts` — PILLAR_LABELS, essaySlug, formatDate, getPublishedEssays (PROD hides drafts).
- `src/content/essays/*.md` — 4 seed essays, all `draft: true` (wrong-metric, category-before-name, behavior-infrastructure-is-weird, the-oracle-gap). One per content pillar.
- `src/styles/global.css` — single stylesheet (~1.6K lines): legacy style.css verbatim + additive design tokens + how-it-works page-scoped rules + nav-links + writing/essay surfaces. ~6K tok — do not full-read; grep for the selector.

## Public

- `public/favicon.svg`, `favicon-32.png`, `favicon-180.png` — favicons (served at root).
- `public/og-default.svg` + `og-default.png` — social card (1200×630), Workshop-at-Night.

## Legacy (still present until cutover — see DEPLOY.md step 11)

- `index.html`, `how-it-works.html`, `style.css`, `CNAME` — original GitHub Pages site. Kept so kigumi.app keeps serving until Cloudflare preview is validated. `dist/` is gitignored so GitHub Pages still serves these from main.
- `DESIGN.md`, `PRODUCT.md` — design system + positioning reference (authoritative: ../kigumi/DESIGN.md, ../kigumi/STYLE.md).

## Security update verification (2026-11-30)

- `package-lock.json` — npm dependency graph; inspect every installed copy when checking security advisories.
- `docs/support-showcase.md` — current support routes and browser verification runbook.
- `scripts/test-support.mjs` — bilingual state, choice, evidence, responsive and no-JavaScript browser checks (~2K tokens).
- `scripts/reference.mjs` — whole-site browser structure and screenshot comparison (~2K tokens); tracked baseline predates current main.
- `wrangler.jsonc`, `worker/index.js` — static asset deployment and homepage language redirect.

## Security gates (2026-11-30)

- `.github/dependabot.yml` — weekly npm and pinned GitHub Actions updates; compatible Astro upgrades grouped, majors reviewed separately.
- `.github/workflows/website-checks.yml` — clean install, all-scope audit, type check, static build and existing support browser suite.
- `.github/workflows/dependency-review.yml` — block newly introduced vulnerable dependencies in every scope without posting PR comments.
- `src/lib/cas.ts` — validated use-case/role schemas, inferred types and bilingual projections.
- `src/components/studio/LabNav.astro` — typed optional article navigation for the lab.
