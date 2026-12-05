import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: './',
  // 계정 API는 `npx wrangler dev`(8787)로 넘긴다 (docs/DEPLOY.md)
  server: { host: true, proxy: { '/api': 'http://localhost:8787' } },
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
  },
});
