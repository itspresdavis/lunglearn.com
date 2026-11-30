# Account security browser verification — November 30

Code `73ebd68`, local production build only. SQL-backed disposable accounts at
127.0.0.1:3102; logout-failure proxy 127.0.0.1:3104. Public unavailable environment
127.0.0.1:3101. IAB only; no physical phone/Safari/Firefox certification.
Read-only production GET /api/features: HTTP 200, accounts=false, no-store.
Provider access was not retried; no production writes occurred.

Executed:
- Existing synthetic account sign-in → Account & security. Blank password-change
  submission triggers native required-field validation. Password replacement itself
  was exercised by the HTTP/SQL suites, not browser entry of a new credential.
- Wrong current password on Sign out everywhere → exact rejection, current-password
  field cleared, alert receives focus, retry enabled. Final code removes the unrelated
  connection-interruption caveat. On phone, Enter submits the native form.
- Correct existing password → sessions-ended sign-in notice. Direct /account after
  revocation cannot show private controls. A new legitimate login still works.
- Controlled logout 503 → remains on /account, error shown, retry enabled. This is
  intentionally injected, not a production outage. Ordinary logout success goes home.
- Widths 320/375/390/430/768/1024/1440/1920: document scroll width equals client width
  (15px scrollbar allowance). Phone controls, desktop light/dark inspected visually.
- Browser logs captured after final local interactions returned no warnings/errors.
  This does not claim that intentionally rejected HTTP requests succeeded.

Testing-tool limitations: an unscoped alert lookup matched Next's route announcer
as well as the form error; scoped to the Sign out everywhere region and verified focus.
Full-page capture at a scrolled offset misplaced fixed navigation; final layout
screenshots were captured from page top. No application crash inferred from either.

Final checks: 274 automated tests / 24 files, 67 account HTTP and 241 public checks;
format/lint/types/build/audit pass. Evidence in canonical `03 Deliverables/`:
`2026-11-30-account-security-{desktop,mobile,dark}.png`,
`2026-11-30-account-signout-failure.png`, build.log and delivery records.
No hosted auth, email delivery/recovery, browser MFA enrollment, backup restore,
comprehensive screen-reader/WCAG, CWV or load test claimed.

---

# ABG milestone browser verification — November 30

Local production build, IAB desktop engine only. Main remains 86b5e2f, branch starts
from integrated 553fff6. Live read-only GET /api/features again returned accounts=false.
No production account creation, form submission, database mutation or load test.

Executed local interactions:
- Guided: unanswered disabled; Space/Enter selects and submits Alkalemia against
  acidemic sample; feedback explains that exact choice, shows best answer and reasoning.
  Heading receives focus. Continue through all four decisions; complete review retains
  each chosen answer and rationale. Restart returns to question 1, zero answers.
- Independent: no explanation/hint revealed during the four-question attempt; navigate
  backward, revise the compensation answer, submit, inspect revised-answer rationale.
  Next sample clears old answers and retains independent mode. No cloud-save claim.
- Widths 320/375/390/430/768/1024/1440/1920: no horizontal overflow in the lab.
  At 390, full-label touch selection and next-question control work. This is not proof
  of all pages, all interactions or real mobile Safari/Android behavior.
- Homepage Blood gases preview → existing canonical lesson → new lab → acid-base
  calculator. Incoherent 7.4/60/12 gives implied pH 6.924 and reconciliation explanation,
  no primary label. Enter submission works. Final rebuilt output leads with Educational interpretation, not the entered pH as a calculated result. The lab breadcrumb is ABG laboratory.
- Preserved atlas: actual first frame renders 74 named structures; next landmark selects
  Right main bronchus, Patient’s right changes camera. Screenshot confirms geometry.
  No new mesh, cross-browser benchmark or GPU context-loss injection performed here.
- Final build: dark/light appearance visually checked, phone Continue focuses the next question; native definition lists retain values/units/intervals. Final 240 public checks pass.
- No console warnings/errors observed in exercised lab/atlas interactions.

Tool limitations: the native AX tree describes pressed homepage buttons as checkboxes;
DOM locators must use their button role and include the arrow-bearing name. A checkbox
selector and exact-text lookup failed; corrected button selection worked. A radio
check immediately after viewport change did not select; refreshed observation and
full visible label click succeeded. These are recorded, not hidden or called crashes.
Full-page screenshots can place fixed navigation at the current scroll offset.

Evidence under canonical `03 Deliverables/2026-11-30-abg-lab-*`: build.log, public.json,
feedback.png, mobile.png, dark.png, atlas.png and final browser/delivery records. Existing
PR #10–12 evidence remains historical. 240 local HTTP checks passed; no full WCAG,
screen-reader certification, cross-browser matrix, CWV or capacity test claimed.

