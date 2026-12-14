# Space Invaders (JavaScript)

The classic arcade game in vanilla JS + Canvas: blast the invading
fleet, dodge bombs, grab power-ups, chase the high score.
**Deploy-ready on Vercel** (static site + optional AI-tip function).
**GPL-3.0-only.**

## Play / run locally

```bash
npm ci
npm start        # http://localhost:3000  (static game + /api/hint)
npm test         # 17 tests: game logic, hint handler, BDD scenarios
```

Controls: **A/D or ←/→** move, **Space** shoot. The 💡 Tip button asks
for a hint — via a free OpenRouter model when `OPENROUTER_API_KEY` is set
server-side, otherwise a built-in rule-based tip (no key needed).

## Deploy on Vercel

1. Import this repo in Vercel (framework preset: **Other**; output
   directory is already `public/` in `vercel.json`).
2. Optional: set `OPENROUTER_API_KEY` (and optionally
   `OPENROUTER_MODEL`/`OPENROUTER_FALLBACKS`, free models) in project env
   vars for AI tips. Without it, tips use local rules.
3. Deploy — `api/hint.mjs` becomes the `/api/hint` function; strict
   security headers + immutable vendor caching are preconfigured.

Local/Docker parity: `node server.mjs` serves the same site + API.

## Benchmark results — see [BENCHMARKS.md](BENCHMARKS.md)

| Metric                         | Before             | After                                          | Improvement            |
| ------------------------------ | ------------------ | ---------------------------------------------- | ---------------------- |
| Deploy payload (`public/`)     | 27.78 MB           | **3.09 MB**                                    | **−88.9%** (WAV→MP3)   |
| Tests                          | 0                  | **17 passed**                                  | +17                    |
| Coverage (loaded game sources) | n/a                | **55.7% lines** (util.js 100%)                 | measured               |
| Runtime CDN dependencies       | GSAP + Howler CDNs | **0** (vendored, hash-verified)                | −100%                  |
| Security headers               | 0                  | **5** (CSP/nosniff/DENY/…)                     | +5                     |
| Lint                           | none               | ESLint clean                                   | gate added             |
| `npm audit`                    | —                  | **0**                                          | held                   |
| Pure-logic speed               | —                  | collision ≈8–17M ops/s, tip rules ≈37.9M ops/s | measured (`bench.mjs`) |

## What improved (X improved Y by doing Z)

| X (before)                                 | Improved Y (after)                          | By doing Z                                                                                      |
| ------------------------------------------ | ------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| 27 MB WAV in git + deploy                  | 3.09 MB total payload                       | Transcoding `backgroundMusic.wav` → 128 kbps MP3 with ffmpeg                                    |
| CDN-loaded GSAP/Howler                     | Self-hosted, CSP-compatible                 | Vendoring both libs and verifying SHA-512 against the original SRI hashes                       |
| Fragment HTML, div-buttons                 | Valid document, keyboard-focusable controls | Proper doctype/head/meta, semantic `<button>`s, canvas aria-label, `aria-live` tip region       |
| Score via `innerHTML` (×3)                 | Text-only rendering                         | `textContent` writes; AI tip sanitised + capped server-side                                     |
| 0 tests, logic only reachable in a browser | 17 tests over the real classes              | VM harness (`tests/helpers/loadGame.mjs`) loading the actual script-tag classes + BDD scenarios |
| No deploy config                           | Vercel-ready (static + function + headers)  | `vercel.json`, `api/hint.mjs`, zero-dep `server.mjs` fallback                                   |

## Security

OWASP checklist in [SECURITY.md](SECURITY.md): vendored pinned libraries,
strict CSP, no secrets in the static bundle (OpenRouter key server-side
only), validated hint inputs. Note: sprite/music asset licences in
`public/img|audio` are unverified — GPL-3.0 covers the code; confirm asset
rights before redistributing, and see AUDIT.md on purging the WAV from
git history if desired.

## Layout

```
public/            game (index.html/js, audio.js, js/classes/*, vendor/, img/, audio/)
server/hint.mjs    tip logic: validate → OpenRouter free (optional) → rule fallback
server.mjs         local/Docker static+API server
api/hint.mjs       Vercel function adapter
tests/             VM-loaded logic tests, hint tests, BDD specs
benchmarks/        bench.mjs (pure-logic micro-benchmarks)
```

Docs: [AUDIT.md](AUDIT.md) · [BENCHMARKS.md](BENCHMARKS.md) ·
[SECURITY.md](SECURITY.md) · [CHANGELOG.md](CHANGELOG.md) ·
[CONTRIBUTING.md](CONTRIBUTING.md) · GPL-3.0-only.
