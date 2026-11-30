# Support walkthrough maintenance

The support walkthrough is integrated into the Astro website. It uses the native
navigation, footer, language selector, theme and booking destination. Deployment
follows the website's existing `main` branch publishing workflow.

## Routes and entry points

| Purpose | French | English |
| --- | --- | --- |
| Interactive walkthrough | `/service-client/` | `/en/recurring-services/` |
| Complete reading version | `/service-client/lecture/` | `/en/recurring-services/read/` |

The homepage and use-case hub each contain a support card with a small workflow
preview. The customer-relations page links directly to the repeated-question and
customer-context scenarios. Existing support URLs are retained.

Direct outreach links can select a scenario and retain attribution:

```text
/service-client/?s=routine&p=0&detail=1&intent=repetition&source=email#explorer
/service-client/?s=context&p=0&detail=1&intent=expertise&source=linkedin#explorer
/en/recurring-services/?s=context&p=0&detail=1&intent=expertise#explorer
```

`p` is a dot-separated sequence of zero-based action indexes. `detail=1` opens the
selected step. The native language switch preserves the scenario, action path,
panel and attribution. The route determines the displayed language.

## Content and implementation

- `src/data/support.json` is the single content source for the integrated page,
  reading views and exported corpus. It imports prototype version 2.2.0: seven
  scenarios, 56 states, 53 edges and 29 evidence records. Edit both languages here.
- `src/components/support/` owns the native layout integration and preview card.
- `public/support/app.js` renders the graph, step details and evidence dialog;
  `engine.js` replays the selected action path.
- `src/styles/studio/support.css` scopes the experience to `.support-experience`
  and maps its palette to the site's theme tokens.
- `src/lib/support/reading.ts` and `reading-view.mjs` render server-side text.
  The initial page remains readable without JavaScript; the full reading routes
  expose all states and evidence to people and agents.
- `/support/data.js` and `/support/scenario-pack.json` are generated from the same
  JSON source at build time. The booking URL comes from `src/lib/contact.ts`.
- `src/data/cas.json` contains the shorter homepage, hub and role-page copy.

The original `Studio/freshdesk-app/showcase` remains a standalone prototype and
archive. The website has no build dependency on that directory; changes there do
not automatically update this integration. Maintain website content in this repo.

## Scope and claims

This is a deterministic, authored walkthrough. It does not connect to Freshdesk,
Slack or GitHub, submit tickets, train a model, or require visitor data. Preserve
the provenance disclosure and distinguish proposed KPI measurement from measured
customer results. Customer evidence requires a verified source before publication.

The analytics module holds events in browser memory only; it sends no analytics
requests and has no collector. Booking links open the existing Google Calendar
destination. A booking click is not a confirmed appointment.

## Local checks

Use the repository's Node version and install its dependencies. In the Studio
workspace, prefix shell commands with `rtk`:

```sh
rtk npm run build
rtk npm run preview -- --host 127.0.0.1 --port 4328
```

In a second terminal:

```sh
rtk npm run test:support
rtk npm run check
```

The browser suite requires Playwright Chromium. `SUPPORT_BASE` can override the
default preview origin. It checks both languages, all reachable states and
choices, evidence dialogs, five viewport widths in both themes, no-JavaScript
reading, direct entry points and language-switch continuity. Reports and images
are written to ignored `support-evidence/`.

Validation on 2026-11-30: production build passed. Browser checks passed for 112
localized states, 106 choices, 58 evidence dialogs, 60 layout combinations, eight
entry links and 112 static reading states, with no browser or HTTP errors.

The original integration validation reproduced 11 type-check errors in its base
checkout. The security-gates follow-up fixes the Astro config types, schema
import and LabNav entry type; `npm run check` must now pass with zero errors.
The [required security checks](../DEPLOY.md#security-maintenance-and-merge-checks)
also run this browser suite on every PR. The tracked
`reference/` predates other accepted website changes, so its differences are not
all caused by this work. Comparing generated HTML against the current base shows
only the eight intended existing pages changed, plus the two new reading routes.

Keep the usual deployment workflow. Review and publication are separate from
local implementation; do not reset the shared reference to hide unexplained
differences.
