import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.mjs'],
    include: [
      'tests/unit/**/*.test.mjs',
      'tests/integration/**/*.test.mjs',
      'tests/security/**/*.test.mjs'
    ],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: ['.vitepress/theme/utils.mjs', 'scripts/apkCleanupUtils.mjs'],
      thresholds: {
        statements: 85,
        branches: 70,
        functions: 85,
        lines: 85
      }
    }
  }
})
