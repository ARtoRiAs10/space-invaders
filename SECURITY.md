# Security — OWASP checklist

| #                          | Risk                                                                                                                                                                                     | Status |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| A01 Broken Access Control  | N/A-ish: public single-page game, no accounts/data. ⚠️ The optional `/api/hint` endpoint can be called by anyone — it spends only free-tier quota; add platform rate-limiting if abused. |
| A02 Cryptographic Failures | ✅ OpenRouter key (if set) is server-side env only, never in the static bundle; HTTPS via Vercel.                                                                                        |
| A03 Injection              | ✅ Score writes use `textContent` (no innerHTML sinks); AI tip is sanitised (markdown stripped, capped) and rendered as text; game state validated/clamped server-side.                  |
| A04 Insecure Design        | ✅ Bounded hint requests (100 kB body cap locally, timeouts), payload caps on state values.                                                                                              |
| A05 Misconfiguration       | ✅ Strict CSP (`script-src 'self'`), nosniff, DENY framing, no-referrer, camera/mic/geo disabled via Permissions-Policy.                                                                 |
| A06 Vulnerable Components  | ✅ GSAP/Howler vendored at pinned versions verified against the original SRI hashes; `npm audit` 0; Dependabot.                                                                          |
| A07 Auth Failures          | N/A — no authentication exists.                                                                                                                                                          |
| A08 Integrity Failures     | ✅ No runtime CDN code; vendored files hash-verified at import time; lockfile committed.                                                                                                 |
| A09 Logging & Monitoring   | ✅ No secrets/PII logged; generic error messages.                                                                                                                                        |
| A10 SSRF                   | ✅ Hint endpoint calls only the fixed OpenRouter host; no user-supplied URLs are fetched by any server code (the old game had no server fetch at all).                                   |

## Asset provenance

Sprites/music in `public/img` and `public/audio` were in the repo from the
original commit; their licences are **unverified**. GPL-3.0 in this repo
covers the code; confirm asset rights before redistributing.
