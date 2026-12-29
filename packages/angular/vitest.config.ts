import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'happy-dom',
    include: ['test/**/*.test.ts', 'test/generic.spec.ts'],
    setupFiles: ['./test/setup.ts'],
  },
});
