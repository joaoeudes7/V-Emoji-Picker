import { defineConfig } from 'vitest/config';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  resolve: {
    alias: [
      {
        find: /^vue$/,
        replacement: fileURLToPath(new URL('./node_modules/vue26', import.meta.url))
      }
    ]
  },
  test: {
    environment: 'jsdom',
    include: ['tests/vue2-legacy/**/*.spec.ts']
  }
});
