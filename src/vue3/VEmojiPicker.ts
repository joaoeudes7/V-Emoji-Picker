import {
  computed,
  defineComponent,
  h,
  type PropType,
  ref,
  watch
} from 'vue';
import { ICategory } from '../models/Category';
import { IEmoji } from '../models/Emoji';
import { MapEmojis } from '../models/MapEmojis';
import {
  buildEmojiMap,
  filterCategories,
  filterEmojisByVersion,
  filterMapBySearch,
  findEmojiSource,
  getCategoryScrollTop,
  getEmojisForCategory,
  getSearchResults,
  normalizeDimension,
  resolveEmojiSkinTone,
  restoreFrequentlyEmojis,
  saveFrequentlyEmojis,
  SEARCH_DEBOUNCE_MS,
  updateFrequentlyList
} from '../core/picker';
import { categoriesDefault } from '../utils/categories';
import { emojisDefault } from '../utils/emojis';
import { createTranslator, LocaleMessages, Translator } from '../locale';
import { injectStyle, VUE3_STYLES } from './style';

const isActivationKey = (event: KeyboardEvent) => event.key === 'Enter' || event.key === ' ';

export default defineComponent({
  name: 'VEmojiPicker',
  props: {
    customEmojis: { type: Array as PropType<IEmoji[]>, default: () => emojisDefault },
    customCategories: { type: Array as PropType<ICategory[]>, default: () => categoriesDefault },
    limitFrequently: { type: Number, default: 15 },
    emojisByRow: { type: Number, default: 5 },
    continuousList: { type: Boolean, default: false },
    emojiSize: { type: Number, default: 32 },
    emojiWithBorder: { type: Boolean, default: true },
    showSearch: { type: Boolean, default: true },
    showCategories: { type: Boolean, default: true },
    dark: { type: Boolean, default: false },
    initialCategory: { type: String, default: 'Peoples' },
    exceptCategories: { type: Array as PropType<(ICategory | string)[]>, default: () => [] },
    exceptEmojis: { type: Array as PropType<(IEmoji | string)[]>, default: () => [] },
    i18n: { type: Object as PropType<Partial<LocaleMessages>>, default: undefined },
    layout: { type: String as PropType<'grid' | 'flex'>, default: 'grid' },
    width: { type: [String, Number] as PropType<string | number>, default: 325 },
    height: { type: [String, Number] as PropType<string | number>, default: 350 },
    skinTone: { type: [String, Number] as PropType<string | number>, default: 0 },
    maxEmojiVersion: { type: String, default: '' }
  },
  emits: ['select', 'changeCategory'],
  setup(props, { emit, expose }) {
    injectStyle(VUE3_STYLES);

    const mapEmojis = ref<MapEmojis>({});
    const currentCategory = ref(props.initialCategory);
    const filterEmoji = ref('');
    const searchInput = ref('');
    const containerEl = ref<HTMLElement | null>(null);
    const categoryElements = new Map<string, HTMLElement>();
    let searchTimer: ReturnType<typeof setTimeout> | undefined;

    const categoriesFiltered = computed(() =>
      filterCategories(props.customCategories, props.exceptCategories)
    );

    const translator = computed<Translator>(() => createTranslator(props.i18n));
    const translate = (term: string) => translator.value(term);
    const placeholder = computed(() => translate('search'));
    const pickerStyle = computed(() => {
      const width = normalizeDimension(props.width);
      return width ? { width } : {};
    });
    const containerStyle = computed(() => {
      const height = normalizeDimension(props.height);
      return height ? { height } : {};
    });
    const gridStyle = computed(() => {
      if (props.layout === 'flex') {
        return {
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between'
        };
      }
      return {
        gridTemplateColumns: `repeat(${props.emojisByRow}, ${100 / props.emojisByRow}%)`
      };
    });
    const dataFiltered = computed<IEmoji[]>(() => {
      if (filterEmoji.value.trim()) return getSearchResults(mapEmojis.value, filterEmoji.value);
      return getEmojisForCategory(mapEmojis.value, currentCategory.value);
    });
    const dataFilteredByCategory = computed(() =>
      filterMapBySearch(mapEmojis.value, filterEmoji.value)
    );
    const visibleEmojis = computed(() =>
      filterEmojisByVersion(props.customEmojis, props.maxEmojiVersion)
    );

    const ensureCurrentCategory = () => {
      const available = categoriesFiltered.value.map(category => category.name);
      const allNames = props.customCategories.map(category => category.name);
      const candidate = allNames.includes(currentCategory.value)
        ? currentCategory.value
        : props.initialCategory;
      currentCategory.value = available.includes(candidate)
        ? candidate
        : (available[0] || allNames[0] || '');
    };

    const rebuildMap = () => {
      const map = buildEmojiMap(visibleEmojis.value, props.exceptEmojis);
      map.Frequently = filterEmojisByVersion(
        restoreFrequentlyEmojis(props.customEmojis),
        props.maxEmojiVersion
      );
      mapEmojis.value = map;
    };

    const resetScroll = () => {
      if (containerEl.value) containerEl.value.scrollTop = 0;
    };

    const clearSearch = () => {
      if (searchTimer) clearTimeout(searchTimer);
      searchTimer = undefined;
      searchInput.value = '';
      filterEmoji.value = '';
    };

    const reset = () => {
      clearSearch();
      ensureCurrentCategory();
      const available = categoriesFiltered.value.map(category => category.name);
      currentCategory.value = available.includes(props.initialCategory)
        ? props.initialCategory
        : (available[0] || '');
    };

    const onSearchInput = (value: string) => {
      searchInput.value = value;
      if (searchTimer) clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        filterEmoji.value = value;
      }, SEARCH_DEBOUNCE_MS);
    };

    const changeCategory = (categoryOrName: ICategory | string) => {
      const category =
        typeof categoryOrName === 'string'
          ? props.customCategories.find(item => item.name === categoryOrName)
          : categoryOrName;
      if (!category) return;
      currentCategory.value = category.name;
      emit('changeCategory', category);
    };

    const onScrollCategory = (name: string) => {
      if (currentCategory.value === name) return;
      const category = props.customCategories.find(item => item.name === name);
      if (category) {
        currentCategory.value = name;
        emit('changeCategory', category);
      }
    };

    const updateFrequently = (emoji: IEmoji) => {
      const current = mapEmojis.value.Frequently || [];
      const list = updateFrequentlyList(current, emoji, props.limitFrequently);
      mapEmojis.value = { ...mapEmojis.value, Frequently: list };
      saveFrequentlyEmojis(list, props.customEmojis);
    };

    const onSelectEmoji = (emoji: IEmoji) => {
      const resolved = resolveEmojiSkinTone(emoji, props.skinTone);
      const source = findEmojiSource(resolved, props.customEmojis) || emoji;
      updateFrequently(source);
      emit('select', resolved);
    };

    const emojiLabel = (emoji: IEmoji) => (emoji.aliases && emoji.aliases[0]) || emoji.data;

    const renderEmoji = (emoji: IEmoji, key: string) => {
      const resolved = resolveEmojiSkinTone(emoji, props.skinTone);
      return h('span', {
        key,
        class: ['emoji', { border: props.emojiWithBorder }],
        style: {
          fontSize: `${props.emojiSize - 5}px`,
          lineHeight: `${props.emojiSize}px`,
          height: `${props.emojiSize}px`,
          width: `${props.emojiSize}px`
        },
        role: 'button',
        tabindex: 0,
        'aria-label': emojiLabel(emoji),
        title: emojiLabel(emoji),
        'data-emoji': resolved.data,
        innerHTML: resolved.data,
        onClick: () => onSelectEmoji(emoji),
        onKeydown: (event: KeyboardEvent) => {
          if (isActivationKey(event)) {
            event.preventDefault();
            onSelectEmoji(emoji);
          }
        }
      });
    };

    const renderGrid = (emojis: IEmoji[], keyPrefix: string) =>
      h(
        'div',
        { class: 'grid-emojis', style: gridStyle.value },
        emojis.map((emoji, index) => renderEmoji(emoji, `${keyPrefix}-${emoji.data}-${index}`))
      );

    const onKeydown = (event: KeyboardEvent) => {
      if (!containerEl.value) return;
      const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
      if (!keys.includes(event.key)) return;
      const emojis = Array.from(
        containerEl.value.querySelectorAll<HTMLElement>('[data-emoji]')
      );
      const currentIndex = emojis.indexOf(event.target as HTMLElement);
      if (currentIndex < 0) return;
      event.preventDefault();
      let next = currentIndex;
      if (event.key === 'ArrowRight') next = currentIndex + 1;
      if (event.key === 'ArrowLeft') next = currentIndex - 1;
      if (event.key === 'ArrowDown') next = currentIndex + props.emojisByRow;
      if (event.key === 'ArrowUp') next = currentIndex - props.emojisByRow;
      if (next >= 0 && next < emojis.length) emojis[next].focus();
    };

    const onScroll = () => {
      if (!props.continuousList || !containerEl.value) return;
      const top = containerEl.value.scrollTop + (props.showSearch ? 88 : 44) + 1;
      let activeName = currentCategory.value;
      Object.keys(dataFilteredByCategory.value).forEach(name => {
        const element = categoryElements.get(name);
        if (element && element.offsetTop <= top) activeName = name;
      });
      if (activeName && activeName !== currentCategory.value) onScrollCategory(activeName);
    };

    const renderCategories = () => {
      if (!props.showCategories) return null;
      return h(
        'div',
        { id: 'Categories', role: 'tablist', 'aria-label': 'Emoji categories' },
        categoriesFiltered.value.map(category => {
          const label = translate(`categories.${category.name}`);
          const active = category.name === currentCategory.value;
          return h(
            'div',
            {
              key: category.name,
              class: ['category', { active }],
              role: 'button',
              tabindex: 0,
              'aria-label': label,
              'aria-pressed': active ? 'true' : 'false',
              title: label,
              onClick: () => changeCategory(category),
              onKeydown: (event: KeyboardEvent) => {
                if (isActivationKey(event)) {
                  event.preventDefault();
                  changeCategory(category);
                }
              }
            },
            [
              h('span', {
                class: 'svg',
                title: label,
                innerHTML: category.icon
              })
            ]
          );
        })
      );
    };

    const renderSearch = () => {
      if (!props.showSearch) return null;
      return h('div', { id: 'InputSearch' }, [
        h('div', { class: 'container-search' }, [
          h('input', {
            type: 'text',
            value: searchInput.value,
            placeholder: placeholder.value,
            'aria-label': placeholder.value,
            onInput: (event: Event) => onSearchInput((event.target as HTMLInputElement).value)
          }),
          searchInput.value
            ? h(
                'button',
                {
                  type: 'button',
                  class: 'clear-search',
                  'aria-label': 'Clear search',
                  title: 'Clear search',
                  onClick: clearSearch
                },
                '×'
              )
            : null
        ])
      ]);
    };

    const renderList = () => {
      let content;
      if (props.continuousList) {
        content = Object.entries(dataFilteredByCategory.value).map(([name, emojis]) => {
          if (!emojis.length) return null;
          const section = h('div', [
            h('div', { class: 'category-title' }, translate(`categories.${name}`)),
            renderGrid(emojis, name)
          ]);
          return h(
            'div',
            {
              key: name,
              ref: (element: any) => {
                const el = element && element.$el ? element.$el : element;
                if (el) categoryElements.set(name, el as HTMLElement);
              }
            },
            [section]
          );
        });
      } else if (dataFiltered.value.length) {
        content = renderGrid(dataFiltered.value, currentCategory.value || 'all');
      } else {
        content = h('div', { class: 'empty-state' }, 'No emojis found');
      }

      return h('div', { id: 'Emojis' }, [
        h(
          'div',
          {
            ref: containerEl,
            class: 'container-emoji',
            style: containerStyle.value,
            role: 'listbox',
            'aria-label': 'Emojis',
            onKeydown,
            onScroll
          },
          content
        )
      ]);
    };

    watch(
      () => props.customEmojis,
      newEmojis => {
        if (newEmojis && newEmojis.length) rebuildMap();
      }
    );
    watch(
      () => props.customCategories,
      () => ensureCurrentCategory()
    );
    watch(
      () => props.exceptEmojis,
      () => rebuildMap(),
      { deep: true }
    );
    watch(
      () => props.exceptCategories,
      () => ensureCurrentCategory(),
      { deep: true }
    );
    watch(
      () => props.maxEmojiVersion,
      () => rebuildMap()
    );
    watch(filterEmoji, () => resetScroll());
    watch(
      currentCategory,
      value => {
        if (props.continuousList) {
          const element = categoryElements.get(value);
          if (element && containerEl.value) {
            containerEl.value.scrollTop = getCategoryScrollTop(element.offsetTop, props.showSearch);
          }
        } else {
          resetScroll();
        }
      }
    );

    ensureCurrentCategory();
    rebuildMap();

    expose({ reset, clearSearch });

    return () =>
      h(
        'div',
        {
          id: 'EmojiPicker',
          class: ['emoji-picker', { dark: props.dark }],
          style: pickerStyle.value
        },
        [renderCategories(), renderSearch(), renderList()]
      );
  }
});
