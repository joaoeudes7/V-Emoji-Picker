import { afterEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import { mount, VueWrapper } from '@vue/test-utils-vue3';
import { VEmojiPicker } from '../../lib/vue3/v-emoji-picker.esm.js';

let wrapper: VueWrapper<any>;
afterEach(() => {
  wrapper?.unmount();
  localStorage.clear();
  vi.useRealTimers();
});

const mountPicker = (props: Record<string, any> = {}) =>
  mount(VEmojiPicker as any, { props: { i18n: {}, ...props }, attachTo: document.body });
const hasEmoji = (data: string) =>
  wrapper.findAll('.emoji').some(item => item.attributes('data-emoji') === data);

describe('Vue3 input behavior', () => {
  it('filters with exact input text only after debounce', async () => {
    vi.useFakeTimers();
    wrapper = mountPicker();
    const input = wrapper.find('input');
    await input.setValue('rocket');
    expect((input.element as HTMLInputElement).value).toBe('rocket');
    expect(hasEmoji('🚀')).toBe(false);
    vi.advanceTimersByTime(499);
    await nextTick();
    expect(hasEmoji('🚀')).toBe(false);
    vi.advanceTimersByTime(1);
    await nextTick();
    expect(hasEmoji('🚀')).toBe(true);
  });

  it('searches grouped categories in continuous list and restores after clear', async () => {
    vi.useFakeTimers();
    wrapper = mountPicker({ continuousList: true, showCategories: false });
    const input = wrapper.find('input');
    await input.setValue('ROCKET');
    vi.advanceTimersByTime(500);
    await nextTick();
    expect(hasEmoji('🚀')).toBe(true);
    expect(hasEmoji('😀')).toBe(false);
    expect(wrapper.findAll('.category-title').some(item => item.text() === 'Places')).toBe(true);
    await wrapper.find('.clear-search').trigger('click');
    await nextTick();
    expect(hasEmoji('😀')).toBe(true);
  });

  it('typing before debounce only applies final text', async () => {
    vi.useFakeTimers();
    wrapper = mountPicker();
    const input = wrapper.find('input');
    await input.setValue('rock');
    vi.advanceTimersByTime(300);
    await input.setValue('rocket');
    vi.advanceTimersByTime(499);
    await nextTick();
    expect(hasEmoji('🚀')).toBe(false);
    vi.advanceTimersByTime(1);
    await nextTick();
    expect(hasEmoji('🚀')).toBe(true);
    expect((input.element as HTMLInputElement).value).toBe('rocket');
  });

  it('clear cancels pending debounce and emits empty query immediately', async () => {
    vi.useFakeTimers();
    wrapper = mountPicker();
    const input = wrapper.find('input');
    await input.setValue('rocket');
    await nextTick();
    expect(wrapper.find('.clear-search').exists()).toBe(true);
    await wrapper.find('.clear-search').trigger('click');
    await nextTick();
    expect((input.element as HTMLInputElement).value).toBe('');
    expect(hasEmoji('🚀')).toBe(false);
    vi.advanceTimersByTime(600);
    await nextTick();
    expect(hasEmoji('🚀')).toBe(false);
    expect((input.element as HTMLInputElement).value).toBe('');
  });
});
