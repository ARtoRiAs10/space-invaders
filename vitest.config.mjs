import { defineConfig } from 'vitest/config';
export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.{js,mjs}'],
    coverage: { provider: 'v8', reporter: ['text', 'json-summary'], include: ['server/**', 'public/js/**', 'public/audio.js'] },
  },
});
