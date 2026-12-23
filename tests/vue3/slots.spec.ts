import { afterEach, describe, expect, it, vi } from 'vitest';
import { h, nextTick } from 'vue';
import { mount, VueWrapper } from '@vue/test-utils-vue3';
import { VEmojiPicker } from '../../lib/vue3/v-emoji-picker.esm.js';

let wrapper: VueWrapper<any>;
afterEach(() => {
  wrapper?.unmount();
  localStorage.clear();
  vi.useRealTimers();
});

const mountPicker = (options: Record<string, any> = {}) =>
  mount(VEmojiPicker as any, {
    props: { i18n: {} },
    attachTo: document.body,
    ...options
  });

describe('Vue3 picker slots', () => {
  it('renders scoped emoji slot and keeps selection behavior', async () => {
    wrapper = mountPicker({
      slots: {
        emoji: (props: any) => h('span', { class: 'custom-emoji' }, props.emoji.data)
      }
    });
    expect(wrapper.find('.custom-emoji').exists()).toBe(true);
    await wrapper.find('.custom-emoji').trigger('click');
    await nextTick();
    expect((wrapper.emitted('select')?.[0]?.[0] as any)?.data).toBe('😀');
  });

  it('renders noSearchResults slot when search has no matches', async () => {
    vi.useFakeTimers();
    wrapper = mountPicker({
      slots: {
        noSearchResults: (props: any) =>
          h('div', { class: 'custom-empty' }, `Nothing for ${props.filter}`)
      }
    });
    await wrapper.find('input').setValue('zzzzzz');
    vi.advanceTimersByTime(500);
    await nextTick();
    expect(wrapper.find('.custom-empty').exists()).toBe(true);
    expect(wrapper.find('.custom-empty').text()).toContain('zzzzzz');
  });
});
