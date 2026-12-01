# Cardiopulmonary atlas browser verification, 2026-11-30 Eastern

Implementation source9cba3a1, based on published c2380e9. CUA-controlled in-app Chromium against localhost production build; no external browser driver or production mutation probes.

- Actual74-structure model rendered with schematic adult pathway colors. Pulmonary tour: directly chose step3 then switched R→L artery; current step remained3/5 and URL/record changed to the corresponding valid mesh. Readable valve/capillary gaps retained.
- Eight-stage schematic: capillary stage had no stale mesh selection action. Pulmonary vein action selected actual FMA49916 and canonical URL. Last-stage restart returned to RV. Narrow stage picker worked; lightweight record summary and chamber study remained available without a canvas after reload.
- Independent review found prior depth/clipping could obscure direct focuses. Explicit same-RV reselection tested: depth0 before,4 after, selected FMA9291, canvas count1; renderer not intentionally remounted. Coronary selection preserved its sufficient layer by tested visibility logic. Directory cardiovascular filter displayed14 actual records.
- Hemodynamics: baseline5 L/min/PVR2 WU; larger gradient4WU; higher downstream pressure2 WU; changed HR recalculated output. Equal mPAP/wedge showed an accessible error and hid results; reset restored valid defaults. Inputs remained local/unsaved. Sources/limits visible. Tiny positive display uses<0.01, not false zero.
- Layout overflow inspected at320,375,390,430,768,1024,1440,1920 configured widths; client widths15 px less due to scrollbar, scrollWidth matched clientWidth.375px stage selection and numeric controls exercised. These are emulated widths, not physical-device results.
- Warning/error capture empty in the exercised local tab. One automation strict-locator ambiguity matched both application error and Next route announcer; retested with region-scoped alert successfully. No application exception inferred from that locator issue.
- Screenshots saved in canonical Deliverables with cardio-* names. Some in-app clipped full-page captures can reposition sticky UI; native hosted screenshots are separate release evidence. Prior clinical/asset-recovery browser reports below remain historical.

No live patient data, account writes, payments or production mutation probes. No complete screen-reader/WCAG/CWV/performance/cross-browser certification. Hosted exact-head preview and actual production receipts must be checked separately and recorded in the canonical delivery.

## Previous browser verification

# Product polish browser verification, 2026-11-30

Candidate integration based on bfb0705; exact final source and CI are linked in PR15. IAB local production and actual native Mac Chrome used. Browser control used CUA; no unlisted external browser driver. Native Chrome owner Vercel access succeeded after refreshing the existing dashboard; initial IAB login state was not evidence that the owner was signed out everywhere.

- Homepage: final composition inspected as full page, authentic licensed preview reframed with CSS only; named3D links; Enter changes topic; optional saving remains collapsed for empty/off state. All8 requested viewport sizes tested; client widths are15px below configured widths because of the vertical scrollbar. No page or topic-button overflow.
- Mobile390: open menu focuses the current Students link; Escape restores Open navigation; background inert removed; choosing course library opens destination without focus returning to menu. Synthetic tests cover Tab wrapping/pre-existing inert/overflow.
- Student/course: real first lesson opened, actual browser completion saved, next course visit shows1/3 reading marks and next terminology lesson. No fabricated learner data; test activity was created in the isolated localhost browser. Final empty history was condensed after screenshot review.
- Search: respiratory returns36 results; Next opens page2 with25–36 and Previous. Unit tests validate rank completeness, query/type encoding, invalid/stale pages and explicit3D view.
- Atlas: real74 structures rendered. Direct guided jump to third airway structure; its source record link preserves topic/from/view. Try anatomy practice switches mode without a new model. Actual canvas selection of Trachea persisted through editing focus→Return→Check for a left-bronchus question; selected-structure feedback matched the actual pick.3-item breathing text session completed with one wrong answer, correct remaining answers,2/3 honest summary, missed-first answers and review action. Contextual remediation links additionally covered by render regressions.
- Final exercised local tab warning/error capture empty. Earlier graphics failure/retry evidence remains historical; no new engine rewrite or full cross-browser/device certification.

Saved evidence:2026-11-30-polish-home-desktop.jpg, polish-home-mobile.jpg, polish-course-return.jpg, polish-anatomy-review.jpg and polish-home-widths.json in canonical03 Deliverables. Full-page captures used because ordinary IAB viewport captures crop the emulated desktop surface. Actual final hosted-preview/production verification is recorded in the delivery manifest after publication; do not infer it from these local screenshots.

---

# Current browser checkpoint: connected study and mechanics

2026-11-30 Eastern; source c0621c3. IAB only, local Next production build at http://127.0.0.1:3101. No physical-device, Safari, Firefox or screen-reader certification. No production mutation or load test.

