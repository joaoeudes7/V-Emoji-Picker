<template>
  <div class="category-title">{{ label }}</div>
</template>

<script lang="ts">
import Vue from "vue";
import { t } from "../locale";

export default Vue.extend({
  name: "CategoryLabel",
  props: {
    name: { type: String, required: true },
    translator: { type: Function, default: undefined }
  },
  computed: {
    label(): string {
      const translate = (this.translator as ((term: string) => string) | undefined) || t;
      return translate(`categories.${this.name}`);
    }
  }
});
</script>

<style lang="scss" scoped>
.category-title {
  text-transform: uppercase;
  font-size: 0.8em;
  padding: 5px 0 0 16px;
  color: #676666;

  &:not(:first-of-type) {
    padding: 10px 0 0 16px;
  }
}
</style>
