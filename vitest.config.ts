import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: 'unit',
          environment: 'node',
          include: ['packages/**/test/**/*.test.ts', 'apps/api/test/**/*.test.ts'],
        },
      },
      {
        plugins: [react()],
        test: {
          name: 'web',
          environment: 'jsdom',
          include: ['apps/web/src/**/*.test.{ts,tsx}'],
          setupFiles: ['./apps/web/src/test-setup.ts'],
        },
      },
      {
        test: {
          name: 'catalog',
          environment: 'node',
          include: ['tests/catalog/**/*.test.ts'],
        },
      },
    ],
    coverage: {
      provider: 'v8',
      include: ['packages/*/src/**/*.ts', 'packages/modules/*/src/**/*.ts', 'apps/api/src/**/*.ts'],
      reporter: ['text', 'html', 'json-summary'],
      // Do not lower these to get a build through. Fix or test the code instead.
      thresholds: {
        'packages/contracts/src/**': { branches: 85 },
        'packages/engine/src/**': { branches: 85 },
        'packages/storage/src/**': { branches: 85 },
      },
    },
  },
});
