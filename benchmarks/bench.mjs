// Micro-benchmarks for the pure game logic (node benchmarks/bench.mjs).
import { validateGameState, ruleBasedTip } from '../server/hint.mjs'

function bench(name, fn, iterations = 100000) {
  const t0 = performance.now()
  let sink = 0
  for (let i = 0; i < iterations; i++) sink += fn(i)?.length ?? 0
  const ms = performance.now() - t0
  console.log(
    `${name}: ${iterations} ops in ${ms.toFixed(1)} ms (${(iterations / (ms / 1000)).toFixed(0)} ops/s, sink=${sink})`,
  )
}

// rectangularCollision (same formula as public/js/util.js, inlined copy for bench independence)
const rect = (a, b) => a.y + a.h >= b.y && a.x + a.w >= b.x && a.x <= b.x + b.w
bench('rectangularCollision', (i) => {
  const hit = rect({ x: i % 100, y: 0, w: 30, h: 30 }, { x: 50, y: 10, w: 30, h: 30 })
  return hit ? 'hit' : 'miss'
})
bench('validateGameState', (i) =>
  JSON.stringify(validateGameState({ score: i, lives: 3, wave: 2, invadersRemaining: 40 })),
)
bench('ruleBasedTip', (i) =>
  ruleBasedTip({ lives: (i % 3) + 1, invadersRemaining: 30, wave: 2, score: i }),
)
