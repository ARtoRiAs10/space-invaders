# Contributing

```bash
npm ci
npm start          # node server.mjs -> http://localhost:3000 (static + /api/hint)
npm test           # vitest: game logic (VM-loaded classes), hint handler, BDD specs
npm run lint
node benchmarks/bench.mjs
```

- Game classes are plain scripts sharing page globals — keep new cross-file names in `eslint.config.mjs` globals.
- Logic changes: add a unit test in `tests/unit/` loading via `tests/helpers/loadGame.mjs`; player-visible behaviour also gets a scenario in `tests/features/gameplay.feature`.
