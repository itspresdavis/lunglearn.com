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
