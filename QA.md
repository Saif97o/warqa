# Warqa verification · 2026-12-28

Local checks on headless Chromium, with synthetic images only.

- Clean npm ci, type check, layout unit tests and Vite build passed. A build with GITHUB_REPOSITORY=saifiv/warqa emitted /warqa/assets/ paths. A relative-path web build and embedded HTML were exercised.
- Viewport overflow checks at 320, 360, 390, 768, 900, 1024 and 1440 CSS pixels in Arabic and English. Visual review of phone and desktop layouts. Automated axe check returned no violations on the two tested initial views. This is not a WCAG certification.
- File selection, simulated camera file input, drop, paste, malformed image, add, remove, replace, swap, reorder, corner adjustment, rotation, crop, theme and language switching, help, settings, pagination and zoom were exercised.
- Generated DOCX archive integrity and XML parsed. Ten image extents matched 85.6 × 53.98 mm. Print invocation intercepted, then Chromium print CSS rendered as PDF. All pages and Ctrl+P produced 8 + 2 images. Selecting page two alone produced 2.
- Local mobile Lighthouse against Vite preview scored 99 performance, 100 accessibility, 100 best practices and 100 SEO in the final run. Earlier tests on an uncompressed Python server measured 93–94 performance. Host configuration and devices affect scores.
- No remote deployment, GitHub Actions run, physical printer or camera, Microsoft Word desktop, Safari or Firefox test. Verify final scale on each printer. The crop algorithm requires sufficient contrast and user review.

## Document scanner update

Seven synthetic Chromium fixtures were checked with the detector enabled. Four single-card scenes (dark and light backgrounds, quarter-turn and oblique rotation) were cropped. A pair of cards, blank image and ellipse retained the full frame for review. The editor preview changed when enhancement was toggled. No real identification documents were tested. Scores above describe the initial release.
