import type { App, Plugin } from 'vue';
import locale, { LocaleMessages } from '../locale';
import { categoriesDefault } from '../utils/categories';
import { emojisDefault } from '../utils/emojis';
import VEmojiPicker from './VEmojiPicker.vue';
import type { ICategory } from '../models/Category';
import type { IEmoji } from '../models/Emoji';
import type { MapEmojis } from '../models/MapEmojis';

const defaultOptions: { i18n?: Partial<LocaleMessages> } = { i18n: {} };

const plugin: Plugin = {
  install(app: App, opts: { i18n?: Partial<LocaleMessages> } = defaultOptions) {
    if (opts.i18n) locale.i18n(opts.i18n);
    app.component('VEmojiPicker', VEmojiPicker);
  }
};

export { VEmojiPicker, categoriesDefault, emojisDefault };
export type { IEmoji, ICategory, MapEmojis };
export default plugin;
