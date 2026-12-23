import { PluginObject } from 'vue';
import locale from './locale';
import { categoriesDefault } from './utils/categories';
import { emojisDefault } from './utils/emojis';
import VEmojiPicker from './VEmojiPicker.vue';
import type { ICategory } from './models/Category';
import type { IEmoji } from './models/Emoji';
import type { MapEmojis } from './models/MapEmojis';

export interface VEmojiPickerOptions {
  i18n?: Record<string, any>;
}

const defaultOptions: VEmojiPickerOptions = {
  i18n: {}
};

const plugin: PluginObject<VEmojiPickerOptions> = {
  VEmojiPicker,
  install: (Vue, opts: VEmojiPickerOptions = defaultOptions) => {
    if (opts.i18n) locale.i18n(opts.i18n);
    Vue.component('VEmojiPicker', VEmojiPicker);
  }
};

export { VEmojiPicker, categoriesDefault, emojisDefault };
export type { IEmoji, ICategory, MapEmojis };

export default plugin;
