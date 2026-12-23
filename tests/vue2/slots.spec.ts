import { afterEach, describe, expect, it, vi } from 'vitest';
import { mount, Wrapper } from '@vue/test-utils-vue2';
import { VEmojiPicker } from '../../lib/vue2/v-emoji-picker.esm.js';

let wrapper: Wrapper<any>;
afterEach(() => {
  wrapper?.destroy();
  localStorage.clear();
  vi.useRealTimers();
});

const mountPicker = (options: Record<string, any> = {}) =>
  mount(VEmojiPicker as any, {
    propsData: { i18n: {} },
    ...options
  });

describe('Vue2 picker slots', () => {
  it('renders scoped emoji slot and keeps selection behavior', async () => {
    wrapper = mountPicker({
      scopedSlots: {
        emoji: '<span class="custom-emoji" slot-scope="props">{{ props.emoji.data }}</span>'
      }
    });
    expect(wrapper.find('.custom-emoji').exists()).toBe(true);
    await wrapper.find('.custom-emoji').trigger('click');
    await wrapper.vm.$nextTick();
    expect(wrapper.emitted().select?.[0]?.[0]?.data).toBe('😀');
  });

  it('renders noSearchResults slot when search has no matches', async () => {
    vi.useFakeTimers();
    wrapper = mountPicker({
      scopedSlots: {
        noSearchResults:
          '<div class="custom-empty" slot-scope="props">Nothing for {{ props.filter }}</div>'
      }
    });
    await wrapper.find('input').setValue('zzzzzz');
    vi.advanceTimersByTime(500);
    await wrapper.vm.$nextTick();
    expect(wrapper.find('.custom-empty').exists()).toBe(true);
    expect(wrapper.find('.custom-empty').text()).toContain('zzzzzz');
  });
});
