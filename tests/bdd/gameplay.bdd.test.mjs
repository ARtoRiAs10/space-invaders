/** Executable BDD specs mirroring tests/features/gameplay.feature. */
import { describe, expect, it, vi } from 'vitest'
import { loadGame } from '../helpers/loadGame.mjs'
// @ts-ignore plain ESM server module
import { handleHint } from '../../server/hint.mjs'

const { game } = loadGame()

describe('Feature: Space Invaders gameplay logic', () => {
  it('Scenario: Player projectile moves upward', () => {
    const p = new game.Projectile({ position: { x: 10, y: 20 }, velocity: { x: 0, y: -7 } })
    p.update()
    expect(p.position.y).toBe(13)
  })
  it('Scenario: Invader projectile moves downward', () => {
    const p = new game.InvaderProjectile({ position: { x: 0, y: 0 }, velocity: { x: 0, y: 4 } })
    p.update()
    expect(p.position.y).toBe(4)
  })
  it('Scenario: Fading particles lose opacity', () => {
    const p = new game.Particle({
      position: { x: 0, y: 0 },
      velocity: { x: 0, y: 0 },
      radius: 2,
      color: '#fff',
      fades: true,
    })
    p.update()
    expect(p.opacity).toBeLessThan(1)
  })
  it('Scenario: A player tip is available without an AI key', async () => {
    const noModel = vi.fn(async () => null)
    const r = await handleHint({ score: 10, lives: 1, wave: 1, invadersRemaining: 12 }, noModel)
    expect(r.status).toBe(200)
    expect(r.json.source).toBe('rules')
    expect(r.json.tip).toMatch(/one life/i)
  })
})
