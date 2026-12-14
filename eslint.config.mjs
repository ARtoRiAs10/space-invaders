import js from '@eslint/js';
export default [
  { ignores: ['node_modules', 'dist', 'coverage', 'public/vendor/**'] },
  js.configs.recommended,
  {
    files: ['public/**/*.js'],
    languageOptions: { ecmaVersion: 2022, globals: {
      window: 'readonly', document: 'readonly', navigator: 'readonly', console: 'readonly',
      gsap: 'readonly', Howl: 'readonly', Howler: 'readonly', Image: 'readonly',
      setTimeout: 'readonly', requestAnimationFrame: 'readonly', addEventListener: 'readonly',
      fetch: 'readonly', performance: 'readonly', PowerUp: 'readonly',
      // Cross-file script globals (classes/utils share the page scope):
      Player: 'readonly', Projectile: 'readonly', Particle: 'readonly',
      InvaderProjectile: 'readonly', Invader: 'readonly', Grid: 'readonly', Bomb: 'readonly',
      audio: 'readonly', randomBetween: 'readonly', createScoreLabel: 'readonly',
      rectangularCollision: 'readonly', createParticles: 'readonly',
      c: 'writable', canvas: 'writable', particles: 'writable',
      player: 'writable', projectiles: 'writable', grids: 'writable',
      invaderProjectiles: 'writable', bombs: 'writable', powerUps: 'writable',
    } },
    rules: { 'no-unused-vars': ['warn', { varsIgnorePattern: '^(_|Player$|Projectile$|Particle$|InvaderProjectile$|Invader$|Grid$|Bomb$|PowerUp$|randomBetween$|createScoreLabel$|rectangularCollision$|createParticles$|audio$)' }] },
  },
  {
    files: ['server.mjs', 'server/**/*.mjs', 'api/**/*.mjs', 'tests/**/*.mjs', 'benchmarks/**/*.mjs', 'vitest.config.mjs'],
    languageOptions: { globals: { process: 'readonly', console: 'readonly', URL: 'readonly', Buffer: 'readonly', setTimeout: 'readonly', fetch: 'readonly', AbortSignal: 'readonly', queueMicrotask: 'readonly', performance: 'readonly' } },
  },
  {
    files: ['tests/**/*.test.js'],
    languageOptions: { globals: { describe: 'readonly', it: 'readonly', expect: 'readonly', vi: 'readonly' } },
  },
];
