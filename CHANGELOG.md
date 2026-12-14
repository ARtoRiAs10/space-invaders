# Changelog

## [1.0.0] — production-grade upgrade

### Changed

- backgroundMusic.wav (27 MB) transcoded to MP3 (2.4 MB); payload −88.9%
- GSAP/Howler vendored locally (SRI-verified) — no CDN at runtime; proper HTML document, semantic buttons, canvas a11y labels
- Licence corrected to GPL-3.0-only (was Apache text + ISC in package.json)

### Added

- Optional Tip feature: `/api/hint` (OpenRouter free models server-side, rule-based fallback) + UI button
- Vercel config (`vercel.json`, `api/hint.mjs`), zero-dep `server.mjs`, Dockerfile-ready static serving
- 17 tests (VM-loaded game logic, hint handler, BDD scenarios), ESLint, lockfile, CI, Dependabot
- Docs: AUDIT.md, BENCHMARKS.md, SECURITY.md

### Fixed

- `innerHTML` score writes → `textContent`; missing document structure
