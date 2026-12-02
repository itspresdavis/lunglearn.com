# Educational video source register

Reviewed December 2, 2026 against main `1379d254dc2566bbf7f544ca7cba5e196829edf3` and [PR #31](https://github.com/itspresdavis/lunglearn.com/pull/31) at `70e73e468d5fee223fdd47d523e3a226824abdc1`.

| Source records | Original upload verified | Qualified review recorded | Currently embedded |
| --- | --- | --- | --- |
| 0 | 0 | 0 | 0 |

Main has no educational video catalog. PR #31 has an empty `educationalVideos` array. Its fixture records exist solely to test the publication gate and player markup. No curator has supplied a video record, verified the original upload or documented qualified approval for a video in this candidate.

The PR proposes placement within an existing lesson, creator attribution, a direct source link, and an opt-in `youtube-nocookie.com` iframe with autoplay disabled. Loading the iframe still connects to YouTube. The code checks review and embedding-availability dates before rendering on the server. On an already-open lesson, an expired video loses its player when the client checks the date, while the server-rendered annotation and source links remain until the lesson refreshes. Establish the expected behavior for cached lesson markup and existing tabs before allowing the first real record. An isolated run of `npm test -- tests/video-catalog.test.ts tests/educational-video.test.tsx tests/video-integration.test.tsx` passed all 16 tests at the PR head. These tests cover catalog eligibility, markup and configuration. Real playback and browser network behavior remain unverified.

For the first candidate, record its video ID, title, creator and channel, original URL and upload date, intended audience, learning objective and placement, captions, commercial disclosures, limitations, full viewing and availability checks, and qualified approval tied to the reviewed version. Verify that the page makes no YouTube requests before an explicit action, that playback controls and attribution stay usable, and that a blocked or unavailable embed leaves the lesson and its source link usable. The release candidate keeps the existing first-party lessons and links without loading a video service.
