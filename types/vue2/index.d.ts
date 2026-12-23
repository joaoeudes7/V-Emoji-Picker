import type { PluginObject, VueConstructor } from 'vue';
import type {
  ICategory,
  IEmoji,
  MapEmojis,
  PickerLayout,
  PickerLocaleMessages,
  SkinTone,
  VEmojiPickerBaseProps
} from '../common';

export type {
  ICategory,
  IEmoji,
  MapEmojis,
  PickerLayout,
  PickerLocaleMessages,
  SkinTone,
  VEmojiPickerBaseProps
};

export interface VEmojiPickerProps extends VEmojiPickerBaseProps {}

export interface VEmojiPickerInstance {
  mapEmojis: MapEmojis;
  currentCategory: string;
  filterEmoji: string;
  reset(): void;
  clearSearch(): void;
}

export interface VEmojiPickerOptions {
  i18n?: Partial<PickerLocaleMessages>;
}

export declare const VEmojiPicker: VueConstructor & {
  new (): VEmojiPickerInstance;
};

export declare const categoriesDefault: ICategory[];
export declare const emojisDefault: IEmoji[];

declare const plugin: PluginObject<VEmojiPickerOptions>;
export default plugin;
