# Educational video source register

Updated December 3, 2026. Reconciled [PR #31](https://github.com/itspresdavis/lunglearn.com/pull/31) at `70e73e468d5fee223fdd47d523e3a226824abdc1` against the first readiness candidate `1ef6224`. The PR contained a working proposal and an empty public catalog. Its original isolated test run passed 16 tests in December 2 verification.

| Editorial state | Count |
| --- | ---: |
| Discovered | 28 |
| Metadata verification complete | 0 |
| Fully viewed | 0 |
| Qualified review requested after full viewing | 0 |
| Qualified approval recorded | 0 |
| Public embeds | 0 |

The [candidate registry](../../src/content/educational-video-candidates.ts) holds one exact video ID per record, indexed upload title and date, displayed publisher or uploader, discovery date, topic, audience, and screening notes. Two entries have a confirmed channel ID from the [official Khan Academy India English channel](https://www.youtube.com/channel/UCg4BkaHyyE_4-RvEMJ2PTtA). The [NHLBI Lung Health Videos page](https://www.nhlbi.nih.gov/health-topics/education-and-awareness/lung-health/videos) contains six exact matching iframe IDs, including `dXHkCDohf70` for *How Breathing Works*. The other records were discovered through indexed YouTube watch metadata and available publisher pages. Device and oxygen educational sources include the [American Lung Association inhaler library](https://www.lung.org/lung-health-diseases/lung-disease-lookup/asthma/treatment/devices) and its [oxygen therapy collection](https://www.lung.org/lung-health-diseases/lung-procedures-and-tests/oxygen-therapy/). The registry can be viewed through `/admin/editorial/videos` by the existing editorial roles.

Direct YouTube watch, playlist, and oEmbed requests were denied by the workspace network. No complete video was watched and no timestamps, claims, captions, permissions, current playback or clinical approval were inferred from an index or host page. Other canonical channel IDs, audio languages where unconfirmed, all durations, caption checks, and independent embed availability remain open. Some ALA instructional videos have disclosed sponsorship. Older equipment videos and third-party clinician videos remain screening candidates until their applicability, presenter credentials, and current guidance are checked. No copyrighted video, thumbnail or transcript was copied.

## First proposed placement

`dXHkCDohf70` is proposed after `quiet-breath-pressure-gradient` in `cardiopulmonary/mechanics-of-breathing`. The existing lesson and first-party figure carry the educational material on their own. The candidate ID and title do not appear in the student-facing lesson or pass the public endpoint. No public video announcement is shown while content awaits approval.

## Activation and withdrawal

A qualified reviewer must watch the full video and record time-coded claim checks, authoritative corroboration, creator attribution, commercial disclosures, caption availability, and a signed approval covering the exact reviewed snapshot and original lesson version. Record the authoritative publication and channel IDs and test current embedding on the origin before moving a reviewed record into the separate production catalog. A permanent embed link is never inferred from an organization's iframe alone. The public gate also requires a published lesson, the exact stable block, and current video, lesson, and availability dates. Date boundaries use UTC. The review expires at the start of its due date. Availability expires at the end of its recorded date.

A cached lesson may contain a placement identifier. An uncached first-party endpoint independently rechecks the production catalog, lesson version, stable block, and approval before returning the video metadata for up to 60 seconds. An open foreground lesson refreshes at around 30 seconds and on focus. The expiration timer removes the iframe, annotation, and links when the lease ends. Browser background suspension can defer client timers until the browser resumes. The endpoint never fetches YouTube on behalf of the learner. The player checks the endpoint again on activation, then uses the official privacy-enhanced embed with a 200 × 200 px minimum, a cross-origin origin-only referrer, native controls, a disconnect action, and a separate source link. [YouTube player requirements](https://developers.google.com/youtube/terms/required-minimum-functionality), [YouTube embed parameters](https://developers.google.com/youtube/player_parameters).

For emergency withdrawal, mark the item withdrawn or archive it in the production catalog and deploy the source change to the canonical production alias. Confirm the uncached endpoint returns an empty `404` for the recorded placement and purge or revalidate affected documents where supported. Once the new deployment serves the endpoint, a running foreground renderer removes the supplement within the existing 60-second lease. Deployment propagation, background browser timers, externally opened links, and retired preview deployments fall outside that window. Verify archived status is present before rolling back unrelated releases. There are no active public embeds to withdraw today.

## Verification

`npm test -- tests/video-catalog.test.tsx` passed 12 tests. The cases cover the public catalog boundary, review snapshot changes, approved lesson version and block placement, UTC deadlines, cache headers, and the empty production response. A Chromium and Playwright run mounted the real player in an isolated local fixture using an intercepted first-party lease and an intercepted blocked frame. It observed zero YouTube requests before activation, keyboard load and focus restoration, a 200 × 200 px minimum, the origin-only referrer, the source-link fallback, layout-driven iframe teardown, and removal of the annotation, links, and frame after withdrawal or expiry. The lesson remained readable in each state. Actual YouTube playback, native captions, fullscreen exit, and region-specific behavior remain unverified until an approved record and an authorized playback test are available.
