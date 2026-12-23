import { afterEach, describe, expect, it, vi } from 'vitest';
import { mount, Wrapper } from '@vue/test-utils-vue2';
import { VEmojiPicker } from '../../lib/vue2/v-emoji-picker.esm.js';

let wrapper: Wrapper<any>;
afterEach(() => {
  wrapper?.destroy();
  localStorage.clear();
  vi.useRealTimers();
});

const mountPicker = (propsData: Record<string, any> = {}) =>
  mount(VEmojiPicker as any, { propsData: { i18n: {}, ...propsData } });
const hasEmoji = (data: string) =>
  wrapper.findAll('.emoji').wrappers.some(item => item.attributes('data-emoji') === data);

describe('Vue2 input behavior', () => {
  it('emits exact input text after debounce', async () => {
    vi.useFakeTimers();
    wrapper = mountPicker();
    const input = wrapper.find('input');
    const child = wrapper.findComponent({ name: 'InputSearch' });
    await input.setValue('rocket');
    expect(child.emitted().update).toBeUndefined();
    expect(wrapper.vm.filterEmoji).toBe('');
    vi.advanceTimersByTime(499);
    expect(child.emitted().update).toBeUndefined();
    vi.advanceTimersByTime(1);
    await wrapper.vm.$nextTick();
    expect(child.emitted().update).toEqual([['rocket']]);
    expect(wrapper.vm.filterEmoji).toBe('rocket');
    expect(hasEmoji('🚀')).toBe(true);
  });

  it('clear button emits empty string immediately and does not emit duplicate later', async () => {
    vi.useFakeTimers();
    wrapper = mountPicker();
    const input = wrapper.find('input');
    const child = wrapper.findComponent({ name: 'InputSearch' });
    await input.setValue('rocket');
    vi.advanceTimersByTime(500);
    await wrapper.vm.$nextTick();
    expect(child.emitted().update).toEqual([['rocket']]);
    await wrapper.find('.clear-search').trigger('click');
    await wrapper.vm.$nextTick();
    expect(child.emitted().update).toEqual([['rocket'], ['']]);
    vi.advanceTimersByTime(600);
    await wrapper.vm.$nextTick();
    expect(child.emitted().update).toEqual([['rocket'], ['']]);
  });

  it('searches grouped categories in continuous list and restores after clear', async () => {
    vi.useFakeTimers();
    wrapper = mountPicker({ continuousList: true, showCategories: false });
    const input = wrapper.find('input');
    await input.setValue('ROCKET');
    vi.advanceTimersByTime(500);
    await wrapper.vm.$nextTick();
    expect(hasEmoji('🚀')).toBe(true);
    expect(hasEmoji('😀')).toBe(false);
    expect(wrapper.findAll('.category-title').wrappers.some(item => item.text() === 'Places')).toBe(true);
    await wrapper.find('.clear-search').trigger('click');
    await wrapper.vm.$nextTick();
    expect(hasEmoji('😀')).toBe(true);
  });

  it('typing before debounce only emits final text', async () => {
    vi.useFakeTimers();
    wrapper = mountPicker();
    const input = wrapper.find('input');
    const child = wrapper.findComponent({ name: 'InputSearch' });
    await input.setValue('rock');
    vi.advanceTimersByTime(300);
    await input.setValue('rocket');
    vi.advanceTimersByTime(499);
    expect(child.emitted().update).toBeUndefined();
    vi.advanceTimersByTime(1);
    await wrapper.vm.$nextTick();
    expect(child.emitted().update).toEqual([['rocket']]);
    expect((input.element as HTMLInputElement).value).toBe('rocket');
  });
});
