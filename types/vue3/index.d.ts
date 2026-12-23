import type { DefineComponent, Plugin } from 'vue';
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

export interface VEmojiPickerExposed {
  reset(): void;
  clearSearch(): void;
}

export declare const VEmojiPicker: DefineComponent<Readonly<VEmojiPickerProps>>;
export declare const categoriesDefault: ICategory[];
export declare const emojisDefault: IEmoji[];

declare const plugin: Plugin & {
  install(app: any, options?: { i18n?: Partial<PickerLocaleMessages> }): void;
};
export default plugin;
