import { describe, expect, it } from 'vitest';
import {
  FREQUENTLY_STORAGE_KEY,
  buildEmojiMap,
  filterCategories,
  filterEmojisByVersion,
  filterMapBySearch,
  findEmojiSource,
  normalizeSkinTone,
  resolveEmojiSkinTone,
  getEmojisForCategory,
  getSearchResults,
  isEmojiExcluded,
  readFrequentlyIndices,
  restoreFrequentlyEmojis,
  saveFrequentlyEmojis,
  searchEmojis,
  updateFrequentlyList
} from '../../src/core/picker';
import { Category } from '../../src/models/Category';
import { emojisDefault } from '../../src/utils/emojis';
import { categoriesDefault } from '../../src/utils/categories';
import { createTranslator, i18n, resetLocale, t } from '../../src/locale';

class MemoryStorage {
  data = new Map<string, string>();
  getItem(key: string) {
    return this.data.has(key) ? this.data.get(key)! : null;
  }
  setItem(key: string, value: string) {
    this.data.set(key, value);
  }
}

describe('shared picker core', () => {
  it('excludes emojis by alias, data or object regardless of instance', () => {
    const clown = emojisDefault.find(emoji => emoji.data === '🤡')!;
    expect(isEmojiExcluded(clown, ['clown_face'])).toBe(true);
    expect(isEmojiExcluded(clown, ['CLOWN_FACE'])).toBe(true);
    expect(isEmojiExcluded(clown, ['🤡'])).toBe(true);
    expect(isEmojiExcluded(clown, [{ ...clown }])).toBe(true);
    expect(isEmojiExcluded(clown, ['rofl'])).toBe(false);
  });

  it('excludes categories by name or object', () => {
    const flags = new Category('Flags', '');
    expect(filterCategories(categoriesDefault, ['Flags']).some(c => c.name === 'Flags')).toBe(false);
    expect(filterCategories(categoriesDefault, [flags]).some(c => c.name === 'Flags')).toBe(false);
    expect(filterCategories(categoriesDefault, ['flags']).length).toBe(8);
  });

  it('builds map with frequently bucket and applies exceptEmojis', () => {
    const map = buildEmojiMap(emojisDefault, ['clown_face', '🤡', 'rofl']);
    expect(map.Frequently).toEqual([]);
    expect(map.Peoples.some(e => e.data === '🤡')).toBe(false);
    expect(map.Peoples.some(e => e.aliases.includes('rofl'))).toBe(false);
    expect(map.Flags.some(e => e.data === '🇧🇷')).toBe(true);
  });

  it('searches aliases and data across all categories', () => {
    const map = buildEmojiMap(emojisDefault);
    expect(searchEmojis(emojisDefault, 'rocket').some(e => e.data === '🚀')).toBe(true);
    expect(searchEmojis(emojisDefault, '🚀').some(e => e.data === '🚀')).toBe(true);

    const results = getSearchResults(map, 'rocket');
    expect(results.some(e => e.data === '🚀')).toBe(true);

    const byCategory = getEmojisForCategory(map, 'Peoples', 'rocket');
    expect(byCategory.some(e => e.data === '🚀')).toBe(false);

    const filteredMap = filterMapBySearch(map, 'rocket');
    expect(filteredMap.Places.some(e => e.data === '🚀')).toBe(true);
    expect(filteredMap.Peoples.length).toBe(0);
  });

  it('keeps frequently list unique and limited, and saves only valid indices', () => {
    const first = emojisDefault[0];
    const second = emojisDefault[1];
    let list = updateFrequentlyList([], first, 2);
    list = updateFrequentlyList(list, second, 2);
    list = updateFrequentlyList(list, { ...first }, 2);
    expect(list.length).toBe(2);
    expect(list.map(item => item.data)).toEqual([first.data, second.data]);

    const storage = new MemoryStorage();
    saveFrequentlyEmojis(list, emojisDefault, storage);
    const raw = JSON.parse(storage.getItem(FREQUENTLY_STORAGE_KEY)!);
    expect(raw).toEqual([emojisDefault.indexOf(first), emojisDefault.indexOf(second)]);
    expect(restoreFrequentlyEmojis(emojisDefault, storage).map(e => e.data)).toEqual(
      list.map(e => e.data)
    );
  });

  it('is resilient to missing or malformed storage (SSR/private mode)', () => {
    const brokenStorage = {
      getItem: () => '{not-json',
      setItem: () => {
        throw new Error('quota');
      }
    };
    expect(readFrequentlyIndices(brokenStorage)).toEqual([]);
    expect(restoreFrequentlyEmojis(emojisDefault, null)).toEqual([]);
    expect(() => saveFrequentlyEmojis([emojisDefault[0]], emojisDefault, brokenStorage)).not.toThrow();
    expect(readFrequentlyIndices({ getItem: () => JSON.stringify([0, -1, 'x', 1.5, 2]), setItem: () => {} })).toEqual([0, 2]);
  });

  it('filters emojis by Unicode version and keeps custom entries', () => {
    const emojis14 = filterEmojisByVersion(emojisDefault, '14.0');
    expect(emojis14.some(emoji => emoji.data === '😀')).toBe(true);
    expect(emojis14.some(emoji => emoji.data === '🫠')).toBe(true);
    expect(emojis14.some(emoji => emoji.data === '🪿')).toBe(false);
    expect(emojis14.some(emoji => emoji.data === '🫩')).toBe(false);
    expect(filterEmojisByVersion([{ data: 'x', category: 'Custom', aliases: ['x'] }], '14.0')).toHaveLength(1);
    expect(filterEmojisByVersion(emojisDefault, 'invalid')).toHaveLength(emojisDefault.length);
  });

  it('resolves skin tone variants and maps them back to the base emoji', () => {
    const thumbs = emojisDefault.find(emoji => emoji.data === '👍')!;
    expect(thumbs.skinVariations?.['1']).toBe('👍🏻');
    expect(normalizeSkinTone('light')).toBe(1);
    expect(normalizeSkinTone('5')).toBe(5);
    expect(normalizeSkinTone(0)).toBeUndefined();
    expect(resolveEmojiSkinTone(thumbs, 1).data).toBe('👍🏻');
    expect(resolveEmojiSkinTone(thumbs, 'dark').data).toBe('👍🏿');
    expect(resolveEmojiSkinTone(thumbs, 0)).toBe(thumbs);
    expect(findEmojiSource(resolveEmojiSkinTone(thumbs, 2), emojisDefault)?.data).toBe('👍');
  });

  it('creates independent translators without mutating global locale', () => {
    resetLocale();
    const pt = createTranslator({ search: 'Buscar', categories: { Peoples: 'Pessoas' } });
    const es = createTranslator({ search: 'Buscar ES', categories: { Peoples: 'Personas' } });
    expect(pt('search')).toBe('Buscar');
    expect(pt('categories.Peoples')).toBe('Pessoas');
    expect(es('search')).toBe('Buscar ES');
    expect(es('categories.Peoples')).toBe('Personas');
    expect(t('search')).toBe('Search ...');
    expect(t('categories.Peoples')).toBe('Peoples');
    resetLocale();
  });

  it('translates nested keys safely and merges partial category translations', () => {
    resetLocale();
    expect(t('categories.Peoples')).toBe('Peoples');
    expect(t('missing.key')).toBe('missing.key');
    expect(t('categories.__proto__')).toBe('categories.__proto__');

    i18n({ search: 'Buscar', categories: { Peoples: 'Pessoas' } });
    expect(t('search')).toBe('Buscar');
    expect(t('categories.Peoples')).toBe('Pessoas');
    expect(t('categories.Flags')).toBe('Flags');
    resetLocale();
  });
});

