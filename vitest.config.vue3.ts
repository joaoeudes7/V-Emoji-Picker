import { defineConfig } from 'vitest/config';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  resolve: {
    alias: [
      {
        find: /^@vue\/test-utils-vue3$/,
        replacement: fileURLToPath(
          new URL('./node_modules/@vue/test-utils-vue3/dist/vue-test-utils.esm-bundler.mjs', import.meta.url)
        )
      },
      {
        find: /^vue$/,
        replacement: fileURLToPath(new URL('./node_modules/vue3', import.meta.url))
      }
    ]
  },
  test: {
    environment: 'jsdom',
    include: ['tests/vue3/**/*.spec.ts'],
    server: {
      deps: {
        inline: true
      }
    }
  }
});
