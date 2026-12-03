# Advertising readiness — December 3, 2026

The publishing inventory contains 18 indexable career articles under
`/explore` that can be considered for individual review. Zero paths have
advertising approval. No provider, publisher ID, consent manager, script, ad
slot or `ads.txt` is configured. Production delivery stays disabled by
`AD_DELIVERY_ENABLED` and an empty approved-path set.

The network-free mock evaluates a single reading-break placement. Tests
exercise disabled delivery, approval and provider configuration, preview and
automation, print, unknown or revoked consent, restored or client navigation,
and sensitive paths. A positive result is a fixture value in a test. The
mock has no DOM access, identifier, network capability or application call
site. Sampled public Chromium views make no third-party requests. This does
not verify isolation after a real provider script runs.

## Owner application and release gates

1. Review ownership, public contact and editorial correction channels,
   original material, clear navigation and working source links. Select only
   individually reviewed non-sensitive articles with meaningful original
   content. Keep patient, search, input, active assessment, private, admin,
   editorial and print views ad-free. [Site quality](https://support.google.com/adsense/answer/7299563) ·
   [Publisher policies](https://support.google.com/publisherpolicies/answer/10502938)
2. Confirm applicable privacy, minor-audience and consent requirements.
   Never use health information, search terms, study behavior, course
   performance or patient URLs for ad targeting. Obtain the appropriate
   certified CMP with TCF where required and test denied/revoked consent.
   [Personalized advertising policy](https://support.google.com/publisherpolicies/answer/15101728) ·
   [Google consent requirements](https://support.google.com/adsense/answer/13554116)
3. The owner can configure site verification and request review using the
   account-provided method. Publish an `ads.txt` entry only from the actual
   authorized owner account. Validate formatting, root response and crawler
   access. Wait for the actual site status from the provider.
   [Connect a site](https://support.google.com/adsense/answer/7584263) ·
   [ads.txt guide](https://support.google.com/adsense/answer/12171612) ·
   [Site status](https://support.google.com/adsense/answer/12170222)
4. Before any real integration, prove document-level isolation. Observe actual
   outgoing requests on eligible-to-excluded navigation, back/forward cache,
   prefetch, restored tabs, query strings and consent revocation. Preserve a
   clean reading layout with no fill. Keep all scripts and identifiers out of
   excluded document contexts, including if a video or ad fails.
5. Require explicit owner approval, the actual provider decision, verified
   consent and an observed network isolation test before delivery. Exercise the
   kill switch independently of education. Until a runtime provider exists,
   the disable check is the source flag, the empty approval set and the absence
   of a loader. Roll back any future loader to this ad-free revision if isolate
   or revocation checks fail.

The seven Google references were retrieved and reviewed December 3, 2026.
Provider approval, eligible impressions, real consent, production isolation,
payments and revenue remain unverified. No publisher application was submitted.