describe('Unicode emoji dataset', () => {
  it('contains Unicode 15 and 16 additions with aliases', () => {
    const byData = new Map(emojisDefault.map(emoji => [emoji.data, emoji]));
    expect(byData.get('🪿')?.aliases).toContain('goose');
    expect(byData.get('🪼')?.aliases).toContain('jellyfish');
    expect(byData.get('🫩')?.aliases).toContain('face_with_bags_under_eyes');
    expect(byData.get('🇨🇶')?.aliases).toContain('sark');
    expect(emojisDefault.length).toBeGreaterThan(1900);
  });

  it('preserves legacy aliases and fixes rofl alias (#101)', () => {
    const rofl = emojisDefault.find(emoji => emoji.data === '🤣');
    expect(rofl?.aliases).toEqual(expect.arrayContaining(['rofl', 'rolling_on_the_floor_laughing']));
    const relieved = emojisDefault.find(emoji => emoji.data === '😌');
    expect(relieved?.aliases).toEqual(expect.arrayContaining(['relaxed', 'relieved']));
  });

  it('deduplicates legacy entries in the picker map and keeps only known categories', () => {
    const map = buildEmojiMap(emojisDefault);
    const peoplesData = map.Peoples.map(emoji => emoji.data);
    expect(new Set(peoplesData).size).toBe(peoplesData.length);
    expect(new Set(emojisDefault.map(emoji => emoji.data)).size).toBe(1906);
    const valid = new Set(categoriesDefault.map(category => category.name));
    emojisDefault.forEach(emoji => {
      expect(valid.has(emoji.category)).toBe(true);
      expect(emoji.aliases.length).toBeGreaterThan(0);
    });
  });

  it('preserves legacy frequency indices and appends newer emojis at the end', () => {
    expect(emojisDefault[0].data).toBe('😀');
    expect(emojisDefault[8].data).toBe('😌');
    expect(emojisDefault[14].data).toBe('😌');
    expect(emojisDefault[1425].data).toBe('🇿🇼');
    expect(emojisDefault[1426].data).toBe('🫠');
    const storage = new MemoryStorage();
    storage.setItem(FREQUENTLY_STORAGE_KEY, JSON.stringify([8, 14, 1425]));
    const restored = restoreFrequentlyEmojis(emojisDefault, storage);
    expect(restored.map(emoji => emoji.data)).toEqual(['😌', '🇿🇼']);
  });
});
