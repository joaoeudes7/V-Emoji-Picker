import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { mount, Wrapper } from '@vue/test-utils-vue2';
import { VEmojiPicker } from '../../lib/vue2/v-emoji-picker.esm.js';
import { emojisDefault } from '../../src/utils/emojis';
import { categoriesDefault } from '../../src/utils/categories';

let wrapper: Wrapper<any>;

const mountPicker = (propsData: Record<string, any> = {}) =>
  mount(VEmojiPicker as any, {
    propsData: { i18n: {}, ...propsData }
  });
const hasEmoji = (data: string) =>
  wrapper.findAll('.emoji').wrappers.some(item => item.attributes('data-emoji') === data);
const findEmoji = (data: string) =>
  wrapper.findAll('.emoji').wrappers.find(item => item.attributes('data-emoji') === data);

beforeEach(() => {
  localStorage.clear();
  wrapper = mountPicker();
});

afterEach(() => {
  wrapper.destroy();
  localStorage.clear();
});

describe('VEmojiPicker (Vue 2 entry)', () => {
  it('mounts with updated defaults and is visible', () => {
    expect(wrapper.isVisible()).toBe(true);
    expect(wrapper.props().customEmojis.length).toBeGreaterThan(1900);
    expect(wrapper.props().customCategories.length).toBeGreaterThan(5);
  });

  it('renders accessible category and emoji controls', () => {
    expect(wrapper.find('#Categories').attributes('role')).toBe('tablist');
    expect(wrapper.find('.category').attributes('role')).toBe('button');
    expect(wrapper.find('.category').attributes('tabindex')).toBe('0');
    const emoji = wrapper.find('.emoji');
    expect(emoji.attributes('role')).toBe('button');
    expect(emoji.attributes('aria-label')).toBeTruthy();
  });

  it('fixes exceptEmojis by alias and by emoji data (#116)', async () => {
    wrapper.destroy();
    wrapper = mountPicker({ exceptEmojis: ['clown_face', '🤡', 'rofl'] });
    await wrapper.vm.$nextTick();
    const data = wrapper.vm.mapEmojis.Peoples.map((emoji: any) => emoji.data);
    expect(data).not.toContain('🤡');
    expect(data.some((item: string) => item === '🤣')).toBe(false);
    expect(hasEmoji('🤡')).toBe(false);
  });

  it('filters exceptCategories by name', async () => {
    wrapper.destroy();
    wrapper = mountPicker({ exceptCategories: ['Flags'] });
    await wrapper.vm.$nextTick();
    expect(wrapper.vm.categoriesFiltered.map((c: any) => c.name)).not.toContain('Flags');
  });

  it('keeps i18n per instance without mutating global locale', async () => {
    wrapper.destroy();
    const first = mountPicker({
      i18n: { search: 'Buscar', categories: { Peoples: 'Pessoas' } }
    });
    const second = mountPicker({
      i18n: { search: 'Chercher', categories: { Peoples: 'Gens' } }
    });
    await first.vm.$nextTick();
    await second.vm.$nextTick();
    expect(first.find('input').attributes('placeholder')).toBe('Buscar');
    expect(second.find('input').attributes('placeholder')).toBe('Chercher');
    expect(first.find('[title="Pessoas"]').exists()).toBe(true);
    expect(second.find('[title="Gens"]').exists()).toBe(true);
    first.destroy();
    second.destroy();
    wrapper = mountPicker();
  });

  it('translates continuous list labels (#87)', async () => {
    wrapper.destroy();
    wrapper = mountPicker({
      continuousList: true,
      showCategories: false,
      i18n: { categories: { Peoples: 'Pessoas' } }
    });
    await wrapper.vm.$nextTick();
    const titles = wrapper.findAll('.category-title').wrappers.map(item => item.text());
    expect(titles).toContain('Pessoas');
    expect(titles).not.toContain('Peoples');
  });

  it('resets scroll when switching categories (#98)', async () => {
    const container = wrapper.find('.container-emoji').element as HTMLElement;
    container.scrollTop = 80;
    await wrapper.vm.changeCategory(categoriesDefault.find(c => c.name === 'Nature'));
    await wrapper.vm.$nextTick();
    expect(container.scrollTop).toBe(0);
  });

  it('emits select and persists frequently used emojis', async () => {
    const emoji = wrapper.find('.emoji');
    const data = emoji.attributes('data-emoji');
    await emoji.trigger('click');
    await wrapper.vm.$nextTick();
    expect(wrapper.emitted().select?.[0]?.[0]?.data).toBe(data);
    expect(wrapper.vm.mapEmojis.Frequently[0].data).toBe(data);
    const saved = JSON.parse(localStorage.getItem('frequentlyEmojis') || '[]');
    expect(saved.length).toBe(1);
    expect(emojisDefault[saved[0]].data).toBe(data);
  });

  it('resets search and category with reset() (#106)', async () => {
    await wrapper.vm.onSearch('heart');
    await wrapper.vm.changeCategory(categoriesDefault.find(c => c.name === 'Nature'));
    await wrapper.vm.$nextTick();
    wrapper.vm.reset();
    await wrapper.vm.$nextTick();
    expect(wrapper.vm.filterEmoji).toBe('');
    expect(wrapper.vm.currentCategory).toBe('Peoples');
    expect((wrapper.find('input').element as HTMLInputElement).value).toBe('');
  });

  it('filters by maxEmojiVersion and renders selected skinTone variant', async () => {
    wrapper.destroy();
    wrapper = mountPicker({ maxEmojiVersion: '14.0', skinTone: 1 });
    await wrapper.vm.$nextTick();
    expect(wrapper.vm.mapEmojis.Nature.some((emoji: any) => emoji.data === '🪿')).toBe(false);
    const variant = findEmoji('👍🏻');
    expect(variant).toBeTruthy();
    await variant!.trigger('click');
    await wrapper.vm.$nextTick();
    expect(wrapper.emitted().select?.[0]?.[0]?.data).toBe('👍🏻');
    const saved = JSON.parse(localStorage.getItem('frequentlyEmojis') || '[]');
    expect(emojisDefault[saved[0]].data).toBe('👍');
  });

  it('emits changeCategory when scrolling the continuous list', async () => {
    wrapper.destroy();
    wrapper = mountPicker({ continuousList: true, showCategories: false });
    await wrapper.vm.$nextTick();
    const container = wrapper.find('.container-emoji').element as HTMLElement;
    const titles = wrapper.findAll('.category-title').wrappers;
    titles.forEach((item, index) => {
      const section = item.element.parentElement as HTMLElement;
      Object.defineProperty(section, 'offsetTop', { value: index * 100, configurable: true });
    });
    expect(titles.some(item => item.text() === 'Nature')).toBe(true);
    container.scrollTop = 190;
    await wrapper.find('.container-emoji').trigger('scroll');
    await wrapper.vm.$nextTick();
    expect(wrapper.vm.currentCategory).toBe('Nature');
    expect(wrapper.emitted().changeCategory?.[0]?.[0]?.name).toBe('Nature');
  });

  it('supports width, height and flex layout props', async () => {
    wrapper.destroy();
    wrapper = mountPicker({ width: 300, height: 200, layout: 'flex', i18n: {} });
    await wrapper.vm.$nextTick();
    expect((wrapper.element as HTMLElement).style.width).toBe('300px');
    const container = wrapper.find('.container-emoji').element as HTMLElement;
    expect(container.style.height).toBe('200px');
    const grid = wrapper.find('.grid-emojis').element as HTMLElement;
    expect(grid.style.display).toBe('flex');
  });
});
