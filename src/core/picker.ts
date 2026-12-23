import { ICategory } from '../models/Category';
import { IEmoji } from '../models/Emoji';
import { MapEmojis } from '../models/MapEmojis';

export const FREQUENTLY_CATEGORY = 'Frequently';
export const FREQUENTLY_STORAGE_KEY = 'frequentlyEmojis';
export const SEARCH_DEBOUNCE_MS = 500;

export type ExceptEmoji = IEmoji | string;
export type SkinTone = 1 | 2 | 3 | 4 | 5;
export type SkinToneInput = SkinTone | string | number | null | undefined;
export type ExceptCategory = ICategory | string;

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

const normalize = (value: string) => value.trim().toLowerCase();

export const isEmojiExcluded = (
  emoji: IEmoji,
  exceptEmojis: ExceptEmoji[] = []
): boolean => {
  if (!exceptEmojis || !exceptEmojis.length) return false;

  return exceptEmojis.some(item => {
    if (typeof item === 'string') {
      const term = normalize(item);
      const aliases = emoji.aliases || [];
      return (
        emoji.data === item ||
        normalize(emoji.data) === term ||
        aliases.some(alias => normalize(alias) === term)
      );
    }

    if (!item || typeof item !== 'object') return false;
    if (item === emoji) return true;
    return typeof item.data === 'string' && item.data === emoji.data;
  });
};

export const isCategoryExcluded = (
  category: ICategory,
  exceptCategories: ExceptCategory[] = []
): boolean => {
  if (!exceptCategories || !exceptCategories.length) return false;

  return exceptCategories.some(item => {
    if (typeof item === 'string') return normalize(item) === normalize(category.name);
    return !!item && typeof item === 'object' && item.name === category.name;
  });
};

export const filterCategories = (
  categories: ICategory[] = [],
  exceptCategories: ExceptCategory[] = []
): ICategory[] => categories.filter(category => !isCategoryExcluded(category, exceptCategories));

export const buildEmojiMap = (
  emojis: IEmoji[] = [],
  exceptEmojis: ExceptEmoji[] = []
): MapEmojis => {
  const map: MapEmojis = { [FREQUENTLY_CATEGORY]: [] };
  const seen = new Set<string>();

  (emojis || []).forEach(emoji => {
    if (!emoji || isEmojiExcluded(emoji, exceptEmojis)) return;
    const category = emoji.category;
    const key = `${category}\u0000${emoji.data}`;
    if (seen.has(key)) return;
    seen.add(key);
    if (!map[category]) map[category] = [];
    map[category].push(emoji);
  });

  return map;
};

export const searchEmojis = (emojis: IEmoji[] = [], filter = ''): IEmoji[] => {
  const term = normalize(filter);
  if (!term) return emojis || [];

  return (emojis || []).filter(emoji => {
    const aliases = emoji.aliases || [];
    return (
      aliases.some(alias => normalize(alias).includes(term)) ||
      normalize(emoji.data || '').includes(term)
    );
  });
};

export const getEmojisForCategory = (
  map: MapEmojis,
  category: string,
  filter = ''
): IEmoji[] => {
  const list = (map && map[category]) || [];
  return filter.trim() ? searchEmojis(list, filter) : list;
};

export const getSearchResults = (map: MapEmojis, filter = ''): IEmoji[] => {
  if (!map) return [];
  if (!filter.trim()) return getEmojisForCategory(map, '', filter);

  const categoryNames = Object.keys(map).filter(name => name !== FREQUENTLY_CATEGORY);
  const source = categoryNames.length
    ? categoryNames.reduce<IEmoji[]>((all, name) => all.concat(map[name] || []), [])
    : map[FREQUENTLY_CATEGORY] || [];

  return searchEmojis(source, filter);
};

export const filterMapBySearch = (map: MapEmojis, filter = ''): MapEmojis => {
  if (!filter.trim()) return { ...(map || {}) };

  const result: MapEmojis = {};
  Object.keys(map || {}).forEach(name => {
    result[name] = searchEmojis(map[name], filter);
  });
  return result;
};

export const updateFrequentlyList = (
  current: IEmoji[] = [],
  emoji: IEmoji,
  limit = 15
): IEmoji[] => {
  const withoutDuplicate = (current || []).filter(
    item => item !== emoji && item && item.data !== emoji.data
  );
  const max = Math.max(0, Number(limit) || 0);
  return [emoji, ...withoutDuplicate].slice(0, max);
};

export const getSafeLocalStorage = (): StorageLike | null => {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch (_error) {
    return null;
  }
};

