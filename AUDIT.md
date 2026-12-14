# Audit — space-invaders (production-grade upgrade)

Per SKILL.md (local, gitignored, not committed). Assumptions: public
deployable game; vanilla-JS architecture preserved (no framework rewrite);
**Vercel** deployment per maintainer (static `public/` + `/api/hint`
function); OpenRouter free models used only for the optional Tip feature
(rule-based fallback needs no key); GPL-3.0-only per maintainer (was
Apache-2.0 text with package.json claiming ISC — three-way mismatch).

## Detected type(s) (Phase 0, evidence)

| Type                            | Evidence                                                                                                                              |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Web app (browser game, primary) | `public/index.html` + canvas game loop in `public/index.js` (491 lines), classes in `public/js/classes/`, `serve public` start script |
| (no backend originally)         | static-only; audio via Howler, animation via GSAP — both from CDN                                                                     |

## Baseline (before)

- Deploy payload `public/` = **27,780,046 bytes**, of which `backgroundMusic.wav` alone was 27,344,014 bytes (~155 s stereo WAV)
- Tests 0, lint none, lockfile none, no CI, no `type: module`/build
- `index.html` was an HTML **fragment** (no doctype/head/meta/title); start/restart controls were clickable `<div>`s
- `scoreEl.innerHTML = score` in 3 places (numeric only — low risk, still fixed)
- GSAP/Howler from cdnjs **with** SRI hashes (good) but runtime third-party dependency + no CSP possible

## Findings & fixes

### P0/P1

1. **27 MB audio in git/deploy** → transcoded to 128 kbps MP3 (2.48 MB, verified SRI-equivalent content by re-encode with ffmpeg), WAV removed from tree. Payload 27.78 MB → 3.09 MB (**−88.9%**). Git history still contains the WAV (no history rewrite without approval — noted for the owner; `git filter-repo` would be needed to purge).
2. **CDN runtime code** → GSAP 3.9.1 + Howler 2.2.3 vendored to `public/vendor/` with hashes **verified against the page's original SRI values**; strict CSP (`script-src 'self'`) now possible via `vercel.json`/`server.mjs`.
3. **No tests for game logic** → Vitest harness loading the real script-tag classes in a VM (per-file, so coverage maps): collision edges, projectile/particle motion, grid formation, score label. 17 tests incl. BDD scenarios; ~56% line coverage of loaded sources (index.js game loop itself is not unit-covered — it needs a DOM/canvas).
4. **Accessibility**: div-buttons → real `<button>`s, canvas `aria-label` with controls, hint output `aria-live`, document title/meta. (Motion-heavy game; no reduced-motion mode added.)
5. **`innerHTML` score writes** → `textContent`.
6. **No deployment config for Vercel** → `vercel.json` (outputDirectory `public`, CSP/nosniff/DENY/referrer/permissions headers, immutable vendor caching), `api/hint.mjs` function, root `server.mjs` zero-dep local/Docker parity server with `/healthz`.
7. Optional AI Tip feature uses **OpenRouter free models server-side** with a rule-based fallback (works with no key); game state validated/clamped server-side, tip sanitised (markdown stripped, ≤240 chars), `textContent` rendering only.

### P2

8. Licence mismatch (Apache file / ISC package.json / none in README) → GPL-3.0-only everywhere (maintainer choice; asset provenance for sprites/music is unverified — see SECURITY.md).
9. `PowerUp` class hides inside `Bomb.js` — left in place (working), documented by ESLint globals.

## OWASP: see SECURITY.md. Headlines: A03 (no HTML injection sinks left), A08 (vendored pinned libs, no CDN), A05 (headers), A10 (hint endpoint fixed-host, no user URL).

## Not done / needs human

- Connect repo to Vercel (Git import) and set `OPENROUTER_API_KEY` in Vercel env if the AI tip should use a model; rules fallback works without it.
- Confirm rights to the bundled sprites/music before public distribution under GPL-3.0.
- Purge the 27 MB WAV from git history (`git filter-repo`) if desired — not done without approval (history rewrite).
- Game-loop integration test in a real browser (Playwright) — out of scope here; logic classes are VM-tested.

## Gates

lint ok | tests 17/17 | server smoke ok (/healthz, /, mp3 200, hint rules 200) | audit 0 | payload −88.9%
