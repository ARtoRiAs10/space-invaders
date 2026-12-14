# Benchmarks — before → after

Method: before = untouched tree measured in-place (`du -sb public`, file sizes, `npm run` absence). After = same tree post-upgrade: payload re-measured, `vitest --coverage`, `benchmarks/bench.mjs` (100k-op medians of the pure logic, this Codespace CPU — indicative, not a lab result).

| Metric                     | Before                      | After                                       | Change            |
| -------------------------- | --------------------------- | ------------------------------------------- | ----------------- |
| Deploy payload (`public/`) | 27,780,046 B                | **3,090,354 B**                             | **−88.9%**        |
| Largest asset              | backgroundMusic.wav 27.3 MB | backgroundMusic.mp3 2.48 MB (128 kbps)      | −91% for the file |
| Tests                      | 0                           | **17 passed** (unit 8, hint 5, BDD 4)       | +17               |
| Coverage (loaded sources)  | n/a                         | **55.7% lines** (util.js 100%)              | measured          |
| Lint                       | none                        | ESLint clean                                | gate added        |
| Runtime external scripts   | 2 CDNs                      | **0** (vendored, SRI-verified)              | −100%             |
| Security headers           | 0                           | **5** (CSP etc. via vercel.json/server.mjs) | +5                |
| `rectangularCollision`     | —                           | ~8–17M ops/s across runs (100k in 6–12 ms)               | measured          |
| `validateGameState`        | —                           | ~2.7M ops/s (100k in 37 ms)                 | measured          |
| `ruleBasedTip`             | —                           | ~37.9M ops/s (100k in 2.6 ms)               | measured          |

Unaffected-by-design: gameplay FPS (canvas loop untouched), bundle JS game code (~20 kB, unchanged logic).
