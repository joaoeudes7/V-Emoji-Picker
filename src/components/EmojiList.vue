<template>
  <div id="Emojis">
    <div
      ref="container-emoji"
      class="container-emoji"
      :style="containerStyle"
      role="listbox"
      aria-label="Emojis"
      @keydown="onKeydown"
      @scroll.passive="onScroll"
    >
      <template v-if="continuousList">
        <div
          v-for="(category, category_name) in dataFilteredByCategory"
          :key="category_name"
          :ref="category_name"
        >
          <CategoryLabel
            v-show="category.length"
            :name="category_name"
            :translator="translator"
          />
          <div v-if="category.length" class="grid-emojis" :style="gridDynamic">
            <EmojiItem
              v-for="(emoji, index_e) in category"
              :key="`${category_name}-${emoji.data}-${index_e}`"
              :emoji="emoji"
              :size="emojiSize"
              :withBorder="emojiWithBorder"
              :skinTone="skinTone"
              @click="onSelect"
            >
              <template #emoji="slotProps">
                <slot name="emoji" v-bind="slotProps">
                  <span v-html="slotProps.emoji.data"></span>
                </slot>
              </template>
            </EmojiItem>
          </div>
        </div>
      </template>
      <template v-else>
        <div v-if="dataFiltered.length" class="grid-emojis" :style="gridDynamic">
          <EmojiItem
            v-for="(emoji, index) in dataFiltered"
            :key="`${emoji.data}-${index}`"
            :emoji="emoji"
            :size="emojiSize"
            :withBorder="emojiWithBorder"
            :skinTone="skinTone"
            @click="onSelect"
          >
            <template #emoji="slotProps">
              <slot name="emoji" v-bind="slotProps">
                <span v-html="slotProps.emoji.data"></span>
              </slot>
            </template>
          </EmojiItem>
        </div>
      </template>
      <div v-if="!hasResults" class="empty-state">
        <slot name="noSearchResults" :filter="filter">No emojis found</slot>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import Vue from "vue";
import { IEmoji } from "../models/Emoji";
import {
  filterMapBySearch,
  getCategoryScrollTop,
  getEmojisForCategory,
  getSearchResults,
  normalizeDimension
} from "../core/picker";
import EmojiItem from "./EmojiItem.vue";
import CategoryLabel from "./CategoryLabel.vue";

export default Vue.extend({
  name: "EmojiList",
  components: { EmojiItem, CategoryLabel },
  props: {
    data: { type: Object, required: true },
    emojisByRow: { type: Number, required: true },
    emojiWithBorder: { type: Boolean, default: true },
    emojiSize: { type: Number, default: 32 },
    filter: { type: String, default: "" },
    continuousList: { type: Boolean, default: false },
    category: { type: String, default: "" },
    hasSearch: { type: Boolean, default: false },
    layout: { type: String, default: "grid" },
    height: { type: [String, Number], default: 350 },
    translator: { type: Function, default: undefined },
    skinTone: { type: [String, Number], default: 0 }
  },
  computed: {
    gridDynamic(): object {
      if (this.layout === "flex") {
        return {
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between"
        };
      }
      const percent = 100 / this.emojisByRow;
      return {
        gridTemplateColumns: `repeat(${this.emojisByRow}, ${percent}%)`
      };
    },
    containerStyle(): object {
      const height = normalizeDimension(this.height);
      return height ? { height } : {};
    },
    dataFiltered(): IEmoji[] {
      if (this.filter.trim()) {
        return getSearchResults(this.data, this.filter);
      }
      return getEmojisForCategory(this.data, this.category, this.filter);
    },
    dataFilteredByCategory(): Record<string, IEmoji[]> {
      return filterMapBySearch(this.data, this.filter);
    },
    hasResults(): boolean {
      if (this.continuousList) {
        return Object.values(this.dataFilteredByCategory).some(list => list.length > 0);
      }
      return this.dataFiltered.length > 0;
    },
    categories(): string[] {
      return Object.keys(this.data || {});
    },
    containerEmoji(): HTMLElement | null {
      return (this.$refs["container-emoji"] as HTMLElement) || null;
    }
  },
  watch: {
    data() {
      this.resetScroll();
    },
    filter() {
      this.resetScroll();
    },
    category(newValue: string) {
      if (this.continuousList) {
        const element = this.getCategoryElement(newValue);
        if (element && this.containerEmoji) {
          this.containerEmoji.scrollTop = getCategoryScrollTop(element.offsetTop, this.hasSearch);
        }
      } else {
        this.resetScroll();
      }
    }
  },
  methods: {
    resetScroll() {
      if (this.containerEmoji) this.containerEmoji.scrollTop = 0;
    },
    getCategoryElement(name: string): HTMLElement | null {
      const ref = (this.$refs as any)[name];
      const item = Array.isArray(ref) ? ref[0] : ref;
      if (!item) return null;
      return (item.$el as HTMLElement) || (item as HTMLElement);
    },
    onSelect(emoji: IEmoji) {
      this.$emit("select", emoji);
    },
    onScroll() {
      if (!this.continuousList || !this.containerEmoji) return;
      const top = this.containerEmoji.scrollTop + (this.hasSearch ? 88 : 44) + 1;
      let activeName = this.category;
      for (const name of this.categories) {
        const element = this.getCategoryElement(name);
        if (element && element.offsetTop <= top) activeName = name;
      }
      if (activeName && activeName !== this.category) {
        this.$emit("scroll-category", activeName);
      }
    },
    onKeydown(event: KeyboardEvent) {
      const keys = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"];
      if (!keys.includes(event.key) || !this.containerEmoji) return;
      const emojis = Array.from(
        this.containerEmoji.querySelectorAll<HTMLElement>("[data-emoji]")
      );
      const currentIndex = emojis.indexOf(event.target as HTMLElement);
      if (currentIndex < 0) return;
      event.preventDefault();
      const columns = this.layout === "flex" ? this.emojisByRow : this.emojisByRow;
      let next = currentIndex;
      if (event.key === "ArrowRight") next = currentIndex + 1;
      if (event.key === "ArrowLeft") next = currentIndex - 1;
      if (event.key === "ArrowDown") next = currentIndex + columns;
      if (event.key === "ArrowUp") next = currentIndex - columns;
      if (next >= 0 && next < emojis.length) {
        emojis[next].focus();
      }
    }
  }
});
</script>

<style lang="scss" scoped>
#Emojis {
  font-family: Twemoji, NotomojiColor, Notomoji, EmojiOne Color, Symbola, Noto,
    Segoe UI Emoji, OpenSansEmoji, monospace;
  display: block;
  width: 100%;
  max-width: 100%;
  color: var(--ep-color-text);

  ::-webkit-scrollbar {
    border-radius: 4px;
    width: 4px;
    overflow: hidden;
  }
}

.container-emoji {
  overflow-x: hidden;
  overflow-y: scroll;
  height: 350px;
}

.grid-emojis {
  display: grid;
  margin: 5px 0;
  justify-items: center;
}

.empty-state {
  padding: 24px 12px;
  text-align: center;
  font-size: 0.9em;
  color: var(--ep-color-text);
  opacity: 0.75;
}
</style>
