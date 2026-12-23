<template>
  <span class="svg" :style="styleSVG" :title="label" v-html="icon"></span>
</template>

<script lang="ts">
import Vue from "vue";

export default Vue.extend({
  name: "CategoryItem",
  props: {
    label: { type: String, required: true },
    icon: { type: String, required: true },
    styles: { type: Object, default: () => ({}) }
  },
  computed: {
    styleSVG(): object {
      return { ...this.styles };
    }
  }
});
</script>

<style scoped lang="scss">
.svg {
  display: inline-block;
  vertical-align: middle;
}
</style>
