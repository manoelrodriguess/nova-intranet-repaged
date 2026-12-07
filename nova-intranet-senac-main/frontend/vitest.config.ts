import { defineConfig, mergeConfig } from 'vitest/config';
import appConfig from './vite.config';

// Keep the same dependency aliases as the application when testing full pages.
export default mergeConfig(appConfig({ mode: 'test', command: 'serve' }), defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['src/setupTests.ts'],
  },
}));
