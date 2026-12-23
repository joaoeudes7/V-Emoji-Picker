// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { createSSRApp, h } from 'vue';
import { renderToString } from '@vue/server-renderer';
import { VEmojiPicker } from '../../lib/vue3/v-emoji-picker.esm.js';

describe('VEmojiPicker Vue 3 SSR', () => {
  it('renders HTML on the server without document or localStorage', async () => {
    expect(typeof document).toBe('undefined');
    expect(typeof localStorage).toBe('undefined');
    const app = createSSRApp({
      render: () =>
        h(VEmojiPicker as any, {
          i18n: { search: 'Buscar' }
        })
    });
    const html = await renderToString(app);
    expect(html).toContain('EmojiPicker');
    expect(html).toContain('Buscar');
    expect(html).toContain('data-emoji');
  });
});
