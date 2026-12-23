// @vitest-environment node
import { describe, expect, it } from 'vitest';
import Vue from 'vue';
import { createRenderer } from 'vue-server-renderer';
import { VEmojiPicker } from '../../lib/vue2/v-emoji-picker.esm.js';

describe('VEmojiPicker Vue 2 SSR', () => {
  it('renders HTML on the server without document or localStorage', async () => {
    expect(typeof document).toBe('undefined');
    expect(typeof localStorage).toBe('undefined');
    const vm = new Vue({
      render: h =>
        h(VEmojiPicker as any, {
          props: { i18n: { search: 'Buscar' } }
        })
    });
    const html = await createRenderer().renderToString(vm);
    expect(html).toContain('EmojiPicker');
    expect(html).toContain('Buscar');
    expect(html).toContain('data-emoji');
  });
});