| Flow                 | Actual result                                                                                                                                                                                                                                                                                          |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Guest continuity     | Explicitly enabled saving; chose Blood gases goal, read airway lesson and marked it complete. Fresh homepage tab displayed that actual completed lesson, goal, recent trachea and anatomy summary. No invented progress                                                                                |
| Anatomy navigation   | Lesson topic trail→trachea record→Open trachea in 3D retained topic/from.74 structures rendered. Lightweight choice wrote view=text; explicit load wrote view=3d; Back returned text and Forward 3D. Guided/practice switches preserved source return link                                             |
| Practice inventory   | Selected10 then breathing focus; control normalized to actual 3 questions. Started a 3-item session                                                                                                                                                                                                    |
| Resume and reporting | Selected an incorrect visual answer, reloaded and explicitly resumed; the radio choice remained selected. Submitted wrong answer received the matching trachea-versus-diaphragm explanation. Retried as text, completed3 items: overall 2/3 first responses;3D 0/1; text 3/3 with1 prior-feedback flag |
| Cross-tab deletion   | Cleared browser learning in second homepage tab. Practice tab changed to page-only saving; re-enabling in other tab did not recreate its idle session/history. This was synthetic opt-in test data, not account deletion                                                                               |
| Mechanics Explore    | R10→20 gave peak20→25, calculated zero-flow15unchanged, tau0.5→1. Empty resistance removed all curves/results and announced range error. Reset restored example. Mobile C50→25 gave peak30, zero-flow25, tau0.25                                                                                       |
| Guided comparison    | Revealed resistance comparison; baseline and comparison calculations/curves agreed with20/15 and25/15. No measured plateau or patient outcome claim                                                                                                                                                    |
| Keyboard practice    | Space selected a distractor and Enter submitted it. Explanation addressed the selected zero-flow misconception. Restart cleared all 4 checks                                                                                                                                                           |
| Responsive           | Six number inputs and three labeled SVG graphs remained present, no document overflow at 320/375/390/430/768/1024/1440/1920. Mobile 390readability inspected; widths are CSS viewport tests                                                                                                            |
| Pressure case        | Initial stem did not disclose cause. Wrong first choice/retry/correct transition displayed34thenjaw-relatedrise, matching Decision2. Completion showed decisive findings/limitations. Guided selection reset decisions and displayed teaching prompts                                                  |
| Final build          | Reloaded lab after Mini optimization; real controls/render and console verified. No warning/error messages in exercised lab/case tabs                                                                                                                                                                  |

Screenshots saved in canonical project03Deliverables: 2026-11-30-learning-atlas-context.jpg, anatomy-method-review.jpg, browser-learning-return.jpg, ventilation-desktop-full.jpg and ventilation-mobile-full.jpg; width matrix ventilation-widths.json. Screenshot bytes were JPEG and filenames corrected without changing bytes. Full-page captures preserve full layout; some IAB viewport captures cropped the emulated desktop surface despite correct DOM width, so those are not used to claim page overflow.

During local rebuild, an earlier navigation reused an old cached lesson payload; fresh document reload showed the current completion control, and subsequent final-build checks used fresh documents. This is not reported as a hosted defect. A selector initially assumed tab semantics for mode buttons and an incorrect chart CSS class; actual button semantics/DOM were inspected and final controls/charts asserted.

Public read-only recheck: /api/features: 200, accounts=false; /practice/abg: 404; /pricing: 200, retained old Student Plus. Vercel protected preview remained a sign-in page; normal GitHub login also needed owner authentication. Exact connector project404; dedicated Supabase permission denied. No protected-preview interaction or publication claim.

Earlier atlas GLB503/context-loss/no-WebGL/storage-failure browser evidence remains below; those graphics mechanics were not rewritten. This pass adds pure adapter/codec storage-failure/corrupt/version tests and real cross-tab/reload checks, but does not newly certify every browser's WebGL or memory behavior.

---

# Free-launch browser verification — November 30, 2026

Source 85cf171, local production build, Codex IAB only. Desktop free-access page and
390px phone layout inspected. Direct Start a lesson opens the real airway lesson with
Free label and review disclosure. Retained short-form-premium URL permits guest selection
and Finish/review; one correct answer yields 1/12 and 11 unanswered, with page-only saving
disclosure. Disabled CE organizer states account/database setup is pending, without upsell.
No local app console warnings/errors in these flows. Final pricing widths
320/375/390/430/768/1024/1440/1920 have document scroll width equal to client width.

One navigation was attempted during an intentional server rebuild and hit connection
refusal. The browser cached an internal error page; after restart, a fresh authorized
localhost tab loaded the final build normally. This was test-harness/server sequencing,
not a deployed application outage or security-warning bypass.

Screenshots in canonical 03 Deliverables: 2026-11-30-free-launch-desktop.png and
2026-11-30-free-launch-mobile.png; width evidence: 2026-11-30-free-launch-widths.json.
HTTP suite 251 passes, including no-sales pricing, checkout 410 and new-upload 410 with
accounts unavailable. The 67 isolated SQL-backed account checks include free-user CE
create/edit/export/delete and cross-user manipulation rejection. 343 unit tests/29 files,
format/lint/types/build and production dependency audit 0 pass. No printer, physical-device,
cross-browser, hosted account/backup, live billing or full WCAG/CWV claim.

