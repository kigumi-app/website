| 17:11 | designqc: captured 8 screenshots (66KB, ~20000 tok) | /, /how-it-works, /writing, /writing/the-oracle-gap | ready for eval | ~0 |
| 17:17 | designqc: captured 16 screenshots (539KB, ~40000 tok) | /, /how-it-works, /writing, /writing/the-oracle-gap | ready for eval | ~0 |
| 17:18 | designqc: captured 6 screenshots (209KB, ~15000 tok) | /, /rss.xml | ready for eval | ~0 |
| 17:18 | designqc: captured 15 screenshots (883KB, ~37500 tok) | /, /rss.xml | ready for eval | ~0 |
| 17:20 | designqc: captured 14 screenshots (574KB, ~35000 tok) | /, /rss.xml | ready for eval | ~0 |
| 17:20 | designqc: captured 13 screenshots (415KB, ~32500 tok) | /, /rss.xml | ready for eval | ~0 |
| 17:03 | Migrated site HTML→Astro 5: scaffold, global.css port, Layout+components, index+how-it-works ported | src/** | build green, parity confirmed | ~large |
| 17:05 | Fixed pre-existing CSS bug (invalid translate decl) + broken og:image (created og-default.png) | global.css, public/ | bug-001, bug-002 | ~small |
| 17:06 | Built essays system (collection, /writing, [...slug], rss, EssayLayout) + 4 seed essays draft:true | src/content/**, src/pages/writing/** | astro check 0/0/0 | ~large |
| 17:20 | designqc parity QC: home, how-it-works, essay reading layout all faithful to Workshop-at-Night | .wolf/designqc-captures | verified | ~30K |
| 17:25 | Phase E-G: DEPLOY.md, openwolf init, anatomy/cerebrum/buglog populated, .claude/CLAUDE.md rewritten | DEPLOY.md, .wolf/**, .claude/CLAUDE.md | done | ~small |

---

## Session summary — 2026-05-18

Migrated the Kigumi marketing site from hand-written static HTML/CSS to
**Astro 5**, added a markdown essay blog (`/writing`), and applied a bounded,
brand-safe design level-up. User decisions (AskUserQuestion): Astro 5 +
Cloudflare Pages + restructure-with-level-up + scaffold-plus-4-drafted-essays.

Done: full Astro scaffold; `global.css` = legacy `style.css` ported verbatim
+ how-it-works page-scoped rules + writing/essay surfaces + additive tokens;
Layout/Nav/Footer/Seo/LogoMark/CutLine/NewsletterForm components; index +
how-it-works ported to visual parity (designqc-confirmed); essays content
collection + RSS + sitemap + reading layout; 4 seed essays (one per pillar,
all `draft: true`, voice + IP guardrails applied); fixed bug-001 (invalid CSS)
and bug-002 (broken og:image, now og-default.png); `astro check` 0/0/0;
production build hides drafts correctly. Satoshi→Fraunces unified site-wide.

Branch: `feat/astro-migration`. Legacy HTML/CNAME deliberately kept (GitHub
Pages keeps serving kigumi.app until the Cloudflare preview is validated).

Open / next: (1) commit the branch; (2) USER does the Cloudflare Pages +
DNS cutover (DEPLOY.md — browser-only, Claude Code cannot); (3) after preview
validation, the final commit deletes legacy index.html/how-it-works.html/
style.css/CNAME; (4) flip essays `draft:false` after review; (5) separate
`/decide`-gated pass on the CTO-vs-non-technical-builder ICP copy (flagged,
not acted on — out of migration scope).

## 2026-10-20 Website feedback implementation

Applied the document feedback to the French and English home, About, Method and Working together pages on `codex/website-document-feedback`, based on `origin/main` at `8e12ec8`. Existing four-stage method retained; process discovery and post-deployment support clarified. Adaptations to changed processes remain subject to scope agreement. No publication performed. Production build passes. Browser checks cover 32 page/viewport/mode combinations with no link, image, runtime or overflow errors. Fresh builds of the base and update differ only on the eight intended HTML pages. Type checking reproduces the same 11 errors on untouched base; the repository reference is older than current main and reports historical differences. Shared voice feedback is recorded only in the company calibration log.

## 2026-11-30 Dependency security update

| 22:09 | Created isolated security branch from main 08a7047; read current runbook and confirmed 58 alerts across 16 packages | package.json, package-lock.json | Baseline verification started; no production mutation | ~2000 |
| 22:12 | Updated Astro/MDX, RSS/sitemap, Wrangler and compatible transitives; pinned Node 22.23.4 and preserved HTML spacing | manifests, config | Audit: zero vulnerabilities; all 127 ranges for 58 alerts clear; build passes; same 11 baseline type errors | ~3000 |
| 22:16 | Verified 46 routes in 184 viewport/theme comparisons, RSS and sitemaps, support suite and Workers packaging | local verification artifacts | No content/layout regressions or browser/HTTP errors; Workers dry-run passes | ~2000 |

## 2026-11-30 Security prevention follow-up

| 22:26 | Enabled automatic Dependabot security updates; added weekly update and CI definitions; fixed schema/config/navigation typing | GitHub settings, .github/, astro.config.mjs, src/ | Type check: 0 errors, 0 warnings, 12 hints; branch gates pending verified hosted checks | ~2500 |
| 22:32 | Validated YAML, type checking, production build and bilingual browser suite | .github/, src/, astro.config.mjs | 0 errors/0 warnings; 46 pages; 112 states, 106 choices, 58 dialogs and 60 layouts pass | ~1800 |
| 22:36 | Diagnosed hosted preview startup blocking the browser step; added explicit --background | .github/workflows/website-checks.yml | Agent auto-detection differs from GitHub runners; rerunning hosted validation | ~900 |
| 22:39 | All six hosted checks passed; enabled strict required checks bound to their actual GitHub Apps | GitHub main protection | Independent GET verifies checks and unchanged review, lock, administrator, force-push and deletion settings | ~1200 |

Security prevention complete: automatic security PRs are enabled; PR #17 contains weekly dependency updates, read-only pinned-action workflows, passing type checks and browser regression coverage. Main now requires the six verified checks and an up-to-date branch. Workflow files and weekly update scheduling await the PR merge. No production merge performed.

| 11:01 | Legal notice completed (GDPR rights, CNIL, cookies); bilingual privacy policy added; publisher phone and prospecting deliberately left out | src/pages/, src/data/adresses.json, src/lib/i18n.ts, Footer.astro | check 0 errors, 48 pages built, no broken links | ~4000 |
