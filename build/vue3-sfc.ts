import type { Plugin } from 'vite';
import { transformWithEsbuild } from 'vite';
import { compileScript, compileTemplate, parse, rewriteDefault } from 'vue3/compiler-sfc';
import { createHash } from 'node:crypto';

export const vue3Sfc = (): Plugin => ({
  name: 'v-emoji-picker-vue3-sfc',
  enforce: 'pre',
  async transform(code, id) {
    if (!id.endsWith('.vue')) return null;

    const filename = id.split('?')[0];
    const { descriptor, errors } = parse(code, { filename });
    if (errors.length) throw errors[0];

    const scopeId = createHash('sha256').update(filename).digest('hex').slice(0, 8);
    const script = compileScript(descriptor, { id: scopeId });
    const scriptJs = await transformWithEsbuild(script.content, filename, { loader: 'ts' });
    const scriptCode = rewriteDefault(scriptJs.code, '__default__');

    let templateCode = '';
    if (descriptor.template) {
      const template = compileTemplate({
        source: descriptor.template.content,
        filename,
        id: scopeId,
        compilerOptions: { bindingMetadata: script.bindings }
      });
      if (template.errors.length) throw template.errors[0];
      templateCode = template.code;
    }

    return {
      code: `${templateCode}\n${scriptCode}\nexport default /*#__PURE__*/Object.assign(__default__, { render });`,
      map: null
    };
  }
});
