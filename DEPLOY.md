# Deploying kigumi.app

For the bilingual interactive support walkthrough, its content sources, routes,
and checks, see [Support walkthrough maintenance](docs/support-showcase.md).

The site is an Astro 7 static build. The current deployment configuration is
**Cloudflare Workers Static Assets**, defined in `wrangler.jsonc`. The Worker in
`worker/index.js` only handles language selection on the homepage; other routes
are served from `dist/`. Blog sources live in `src/content/blog/`.

## Current build settings

| Setting | Value |
|---|---|
| Install command | `npm ci` |
| Build command | `npm run build` |
| Production deploy command | `npx wrangler deploy` |
| Branch preview command | `npx wrangler preview` |
| Static asset directory | `dist` |
| Root directory | *(blank — project is the repo root)* |
| Node version | `22.23.4` (from `.nvmrc`) |

Astro and MDX require Node **≥22.23.4**. Use the same version locally and in
Cloudflare builds. If the dashboard sets `NODE_VERSION`, set it to `22.23.4` or a
newer supported Node 22 patch; an older dashboard override can defeat `.nvmrc`.
Confirm the Node version in the branch-preview build log before merging.

Run `npm run check` and `npm run build` sequentially: both write Astro's cache.
Both commands must pass. The 11 historical type errors recorded in
`.wolf/buglog.json` (bug-004) are resolved; do not suppress diagnostics or restore
an allowed-error baseline. After upgrading Playwright, install its
matching Chromium with `npx playwright install chromium`, then run the
[support browser checks](docs/support-showcase.md#local-checks).

For dependency updates, run `npm audit`, inspect all copies of flagged packages
in `package-lock.json`, and compare rendered pages against a fresh build of the
PR's base. The tracked `reference/` predates accepted site changes and must not
be reset to hide differences. Review and production publication remain separate.

## Security maintenance and merge checks

Automatic Dependabot security-update PRs are enabled in the repository settings.
`.github/dependabot.yml` also schedules npm and GitHub Actions updates every
Monday at 09:00 Europe/Paris. Compatible Astro/integration updates are grouped;
routine major upgrades remain separate review PRs. Astro security fixes may be
grouped across a major upgrade when needed. No automatic merging is configured.

The required checks on `main` are:

- `Website checks`: `npm ci`, an all-scope vulnerability audit, type checking,
  static build and the bilingual support browser suite. Browser evidence is
  retained for seven days as a GitHub Actions artifact.
- `Dependency review`: rejects newly introduced vulnerable packages in runtime,
  development and unknown scopes, starting at low severity.
- `Analyze (javascript-typescript)` and `Analyze (python)`: the existing CodeQL
  analyses.
- `CodeQL`: the code-scanning result gate, separate from successful execution
  of the analysis jobs, so reported findings can block a merge.
- `Workers Builds: kigumi-website`: Cloudflare's branch build.

Branches must be up to date with `main`, and the existing one-review requirement
still applies. A PR predating these workflows must update its branch after they
merge so that the required checks can run. Check names are part of the branch
protection configuration: update both together if renaming a job. Required
checks are bound to their GitHub App providers. The existing branch lock and
administrator bypass behavior are unchanged.

The workflows use read-only repository tokens, do not persist checkout
credentials, pin external actions to commit SHAs, and run PR code through
`pull_request` rather than `pull_request_target`. Dependency-review results are
written to the check summary, not posted as PR comments.

## Historical Pages migration notes

The checklist below describes the earlier GitHub Pages → Cloudflare Pages
migration. It is retained for history, not as the current Workers deployment or
rollback procedure. Do not execute its DNS or repository changes for a
dependency update. The older essay paths below also predate `src/content/blog/`.

## One-time setup + DNS cutover (must be done in a browser — Claude Code cannot)

Zero-downtime: GitHub Pages keeps serving `kigumi.app` until step 7. The
legacy `index.html` / `how-it-works.html` / `style.css` / `CNAME` stay in the
repo until the preview is validated, so the old site never breaks.

```
PRE-CUTOVER (safe; live site unaffected)
[ ] 1. Cloudflare → Workers & Pages → Create → Pages → Connect to Git
[ ] 2. Authorize GitHub, select repo Le-Steph/merlion, branch main
[ ] 3. Build settings: preset Astro · cmd `npm run build` · output `dist`
       · root blank · env NODE_VERSION=22
[ ] 4. Save & Deploy. Wait for the first build to go green.
[ ] 5. Open the *.pages.dev preview URL. Verify:
       /, /how-it-works, /writing, /rss.xml, /sitemap-index.xml,
       the waiting-list form submit (network call to loops.so),
       favicons, OG card (https://<preview>/studio/partage/og-fr.png).
       Drafts are hidden in the build — /writing is empty until an
       essay's `draft:` is set to false. That is expected.

DNS CUTOVER (flips the domain — only after preview is good)
[ ] 6. Pages project → Custom domains → add  kigumi.app  (and  www  if used)
[ ] 7. DNS:
       - If kigumi.app DNS is already on Cloudflare: confirm the
         auto-created record resolves.
       - If DNS is elsewhere / on GitHub Pages: remove the GitHub Pages
         A records (185.199.108-111.153) and any apex/www CNAME, then
         add the record Cloudflare instructs (CNAME → <project>.pages.dev,
         or move the zone to Cloudflare nameservers).
[ ] 8. GitHub repo → Settings → Pages → Source = None; remove the custom
       domain there so GitHub stops serving kigumi.app.
[ ] 9. Verify https://kigumi.app loads the Astro site with valid TLS
       (Cloudflare issues the cert automatically).
[ ] 10. Confirm auto-deploy: push any commit to main → Pages rebuilds.

POST-CUTOVER (in-repo, do as the final commit once 1-10 pass)
[ ] 11. Delete the legacy files: index.html, how-it-works.html,
        style.css, CNAME. They are preserved in git history and on
        the pre-cutover commits as the rollback path.
```

## Rollback

Until step 7, `kigumi.app` resolves to GitHub Pages serving the original
static site. If the Cloudflare build or preview is wrong, do **not** flip
DNS — iterate on the `.pages.dev` URL. If DNS was already flipped and a
regression appears: re-point DNS to the GitHub Pages A records and
re-enable GitHub Pages Source. The legacy HTML remains in git history;
never force-push over it.

## Publishing an essay (the steady-state workflow)

1. Add `src/content/essays/<slug>.md` with frontmatter
   (`title`, `description`, `pubDate`, `pillar`, `draft`).
2. While drafting keep `draft: true` — visible in `npm run dev`
   (localhost:4321), hidden in the production build.
3. When ready, set `draft: false`, commit, push to `main`.
4. Cloudflare Pages rebuilds and the post is live, in `/rss.xml`,
   and in `/sitemap-index.xml`.

Local commands: `npm run dev` · `npm run build` · `npm run preview`
· `npm run check`. Share cards (`public/studio/partage/og-{fr,en}.png`)
are generated by `Studio/website/livrables/og-cartes.py`.