Protected preview still requires Vercel owner sign-in. Production remains unchanged at
this checkpoint. No production database, customer, charge or renewal was mutated.

---

# Integrated release verification checkpoint — November 30

Candidate branch `release/atlas-learning-experience`, starting at integrated head
`c94c41a`; published main remains `86b5e2f` at this checkpoint. The earlier browser
reports below describe their own revisions and are retained as historical evidence.
They are not automatic proof that the complete new candidate passed the same tests.

Verified source commit `131b02330072cd156a74c21d98b085c9566b7be8`.
Executed `npm ci`, `npm run format:check`, `npm run lint`, `npm run typecheck`,
`npm test` (**322 / 28 files**), `npm run build` (**258 generated pages**),
`npm run test:accounts` (**67 isolated SQL-backed HTTP checks**),
`SMOKE_ORIGIN=http://127.0.0.1:3101 npm run test:public` (**247 checks, 0 failures**),
and `npm audit --omit=dev --audit-level=high` (**0 reported vulnerabilities**).
Exact-source GitHub CI run [103](https://github.com/itspresdavis/lunglearn.com/actions/runs/46546276874)
passed. A temporary local type-check/build overlap caused missing generated `.next/types`;
the sequential rerun passed. No assertions were removed. Install retains the existing
unsupported-ESLint-9 warning. Final evidence-only head is recorded in PR #15.

Executed against the local production build on loopback, with no production writes:

- Homepage direct lesson/atlas/practice links and practice hub lead to real activities.
  Atlas initializes automatically and renders 74 structures; saved lightweight mode is
  respected and explicit loading works. The homepage uses only the static preview.
- Guided module switching begins at the first structure. Next updates the canonical
  structure query; Back restores practice and Forward restores the selected guided step.
  Phone orientation, zoom, isolation and Reset work. Named structure records remain separate.
- Completed five anatomy questions: visual distractor feedback, retry, genuine incorrect
  canvas pick, relationship/function/care concepts, first-response summary and missed review.
  Default selection cannot submit locate questions. Text switch and lightweight mode retain
  feedback/session state. Visual practice does not reveal names through inspector or labels.
- Final phone practice: Space/Enter submits the selected distractor, feedback receives focus.
  Compact model and question controls work without the rejected sticky overlay. Text/restart
  actions are separate touch targets. Eight final width checks show scroll width = client
  width at 320/375/390/430/768/1024/1440/1920 (15px scrollbar allowance).
- Isolated local proxy: first GLB 503 -> useful fallback -> Retry -> 74 ready; no-WebGL ->
  conceptual text question -> correct feedback; actual WEBGL_lose_context after ready ->
  interrupted display -> Retry -> 74 ready. Storage write failure explains that selection
  and preference could not be saved, without crashing. No production failure injection.
- Public exam timer visibly runs 12:00 -> 11:45; pause/submission works. Selected inspiratory
  pressure distractor gets its specific rationale. Delayed-callback/background-expiration
  rules are unit-tested; actual prolonged OS/browser suspension is not certified.
- Existing ABG lab: incorrect guided answer -> feedback -> Restart clears choices and disables
  unanswered submit. Patient asthma page shows diagram, review status and source navigation;
  Questions anchor works. COPD reference sections and sources remain readable. Print button
  exists; an actual printer/PDF export was not exercised in this pass.
- Mobile menu opens; Escape closes it and restores Open navigation focus. Local application
  console warnings/errors: none in exercised flows. Visiting protected Vercel preview produced
  Google One Tap/FedCM provider warnings; those are not LungLearn runtime exceptions.

Preview: https://lunglearncom-git-release-atlas-learning-experience-anlos.vercel.app
reported Ready by Vercel for source 131b023. Browser access redirects to Vercel login;
**preview interaction and production release are unverified/blocked**. Exact project
connector returns404 and CLI is signed out. Dedicated Supabase remains permission-blocked.
No RWN access, schema mutation, customer write, live payment or production load test.

Evidence in canonical `03 Deliverables/`: `2026-11-30-release-home-desktop-final.png`,
`2026-11-30-home-mobile-viewport-final.png`, `2026-11-30-atlas-practice-desktop-full.png`,
`2026-11-30-atlas-practice-mobile-final.png`, `2026-11-30-atlas-{webgl-fallback,context-loss}.png`,
`2026-11-30-atlas-widths-final.json` and build log. Viewport-only desktop images may crop
at the native side-panel width; full-page captures show the complete responsive layout.
Some viewport overrides initially affected a different tab; those stale-width readings were
rejected and all eight final widths were remeasured on the active tab. Exact-label UI queries
that matched both menu dismissers or included select option text were scoped and retested.

Scope: IAB desktop engine with synthetic viewport sizes, not physical phones or native
Safari/Firefox/Android. No full screen-reader/WCAG, CWV, GPU-memory, load/capacity or hosted
backup/recovery claim. CUA's read-only evaluation does not expose the Performance API;
request/download/parse/first-frame marks are implemented, but no invented timing results.
All new clinical content remains source-verified draft material awaiting human review.

---

# Historical account security browser verification — November 30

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