---

# Learning repair browser verification — November 30

Current code: 06f27e4, local production server 127.0.0.1:3101, IAB only.
Live read-only reproduction: male 180 cm → 75.12 kg; edit 170 cm → unchanged
75.12 kg. No account creation or production mutation. Public accounts flag is false.

Local repaired behavior:
- PBW Enter submits 180 cm → 75.12 kg; editing 170 clears output and announces
  recalculation; recalculate → 66.02 kg; changing sex clears output. Empty, abc,
  100 and 251 produce readable status errors. Existing formulas/limitations visible.
- Lesson unanswered submit disabled; keyboard selects wrong 98 with specific rationale;
  retry clears answer and focuses first radio; ArrowDown selects 0.98 and correct
  reasoning appears. All practice is labeled temporary, not cloud-saved.
- Case wrong choice shows explanation and keeps decision 1; retry records history;
  correct choice → deliberate Continue → decision 2; final summary shows 2/2 and
  concepts to revisit. Restart after completion and during feedback restores 0/2,
  initial values, no history and no checked choices. Focus moves to feedback/decision.
- ABG results order: lesson, study path, case, calculator, question, then incidental
  career/general lessons. Calculator filter leads to actual acid-base calculator.
- Homepage → Oxygenation → lesson → third distractor → explanatory calculator link
  → 20.41 mL/dL calculation exercised. Lesson/calculator also fit 320/390/768/1440.
- Registration unavailable view offers academy/atlas without circular auth links.
- Case widths 320/375/390/430/768/1024/1440/1920: no horizontal overflow. Mobile
  radio/review/restart tested. Light/dark controls exercised; no console errors seen.
- Final code: 239 local public checks and 51 isolated SQL-backed account HTTP checks
  passed. No external provider lifecycle was tested.

Evidence in canonical home `03 Deliverables/2026-11-30-learning-repairs-*`:
browser.json, public.json, build.log, case-mobile.png, case-desktop.png, feedback.png.
Viewport-only IAB screenshots clip wide overridden viewports; full-page captures
were used for complete evidence. A body-key scroll attempt was unsupported; no
application defect is inferred from it. No Safari/Firefox, screen-reader certification,
representative load or Core Web Vitals claim. Prior atlas/home evidence below is
historical PR #10 verification, not a new full-site audit in this follow-up.

---

# Read-only production and isolated browser QA — 2026-11-30

Production baseline: 86b5e2f at https://lunglearn.com. New code tested only at http://127.0.0.1:3101; model-failure fixture at 127.0.0.1:3103. Browser: Codex IAB through CUA Playwright controls; no separate Browser plugin listed. No Chrome/Firefox/Safari matrix executed.

Production: 26 GET-only checks across home, all audiences, academy/lesson, atlas/record, board prep/question, calculators, simulations/case, disease and medication indexes, search, pricing, sign-in/up, editorial, feature flag, and four nonexistent identifiers/routes. Expected 200/404 responses throughout. No stress load, account creation or customer writes. Production atlas opened and displayed the model with 74 structures ready and no captured console errors. Earlier alleged rendering failure was not reproduced.

Local new-code interaction evidence:
- Home: Oxygenation selection changes the four real resource links; direct lesson link retains topic=oxygenation. Default sequence renders server-side without JS.
- Lesson: keyboard Home changes Hb to 5, then cardiac output to 2; output 7.01 mL/dL and 140.2 mL/min. Explanation expands, reset restores 15/5 and 20.41/1020.5; answer 0.98 returns the expected explanation.
- Atlas: model renders; Next landmark selects Right main bronchus, details update, Patient’s left changes orientation. An isolated proxy rejects the first GLB GET with 503; fallback offers retry and text records. Retry reached 74 structures ready and removed the fallback.
- Mobile menu: opens, Escape closes, focus returns to opener.
- Home, flagship lesson and recovered atlas: window widths 320/375/390/430/768/1024/1440/1920; no horizontal overflow. The browser reserves 15px for the scrollbar. Width checks alone do not establish usability compliance.
- No captured application warning/error console messages on ordinary checked local routes. Failure fixture intentionally produces a model 503.

Evidence under canonical project `03 Deliverables`: 2026-11-30-transformation-live-check.json, transformation-public.json, transformation-build.log, signature-home-desktop.png, signature-home-mobile.png, oxygen-experiment.png, atlas-guided.png, atlas-failure.png. Screenshots are actual rendered UI, not concepts.

No full WCAG, screen-reader, Core Web Vitals, GPU-memory/frame-time, load/capacity, physical mobile or hosted account certification. Browser fault injection, auth failure and payment integration limits must not be represented as passed end-to-end testing.
