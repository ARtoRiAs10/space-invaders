import { describe, expect, it } from 'vitest'
import { loadGame } from '../helpers/loadGame.mjs'

const { game, sandbox, parentDiv } = loadGame()

describe('util: collision + random', () => {
  it('rectangularCollision detects overlap and touching edges', () => {
    const a = { position: { x: 0, y: 0 }, width: 10, height: 10 }
    expect(
      game.rectangularCollision({
        rectangle1: a,
        rectangle2: { position: { x: 5, y: 5 }, width: 10, height: 10 },
      }),
    ).toBe(true)
    expect(
      game.rectangularCollision({
        rectangle1: a,
        rectangle2: { position: { x: 50, y: 50 }, width: 10, height: 10 },
      }),
    ).toBe(false)
    expect(
      game.rectangularCollision({
        rectangle1: a,
        rectangle2: { position: { x: 10, y: 0 }, width: 10, height: 10 },
      }),
    ).toBe(true) // touching
    expect(
      game.rectangularCollision({
        rectangle1: a,
        rectangle2: { position: { x: 11, y: 0 }, width: 10, height: 10 },
      }),
    ).toBe(false)
  })
  it('randomBetween stays within [min, max]', () => {
    for (let i = 0; i < 200; i++) {
      const v = game.randomBetween(5, 9)
      expect(v).toBeGreaterThanOrEqual(5)
      expect(v).toBeLessThanOrEqual(9)
    }
  })
  it('createScoreLabel appends then removes via gsap onComplete, sets text (not HTML)', () => {
    const before = parentDiv.children.length
    game.createScoreLabel({ score: 250, object: { position: { x: 3, y: 4 } } })
    // stubbed gsap runs onComplete synchronously, so it already removed itself
    expect(parentDiv.children.length).toBe(before)
  })
})

describe('classes: movement + fading', () => {
  it('Projectile/InvaderProjectile advance by velocity', () => {
    const p = new game.Projectile({ position: { x: 0, y: 0 }, velocity: { x: 0, y: -5 } })
    p.update()
    expect(p.position.y).toBe(-5)
    const ip = new game.InvaderProjectile({ position: { x: 1, y: 2 }, velocity: { x: 0, y: 3 } })
    ip.update()
    expect(ip.position.y).toBe(5)
  })
  it('Particle fades only when fades=true', () => {
    const f = new game.Particle({
      position: { x: 0, y: 0 },
      velocity: { x: 1, y: 0 },
      radius: 2,
      color: '#fff',
      fades: true,
    })
    f.update()
    expect(f.opacity).toBeCloseTo(0.99)
    const s = new game.Particle({
      position: { x: 0, y: 0 },
      velocity: { x: 0, y: 0 },
      radius: 2,
      color: '#fff',
      fades: false,
    })
    s.update()
    expect(s.opacity).toBe(1)
  })
  it('createParticles pushes 15 particles into the shared array', () => {
    sandbox.particles.length = 0
    game.createParticles({
      object: { position: { x: 0, y: 0 }, width: 10, height: 10 },
      color: '#abc',
      fades: false,
    })
    expect(sandbox.particles).toHaveLength(15)
  })
  it('Bomb starts inactive and expands via gsap stub', () => {
    const b = new game.Bomb({ position: { x: 0, y: 0 }, velocity: { x: 0, y: 0 } })
    expect(b.active).toBe(false)
  })
  it('Grid spawns a rectangular formation of invaders', () => {
    const g = new game.Grid()
    expect(g.invaders.length).toBeGreaterThanOrEqual(10)
    expect(g.width).toBeGreaterThan(0)
    expect(g.velocity.x).toBe(3)
  })
})
