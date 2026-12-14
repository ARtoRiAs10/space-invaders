import { readFileSync } from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const FILES = [
  'public/js/util.js',
  'public/js/classes/Player.js',
  'public/js/classes/Projectile.js',
  'public/js/classes/Particle.js',
  'public/js/classes/InvaderProjectile.js',
  'public/js/classes/Invader.js',
  'public/js/classes/Grid.js',
  'public/js/classes/Bomb.js',
]

export function loadGame() {
  const ctxStub = new Proxy(
    {},
    { get: (_t, p) => (typeof p === 'string' ? () => {} : undefined), set: () => true },
  )
  const parentDiv = {
    children: [],
    appendChild(el) {
      this.children.push(el)
    },
    removeChild(el) {
      this.children = this.children.filter((c) => c !== el)
    },
  }
  const sandbox = {
    console,
    Math,
    canvas: { width: 1024, height: 576 },
    c: ctxStub,
    particles: [],
    gsap: {
      to: (target, vars) => {
        if (vars?.onComplete) vars.onComplete()
      },
    },
    Image: class {
      constructor() {
        this.width = 64
        this.height = 64
        queueMicrotask(() => this.onload?.())
      }
    },
    document: {
      createElement: () => ({ style: {}, innerHTML: '', textContent: '' }),
      querySelector: (sel) => (sel === '#parentDiv' ? parentDiv : null),
    },
  }
  sandbox.globalThis = sandbox
  vm.createContext(sandbox)
  // Run each file as its own script (real filename) so v8 coverage maps
  // back to the source files; lexical class bindings persist per-context.
  for (const f of FILES) {
    vm.runInContext(readFileSync(path.join(ROOT, f), 'utf8'), sandbox, {
      filename: path.join(ROOT, f),
    })
  }
  vm.runInContext(
    'globalThis.__game = { randomBetween, rectangularCollision, createParticles, Player, Projectile, Particle, InvaderProjectile, Invader, Grid, Bomb, createScoreLabel };',
    sandbox,
  )
  return { game: sandbox.__game, sandbox, parentDiv }
}
