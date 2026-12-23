import type { Plugin } from 'vite';

export const injectCss = (id = 'v-emoji-picker-style'): Plugin => ({
  name: 'v-emoji-picker-inject-css',
  enforce: 'post',
  generateBundle(_options, bundle) {
    const cssAssets = Object.entries(bundle).filter(
      ([fileName, output]) => fileName.endsWith('.css') && output.type === 'asset'
    );
    if (!cssAssets.length) return;

    const css = cssAssets
      .map(([, output]) => (output.type === 'asset' ? String(output.source) : ''))
      .join('\n');

    cssAssets.forEach(([fileName]) => {
      delete bundle[fileName];
    });

    const runtime = `if (typeof document !== "undefined" && !document.getElementById(${JSON.stringify(id)})) { var style = document.createElement("style"); style.id = ${JSON.stringify(id)}; style.textContent = ${JSON.stringify(css)}; document.head.appendChild(style); }\n`;

    Object.values(bundle).forEach(output => {
      if (output.type === 'chunk') output.code = runtime + output.code;
    });
  }
});