export const readFrequentlyIndices = (storage: StorageLike | null = getSafeLocalStorage()): number[] => {
  if (!storage) return [];

  try {
    const raw = storage.getItem(FREQUENTLY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (index): index is number => typeof index === 'number' && Number.isInteger(index) && index >= 0
    );
  } catch (_error) {
    return [];
  }
};

export const restoreFrequentlyEmojis = (
  emojis: IEmoji[] = [],
  storage: StorageLike | null = getSafeLocalStorage()
): IEmoji[] => {
  const seenIndices = new Set<number>();
  const seenData = new Set<string>();
  return readFrequentlyIndices(storage)
    .filter(index => {
      if (seenIndices.has(index)) return false;
      seenIndices.add(index);
      return true;
    })
    .map(index => emojis[index])
    .filter((emoji): emoji is IEmoji => {
      if (!emoji || seenData.has(emoji.data)) return false;
      seenData.add(emoji.data);
      return true;
    });
};

export const saveFrequentlyEmojis = (
  emojis: IEmoji[] = [],
  customEmojis: IEmoji[] = [],
  storage: StorageLike | null = getSafeLocalStorage()
): void => {
  if (!storage) return;

  try {
    const indices = emojis
      .map(emoji => {
        const referenceIndex = customEmojis.indexOf(emoji);
        if (referenceIndex >= 0) return referenceIndex;
        return customEmojis.findIndex(item => item.data === emoji.data);
      })
      .filter(index => index >= 0);
    storage.setItem(FREQUENTLY_STORAGE_KEY, JSON.stringify(indices));
  } catch (_error) {
    // Storage can be full or blocked (private mode); the picker still works in memory.
  }
};

export const normalizeDimension = (value?: string | number | null): string | undefined => {
  if (value === undefined || value === null || value === '') return undefined;
  return typeof value === 'number' ? `${value}px` : String(value);
};

const SKIN_TONE_NAMES: Record<string, SkinTone> = {
  light: 1,
  'medium-light': 2,
  medium: 3,
  'medium-dark': 4,
  dark: 5
};

export const normalizeSkinTone = (value?: SkinToneInput): SkinTone | undefined => {
  if (value === undefined || value === null || value === '' || value === 0 || value === '0') {
    return undefined;
  }
  if (typeof value === 'string') {
    const named = SKIN_TONE_NAMES[value.trim().toLowerCase()];
    if (named) return named;
  }
  const numeric = Number(value);
  return Number.isInteger(numeric) && numeric >= 1 && numeric <= 5
    ? (numeric as SkinTone)
    : undefined;
};

export const resolveEmojiSkinTone = (
  emoji: IEmoji,
  skinTone?: SkinToneInput
): IEmoji => {
  const tone = normalizeSkinTone(skinTone);
  if (!tone || !emoji || !emoji.skinVariations) return emoji;
  const variant = emoji.skinVariations[String(tone)];
  return variant ? { ...emoji, data: variant } : emoji;
};

export const findEmojiSource = (
  emoji: IEmoji,
  emojis: IEmoji[] = []
): IEmoji | undefined => {
  if (!emoji) return undefined;
  const direct = (emojis || []).find(item => item && item.data === emoji.data);
  if (direct) return direct;
  return (emojis || []).find(item => {
    if (!item || !item.skinVariations) return false;
    return Object.values(item.skinVariations).includes(emoji.data);
  });
};

const parseVersion = (value?: string | null): number[] | null => {
  if (!value) return null;
  const parts = String(value)
    .trim()
    .split('.')
    .map(part => Number.parseInt(part, 10));
  if (!parts.length || parts.some(part => Number.isNaN(part))) return null;
  return parts;
};

const compareVersions = (left: number[], right: number[]): number => {
  const length = Math.max(left.length, right.length);
  for (let index = 0; index < length; index += 1) {
    const a = left[index] ?? 0;
    const b = right[index] ?? 0;
    if (a !== b) return a - b;
  }
  return 0;
};

export const filterEmojisByVersion = (
  emojis: IEmoji[] = [],
  maxEmojiVersion?: string | null
): IEmoji[] => {
  const list = emojis || [];
  const max = parseVersion(maxEmojiVersion);
  if (!max) return list;
  return list.filter(emoji => {
    if (!emoji) return false;
    if (!emoji.addedIn) return true;
    const version = parseVersion(emoji.addedIn);
    return !version || compareVersions(version, max) <= 0;
  });
};

export const getCategoryScrollTop = (offsetTop: number, hasSearch: boolean): number => {
  const reserved = hasSearch ? 88 : 44;
  return Math.max(0, offsetTop - reserved);
};
