<template>
  <div id="EmojiPicker" :class="['emoji-picker', { dark }]" :style="pickerStyle">
    <Categories
      v-if="showCategories"
      :categories="categoriesFiltered"
      :current="currentCategory"
      :translator="translator"
      @select="changeCategory"
    />
    <InputSearch
      v-if="showSearch"
      :value="filterEmoji"
      :translator="translator"
      @update="onSearch"
    />
    <EmojiList
      :data="mapEmojis"
      :category="currentCategory"
      :filter="filterEmoji"
      :emojiWithBorder="emojiWithBorder"
      :emojiSize="emojiSize"
      :emojisByRow="emojisByRow"
      :continuousList="continuousList"
      :hasSearch="showSearch"
      :layout="layout"
      :height="height"
      :translator="translator"
      :skinTone="skinTone"
      @select="onSelectEmoji"
      @scroll-category="onScrollCategory"
    >
      <template #noSearchResults="slotProps">
        <slot name="noSearchResults" v-bind="slotProps">No emojis found</slot>
      </template>
      <template #emoji="slotProps">
        <slot name="emoji" v-bind="slotProps">
          <span v-html="slotProps.emoji.data"></span>
        </slot>
      </template>
    </EmojiList>
  </div>
</template>

<script lang="ts">
import Vue from "vue";

import { IEmoji } from "./models/Emoji";
import { ICategory } from "./models/Category";

import { emojisDefault } from "./utils/emojis";
import { categoriesDefault } from "./utils/categories";
import {
  buildEmojiMap,
  filterCategories,
  filterEmojisByVersion,
  findEmojiSource,
  normalizeDimension,
  restoreFrequentlyEmojis,
  saveFrequentlyEmojis,
  updateFrequentlyList
} from "./core/picker";

import Categories from "./components/Categories.vue";
import EmojiList from "./components/EmojiList.vue";
import InputSearch from "./components/InputSearch.vue";

import { createTranslator, Translator } from "./locale";

