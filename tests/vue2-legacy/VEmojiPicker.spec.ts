import { describe, expect, it } from 'vitest';
import Vue from 'vue';
import { VEmojiPicker } from '../../lib/vue2/v-emoji-picker.esm.js';

const mountPicker = (propsData: Record<string, any> = {}) => {
  const vm = new Vue({
    render: h =>
      h(VEmojiPicker as any, {
        props: { i18n: {}, ...propsData }
      })
  }).$mount();
  return vm;
};

describe('VEmojiPicker on Vue 2.6 (peer compatibility)', () => {
  it('mounts and renders emojis', () => {
    const vm = mountPicker();
    const root = vm.$el as HTMLElement;
    expect(root.matches('#EmojiPicker')).toBe(true);
    expect(root.querySelectorAll('.emoji').length).toBeGreaterThan(0);
    vm.$destroy();
  });

  it('forwards scoped emoji slot on Vue 2.6', () => {
    const vm = new Vue({
      render: h =>
        h(VEmojiPicker as any, {
          props: { i18n: {} },
          scopedSlots: {
            emoji: (props: any) => h('span', { class: 'custom-emoji' }, props.emoji.data)
          }
        })
    }).$mount();
    expect((vm.$el as HTMLElement).querySelector('.custom-emoji')).not.toBeNull();
    vm.$destroy();
  });

  it('applies exceptEmojis and searches across categories', async () => {
    const vm = mountPicker({ exceptEmojis: ['clown_face'] });
    const picker = vm.$children[0] as any;
    expect(picker.mapEmojis.Peoples.some((emoji: any) => emoji.data === '🤡')).toBe(false);
    await picker.onSearch('rocket');
    await vm.$nextTick();
    const root = vm.$el as HTMLElement;
    expect(
      Array.from(root.querySelectorAll('[data-emoji]')).some(
        element => element.getAttribute('data-emoji') === '🚀'
      )
    ).toBe(true);
    vm.$destroy();
  });
});
