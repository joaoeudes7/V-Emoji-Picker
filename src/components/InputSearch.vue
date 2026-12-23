<template>
  <div id="InputSearch">
    <div class="container-search">
      <input
        v-model="inputSearch"
        type="text"
        :placeholder="placeholder"
        :aria-label="placeholder"
      />
      <button
        v-if="inputSearch"
        type="button"
        class="clear-search"
        aria-label="Clear search"
        title="Clear search"
        @click="clear"
      >
        ×
      </button>
    </div>
  </div>
</template>

<script lang="ts">
import Vue from "vue";
import { t } from "../locale";
import { SEARCH_DEBOUNCE_MS } from "../core/picker";

export default Vue.extend({
  name: "InputSearch",
  props: {
    value: { type: String, default: "" },
    translator: { type: Function, default: undefined }
  },
  data() {
    return {
      inputSearch: this.value,
      listenInput: undefined as ReturnType<typeof setTimeout> | undefined,
      syncing: false
    };
  },
  computed: {
    placeholder(): string {
      const translate = (this.translator as ((term: string) => string) | undefined) || t;
      return translate("search");
    }
  },
  watch: {
    value(newValue: string) {
      if (newValue === this.inputSearch) return;
      this.syncing = true;
      this.inputSearch = newValue;
    },
    inputSearch(newValue: string) {
      if (this.syncing) {
        this.syncing = false;
        return;
      }
      clearTimeout(this.listenInput);
      this.listenInput = setTimeout(() => this.$emit("update", newValue), SEARCH_DEBOUNCE_MS);
    }
  },
  beforeDestroy() {
    clearTimeout(this.listenInput);
  },
  methods: {
    clear() {
      clearTimeout(this.listenInput);
      this.listenInput = undefined;
      this.syncing = true;
      this.inputSearch = "";
      this.$emit("update", "");
    }
  }
});
</script>

<style lang="scss" scoped>
#InputSearch {
  display: block;
  width: 100%;
  max-width: 100%;
}

.container-search {
  position: relative;
  display: block;
  box-sizing: border-box;
  width: 100%;
  margin: 5px 0;
  padding: 0 5%;

  input {
    width: 100%;
    font-size: 14px;
    padding: 6px 28px 6px 8px;
    box-sizing: border-box;
    border-radius: 8px;
    background: var(--ep-color-sbg);
    color: var(--ep-color-text);
    border: 1px solid var(--ep-color-border);
  }
}

.clear-search {
  position: absolute;
  top: 50%;
  right: calc(5% + 4px);
  transform: translateY(-50%);
  border: 0;
  background: transparent;
  color: var(--ep-color-text);
  cursor: pointer;
  font-size: 18px;
  line-height: 1;
  padding: 2px 4px;
}
</style>