export default Vue.extend({
  name: "VEmojiPicker",
  components: {
    Categories,
    EmojiList,
    InputSearch
  },
  props: {
    customEmojis: { type: Array, default: () => emojisDefault },
    customCategories: { type: Array, default: () => categoriesDefault },
    limitFrequently: { type: Number, default: 15 },
    emojisByRow: { type: Number, default: 5 },
    continuousList: { type: Boolean, default: false },
    emojiSize: { type: Number, default: 32 },
    emojiWithBorder: { type: Boolean, default: true },
    showSearch: { type: Boolean, default: true },
    showCategories: { type: Boolean, default: true },
    dark: { type: Boolean, default: false },
    initialCategory: { type: String, default: "Peoples" },
    exceptCategories: { type: Array, default: () => [] },
    exceptEmojis: { type: Array, default: () => [] },
    i18n: { type: Object, default: undefined },
    layout: { type: String, default: "grid" },
    width: { type: [String, Number], default: 325 },
    height: { type: [String, Number], default: 350 },
    skinTone: { type: [String, Number], default: 0 },
    maxEmojiVersion: { type: String, default: "" }
  },
  data() {
    return {
      mapEmojis: {} as Record<string, IEmoji[]>,
      currentCategory: this.initialCategory,
      filterEmoji: ""
    };
  },
  computed: {
    categoriesFiltered(): ICategory[] {
      return filterCategories(
        this.customCategories as ICategory[],
        this.exceptCategories as (ICategory | string)[]
      );
    },
    pickerStyle(): object {
      const width = normalizeDimension(this.width);
      return width ? { width } : {};
    },
    translator(): Translator {
      return createTranslator(this.i18n as Record<string, any>);
    },
    visibleEmojis(): IEmoji[] {
      return filterEmojisByVersion(
        this.customEmojis as IEmoji[],
        this.maxEmojiVersion as string
      );
    }
  },
  watch: {
    customEmojis(newEmojis: IEmoji[]) {
      if (newEmojis && newEmojis.length) this.rebuildMap();
    },
    maxEmojiVersion() {
      this.rebuildMap();
    },
    customCategories() {
      this.ensureCurrentCategory();
    },
    exceptEmojis: {
      handler() {
        this.rebuildMap();
      },
      deep: true
    },
    exceptCategories: {
      handler() {
        this.ensureCurrentCategory();
      },
      deep: true
    }
  },
  created() {
    this.ensureCurrentCategory();
    this.rebuildMap();
  },
  beforeDestroy() {
    this.mapEmojis = {};
  },
  methods: {
    ensureCurrentCategory() {
      const names = (this.customCategories as ICategory[]).map(c => c.name);
      const available = filterCategories(
        this.customCategories as ICategory[],
        this.exceptCategories as (ICategory | string)[]
      ).map(c => c.name);
      const candidate = names.includes(this.currentCategory) ? this.currentCategory : this.initialCategory;
      if (available.includes(candidate)) {
        this.currentCategory = candidate;
      } else {
        this.currentCategory = available[0] || names[0] || "";
      }
    },
    rebuildMap() {
      const source = this.customEmojis as IEmoji[];
      const map = buildEmojiMap(
        this.visibleEmojis,
        this.exceptEmojis as (IEmoji | string)[]
      );
      map.Frequently = filterEmojisByVersion(
        restoreFrequentlyEmojis(source),
        this.maxEmojiVersion as string
      );
      this.mapEmojis = map;
    },
    onSearch(term: string) {
      this.filterEmoji = term;
    },
    changeCategory(category: ICategory | string) {
      const item =
        typeof category === "string"
          ? (this.customCategories as ICategory[]).find(c => c.name === category)
          : category;
      if (!item) return;
      this.currentCategory = item.name;
      this.onChangeCategory(item);
    },
    onScrollCategory(name: string) {
      if (this.currentCategory === name) return;
      const category = (this.customCategories as ICategory[]).find(c => c.name === name);
      if (category) {
        this.currentCategory = name;
        this.onChangeCategory(category);
      }
    },
    updateFrequently(emoji: IEmoji) {
      const source = findEmojiSource(emoji, this.customEmojis as IEmoji[]) || emoji;
      const current = this.mapEmojis.Frequently || [];
      const list = updateFrequentlyList(current, source, this.limitFrequently);
      this.$set(this.mapEmojis, "Frequently", list);
      saveFrequentlyEmojis(list, this.customEmojis as IEmoji[]);
    },
    onSelectEmoji(emoji: IEmoji) {
      this.updateFrequently(emoji);
      this.$emit("select", emoji);
    },
    onChangeCategory(category: ICategory) {
      this.$emit("changeCategory", category);
    },
    reset() {
      this.filterEmoji = "";
      const available = filterCategories(
        this.customCategories as ICategory[],
        this.exceptCategories as (ICategory | string)[]
      ).map(c => c.name);
      this.currentCategory = available.includes(this.initialCategory)
        ? this.initialCategory
        : (available[0] || "");
    },
    clearSearch() {
      this.filterEmoji = "";
    }
  }
});
</script>

<style lang="scss" scoped>
.emoji-picker {
  --ep-color-bg: #f0f0f0;
  --ep-color-sbg: #f6f6f6;
  --ep-color-border: #e4e4e4;
  --ep-color-text: #4a4a4a;
  --ep-color-active: #009688;

  display: inline-flex;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-rendering: optimizeSpeed;
  flex-direction: column;
  align-items: center;
  background-color: var(--ep-color-bg);
  border-radius: 4px;
  border: 1px solid var(--ep-color-border);
  overflow: hidden;
  width: 325px;
  user-select: none;

  @media screen and (max-width: 325px) {
    width: 100%;
  }
}

.dark {
  --ep-color-bg: #191B1A;
  --ep-color-sbg: #212221;
  --ep-color-border: #3E3D42;
  --ep-color-text: #f0f0f0;
  --ep-color-active: #009688;
}
</style>
