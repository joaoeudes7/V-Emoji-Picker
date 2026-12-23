export type SkinTone = 1 | 2 | 3 | 4 | 5;

export interface IEmoji {
  data: string;
  category: string;
  aliases: string[];
  addedIn?: string;
  skinVariations?: Record<string, string>;
}

export interface ICategory {
  name: string;
  icon: string;
}

export interface MapEmojis {
  [category: string]: IEmoji[];
}

export type PickerLayout = 'grid' | 'flex';

export interface PickerLocaleMessages {
  search: string;
  categories: Record<string, string>;
  [key: string]: any;
}

export interface VEmojiPickerBaseProps {
  customEmojis?: IEmoji[];
  customCategories?: ICategory[];
  limitFrequently?: number;
  emojisByRow?: number;
  continuousList?: boolean;
  emojiSize?: number;
  emojiWithBorder?: boolean;
  showSearch?: boolean;
  showCategories?: boolean;
  dark?: boolean;
  initialCategory?: string;
  exceptCategories?: Array<ICategory | string>;
  exceptEmojis?: Array<IEmoji | string>;
  i18n?: Partial<PickerLocaleMessages>;
  layout?: PickerLayout;
  width?: string | number;
  height?: string | number;
  skinTone?: SkinTone | string | number;
  maxEmojiVersion?: string;
}
