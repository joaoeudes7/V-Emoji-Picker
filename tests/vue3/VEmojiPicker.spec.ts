import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, nextTick } from 'vue';
import { mount, VueWrapper } from '@vue/test-utils-vue3';
import VEmojiPickerPlugin, { VEmojiPicker } from '../../lib/vue3/v-emoji-picker.esm.js';
import { emojisDefault } from '../../src/utils/emojis';

let wrapper: VueWrapper<any>;

const mountPicker = (props: Record<string, any> = {}) =>
  mount(VEmojiPicker as any, {
    props: { i18n: {}, ...props },
    attachTo: document.body
  });
const hasEmoji = (data: string) =>
  wrapper.findAll('.emoji').some(item => item.attributes('data-emoji') === data);
const findEmoji = (data: string) =>
  wrapper.findAll('.emoji').find(item => item.attributes('data-emoji') === data);

beforeEach(() => {
  localStorage.clear();
  wrapper = mountPicker();
});

afterEach(() => {
  wrapper.unmount();
  localStorage.clear();
  vi.useRealTimers();
});

describe('VEmojiPicker (Vue 3 entry)', () => {
  it('mounts with updated defaults and renders accessible controls', () => {
    expect(wrapper.find('#EmojiPicker').exists()).toBe(true);
    expect(wrapper.findAll('.emoji').length).toBeGreaterThan(0);
    expect(wrapper.find('.category').attributes('role')).toBe('button');
    expect(wrapper.find('.category').attributes('tabindex')).toBe('0');
    expect(wrapper.find('.emoji').attributes('aria-label')).toBeTruthy();
    expect(document.getElementById('v-emoji-picker-style')).not.toBeNull();
  });

  it('installs as a Vue 3 plugin', () => {
    const app = createApp({ render: () => null });
    app.use(VEmojiPickerPlugin);
    expect(app.component('VEmojiPicker')).toBe(VEmojiPicker);
  });

  it('filters exceptEmojis by alias and data (#116)', async () => {
    wrapper.unmount();
    wrapper = mountPicker({ exceptEmojis: ['clown_face', '🤡'] });
    await nextTick();
    expect(hasEmoji('🤡')).toBe(false);
    expect(wrapper.findAll('.emoji').length).toBeGreaterThan(0);
  });

  it('filters exceptCategories by name', async () => {
    wrapper.unmount();
    wrapper = mountPicker({ exceptCategories: ['Flags'] });
    await nextTick();
    const labels = wrapper.findAll('.category').map(item => item.attributes('aria-label'));
    expect(labels).not.toContain('Flags');
    expect(labels.length).toBe(8);
  });

  it('keeps i18n per instance without mutating global locale', async () => {
    wrapper.unmount();
    const first = mountPicker({
      i18n: { search: 'Buscar', categories: { Peoples: 'Pessoas' } }
    });
    const second = mountPicker({
      i18n: { search: 'Chercher', categories: { Peoples: 'Gens' } }
    });
    await nextTick();
    expect(first.find('input').attributes('placeholder')).toBe('Buscar');
    expect(second.find('input').attributes('placeholder')).toBe('Chercher');
    expect(first.find('[title="Pessoas"]').exists()).toBe(true);
    expect(second.find('[title="Gens"]').exists()).toBe(true);
    first.unmount();
    second.unmount();
    wrapper = mountPicker();
  });

  it('translates continuous list labels (#87)', async () => {
    wrapper.unmount();
    wrapper = mountPicker({
      continuousList: true,
      showCategories: false,
      i18n: { categories: { Peoples: 'Pessoas' } }
    });
    await nextTick();
    const titles = wrapper.findAll('.category-title').map(item => item.text());
    expect(titles).toContain('Pessoas');
    expect(titles).not.toContain('Peoples');
  });

  it('emits select and persists frequently used emojis', async () => {
    const emoji = wrapper.find('.emoji');
    const data = emoji.attributes('data-emoji');
    await emoji.trigger('click');
    await nextTick();
    expect((wrapper.emitted('select')?.[0]?.[0] as any)?.data).toBe(data);
    const saved = JSON.parse(localStorage.getItem('frequentlyEmojis') || '[]');
    expect(saved.length).toBe(1);
    expect(emojisDefault[saved[0]].data).toBe(data);
  });

  it('exposes reset() to clear search and restore initial category (#106)', async () => {
    vi.useFakeTimers();
    await wrapper.find('input').setValue('heart');
    vi.advanceTimersByTime(500);
    await nextTick();
    const nature = wrapper.findAll('.category').find(
      item => item.attributes('aria-label') === 'Nature'
    )!;
    await nature.trigger('click');
    await nextTick();
    (wrapper.vm as any).reset();
    await nextTick();
    expect(wrapper.find('.category.active').attributes('aria-label')).toBe('Peoples');
    expect((wrapper.find('input').element as HTMLInputElement).value).toBe('');
  });

  it('filters by maxEmojiVersion and renders selected skinTone variant', async () => {
    wrapper.unmount();
    wrapper = mountPicker({ maxEmojiVersion: '14.0', skinTone: 'light' });
    await nextTick();
    const variant = findEmoji('👍🏻');
    expect(variant).toBeTruthy();
    await variant!.trigger('click');
    await nextTick();
    expect((wrapper.emitted('select')?.[0]?.[0] as any)?.data).toBe('👍🏻');
    const saved = JSON.parse(localStorage.getItem('frequentlyEmojis') || '[]');
    expect(emojisDefault[saved[0]].data).toBe('👍');
    expect(hasEmoji('🪿')).toBe(false);
  });

  it('emits changeCategory when scrolling the continuous list', async () => {
    wrapper.unmount();
    wrapper = mountPicker({ continuousList: true, showCategories: false });
    await nextTick();
    const container = wrapper.find('.container-emoji');
    const titles = wrapper.findAll('.category-title');
    titles.forEach((item, index) => {
      const section = item.element.parentElement?.parentElement as HTMLElement;
      Object.defineProperty(section, 'offsetTop', { value: (index + 1) * 100, configurable: true });
    });
    expect(titles.some(item => item.text() === 'Nature')).toBe(true);
    (container.element as HTMLElement).scrollTop = 190;
    await container.trigger('scroll');
    await nextTick();
    expect((wrapper.emitted('changeCategory')?.[0]?.[0] as any)?.name).toBe('Nature');
  });

  it('supports width, height and flex layout props', async () => {
    wrapper.unmount();
    wrapper = mountPicker({ width: 300, height: 200, layout: 'flex' });
    await nextTick();
    expect((wrapper.find('#EmojiPicker').element as HTMLElement).style.width).toBe('300px');
    expect((wrapper.find('.container-emoji').element as HTMLElement).style.height).toBe('200px');
    expect((wrapper.find('.grid-emojis').element as HTMLElement).style.display).toBe('flex');
  });

  it('supports keyboard selection with Enter', async () => {
    const emoji = wrapper.find('.emoji');
    await emoji.trigger('keydown', { key: 'Enter' });
    await nextTick();
    expect(wrapper.emitted('select')?.length).toBe(1);
  });
});
