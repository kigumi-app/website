# Sales questionnaire showcase

The bilingual interactive page is ready for publication through the website's
normal reviewed branch workflow. This change has not been published.

## Routes

| Surface | French | English |
| --- | --- | --- |
| Interactive | `/questionnaires-commerciaux/` | `/en/sales-questionnaires/` |
| Full reading view | `/questionnaires-commerciaux/lecture/` | `/en/sales-questionnaires/read/` |

`/sales-questionnaire.json` exports the same authored public corpus. The reading
view includes all steps, evidence and both decision outcomes without JavaScript.

Homepage and use-case hub show a dedicated graph-preview card. The Sales and
Quality/Compliance role pages link their questionnaire case to the experience.
The support walkthrough and its entry points remain available.

## Content and controls

- `src/data/questionnaire.ts`: French/English source for all five scenarios.
- `src/components/questionnaire/QuestionnairePage.astro`: native site layout,
  graph, reading view, proof disclosures and booking section.
- `public/questionnaire/app.js`: scenario/step navigation, choices, URL state,
  language-switch continuity and keyboard focus.
- `src/styles/studio/questionnaire.css`: scoped theme-aware responsive layout.
- `src/components/questionnaire/QuestionnaireEntry.astro`: homepage/hub preview.

Deep links accept `scenario` (`known`, `outdated`, `conflict`, `unsupported`,
`learned`), `step` (`arrival`, `sources`, `draft`, `review`, `response`, `reuse`),
and `decision` (`0` or `1`). For example:

```text
/questionnaires-commerciaux/?scenario=unsupported&step=review&source=email
/en/sales-questionnaires/?scenario=learned&step=reuse&decision=0
```

The language switch retains scenario, decision and attribution. Invalid values
fall back to the overview. Scenario changes clear the previous decision.
The booking link uses the existing `AGENDA` constant; email is Julien's confirmed
address. No visitor input, file upload, model call, analytics collector or private
pilot endpoint is used.

Evidence links are selected from a fixed set of same-site destinations. The
publication security scan identified a direct page-data-to-link assignment; it
was replaced with literal allowlisted routes. A browser regression test corrupts
the embedded source URL with a `javascript:` value and verifies the safe fallback.

## Evidence and claims

The internal pilot lives in `kigumi-app/company`, under
`studio/apps/questionnaire-pilot/`. Its evidence directory records the internally
authored questionnaire, real source reads, actual founder approval, reviewed
export and subsequent reuse. It is not a customer deployment or received client
questionnaire. The website build does not depend on that private repository.

The outdated/conflicting variants are controlled exercises. The unsupported SLA
question received a real founder-approved non-confirmation answer. The first
pilot uses local inbox/Git adapters and deterministic narrow retrieval, with exact
question/language/scope matching for reuse. Public copy discloses those limits.

Do not publish private receipts or turn local machine preparation time into a
customer ROI claim. Human review effort and a comparable manual baseline remain
unknown. KPI explanations separate preparation, expert review, corrections and
source coverage. The refusal is not a standard service policy.

Writing checks: shared Studio operations/public register; no invented customer
results, capabilities or founder history. The entry-card rhetorical question was
replaced with the concrete interruption problem. Anti-filler and anti-pattern
passes retain provenance and measurement limits. Agent self-assessment:
judgment 4/5, style 4/5, caricature 5/5; these are not human ratings.

## Verification

```sh
rtk npm run build
rtk npm run preview -- --host 127.0.0.1 --port 4330
```

In a second terminal:

```sh
rtk npm run test:questionnaire
rtk proxy env SUPPORT_BASE=http://127.0.0.1:4330 npm run test:support
rtk npm run check
```

The questionnaire suite covers 60 localized step views, 20 decisions and their
downstream outcomes, 40 viewport/theme/panel combinations, eight entry links,
ten no-JavaScript scenario sections, keyboard activation, deep links and language
continuity. Screenshots/reports go to ignored `questionnaire-evidence/`.

The [verification record](sales-questionnaire-verification.json) records the
successful production build, questionnaire suite and existing support regression
suite. No browser errors or failed HTTP requests were observed.

Production build succeeds. The existing 11 type-check errors remain in unrelated
baseline typing (config, shared catalog, role pages and LabNav); no new errors
were introduced. No merge or publication is implied by these checks.
