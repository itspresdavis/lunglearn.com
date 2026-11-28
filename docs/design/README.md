# Visual specification

The home concept uses a white canvas, navy ink (#112d40), teal actions
(#216a70), thin rules, Source Serif headings, and IBM Plex Sans interface text.
The homepage consists of a split editorial introduction and atlas image, an
open three-column resource directory, and a compact footer. No metrics,
testimonials, accreditation claims, or reviews are invented.

Responsive behavior: columns stack at 900px; navigation becomes a keyboard-
accessible menu; actions wrap without clipping. Focus indicators remain visible.
Dark mode preserves the hierarchy with dark surfaces and light text.

Concept source: built-in image generation, 2026-11-28. Prompt: a complete,
compact Lung Learn homepage with the headline “Respiratory care, understood.”,
nav Study / Practice / Career, atlas and lesson actions, resource directory,
white/navy/teal editorial medical typography, and compact independent-education
footer. The generated anatomical illustration is a layout reference only.

Implementation exception: `public/anatomy/thoracic-preview.png` is a browser
capture of the actual BodyParts3D GLB in the application's atlas. It intentionally
replaces the generated illustrative anatomy. Attribution and source details are
in `public/anatomy/ATTRIBUTION.txt`. The homepage loads this static image, not the
8 MB model or Three.js; the interactive model loads on the atlas route.
