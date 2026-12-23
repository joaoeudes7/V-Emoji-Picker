import { defineConfig } from 'vite';
import vue2 from '@vitejs/plugin-vue2';
import { fileURLToPath, URL } from 'node:url';
import { injectCss } from './build/inject-css';

export default defineConfig({
  publicDir: false,
  plugins: [vue2(), injectCss('v-emoji-picker-style-vue2')],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  build: {
    outDir: 'lib/vue2',
    emptyOutDir: true,
    target: 'es2018',
    sourcemap: false,
    cssCodeSplit: false,
    lib: {
      entry: fileURLToPath(new URL('./src/index.ts', import.meta.url)),
      name: 'VEmojiPicker',
      formats: ['es', 'cjs', 'iife'],
      fileName: format =>
        format === 'es'
          ? 'v-emoji-picker.esm.js'
          : format === 'cjs'
            ? 'v-emoji-picker.cjs'
            : 'v-emoji-picker.iife.js'
    },
    rollupOptions: {
      external: ['vue'],
      output: {
        exports: 'named',
        globals: { vue: 'Vue' }
      }
    }
  }
});
