import { describe, expect, it, vi } from 'vitest'
import { handleHint, ruleBasedTip, validateGameState } from '../../server/hint.mjs'

describe('validateGameState', () => {
  it('clamps hostile/out-of-range values into safe bounds', () => {
    expect(validateGameState({ score: -5, lives: 99, wave: 0, invadersRemaining: 99999 })).toEqual({
      score: 0,
      lives: 5,
      wave: 1,
      invadersRemaining: 500,
    })
    expect(() => validateGameState(null)).toThrow()
    expect(() => validateGameState('x')).toThrow()
  })
})

describe('ruleBasedTip', () => {
  it('prioritises low lives, then wave size, then wave number', () => {
    expect(ruleBasedTip({ lives: 1, invadersRemaining: 50, wave: 9, score: 0 })).toMatch(/One life/)
    expect(ruleBasedTip({ lives: 3, invadersRemaining: 50, wave: 1, score: 0 })).toMatch(
      /formation/,
    )
    expect(ruleBasedTip({ lives: 3, invadersRemaining: 3, wave: 5, score: 0 })).toMatch(
      /Later waves/,
    )
  })
})

describe('handleHint', () => {
  it('400s on non-object bodies', async () => {
    expect((await handleHint(null)).status).toBe(400)
    expect((await handleHint([1, 2])).status).toBe(400)
  })
  it('uses AI tip when the model returns one (sanitised + capped)', async () => {
    const r = await handleHint(
      { score: 1, lives: 3, wave: 1, invadersRemaining: 5 },
      vi.fn(async () => '**Dodge**  and   shoot the lowest `invader`!'),
    )
    expect(r.json.source).toBe('ai')
    expect(r.json.tip).not.toMatch(/[*_`]/)
    expect(r.json.tip.length).toBeLessThanOrEqual(240)
  })
  it('falls back to rules when the model throws or returns null', async () => {
    const boom = await handleHint(
      { lives: 2, invadersRemaining: 2, wave: 1, score: 0 },
      vi.fn(async () => {
        throw new Error('down')
      }),
    )
    expect(boom.json.source).toBe('rules')
  })
})
