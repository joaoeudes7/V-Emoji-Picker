<template>
  <div id="Categories" role="tablist" aria-label="Emoji categories">
    <div
      v-for="category in categories"
      :key="category.name"
      :class="['category', { active: category.name === current }]"
      role="button"
      tabindex="0"
      :aria-label="labelFor(category.name)"
      :aria-pressed="category.name === current ? 'true' : 'false'"
      :title="labelFor(category.name)"
      @click="onSelect(category)"
      @keydown.enter.prevent="onSelect(category)"
      @keydown.space.prevent="onSelect(category)"
    >
      <CategoryItem :label="labelFor(category.name)" :icon="category.icon" />
    </div>
  </div>
</template>

<script lang="ts">
import Vue from "vue";
import { ICategory } from "../models/Category";
import { t } from "../locale";
import CategoryItem from "./CategoryItem.vue";

export default Vue.extend({
  name: "Categories",
  components: { CategoryItem },
  props: {
    categories: { type: Array, default: () => [] },
    current: { type: String, default: "" },
    translator: { type: Function, default: undefined }
  },
  methods: {
    labelFor(name: string): string {
      const translate = (this.translator as ((term: string) => string) | undefined) || t;
      return translate(`categories.${name}`);
    },
    onSelect(category: ICategory) {
      this.$emit("select", category);
    }
  }
});
</script>

<style lang="scss" scoped>
#Categories {
  display: flex;
  width: 100%;
  flex-direction: row;
  align-items: center;
  border-bottom: 1px solid var(--ep-color-border);
  background: var(--ep-color-bg);
  overflow-x: auto;
}

.category {
  flex: 1;
  padding: 5px;
  text-align: center;
  cursor: pointer;

  &.active {
    border-bottom: 3px solid var(--ep-color-active);
    filter: saturate(3);
    padding-bottom: 2px;
  }

  & > img {
    width: 22px;
    height: 22px;
  }

  &:hover {
    filter: saturate(3);
  }

  &:focus-visible {
    outline: 2px solid var(--ep-color-active);
    outline-offset: -2px;
  }
}
</style>
