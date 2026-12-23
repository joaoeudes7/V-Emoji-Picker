import { defineConfig } from 'vite';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  publicDir: false,
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  build: {
    outDir: 'lib/vue3',
    emptyOutDir: true,
    target: 'es2018',
    sourcemap: false,
    lib: {
      entry: fileURLToPath(new URL('./src/vue3/index.ts', import.meta.url)),
      name: 'VEmojiPickerVue3',
      formats: ['es', 'cjs'],
      fileName: format =>
        format === 'es' ? 'v-emoji-picker.esm.js' : 'v-emoji-picker.cjs'
    },
    rollupOptions: {
      external: ['vue'],
      output: { exports: 'named' }
    }
  }
});
