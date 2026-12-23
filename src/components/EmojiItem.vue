<template>
  <span
    :class="['emoji', { border: withBorder }]"
    :style="styleSize"
    role="button"
    tabindex="0"
    :aria-label="label"
    :title="label"
    :data-emoji="resolvedEmoji.data"
    @click="onClick"
    @keydown.enter.prevent="onClick"
    @keydown.space.prevent="onClick"
  >
    <slot name="emoji" :emoji="resolvedEmoji" :size="size" :withBorder="withBorder">
      <span v-html="resolvedEmoji.data"></span>
    </slot>
  </span>
</template>

<script lang="ts">
import Vue from "vue";
import { IEmoji } from "../models/Emoji";
import { resolveEmojiSkinTone } from "../core/picker";

export default Vue.extend({
  name: "EmojiItem",
  props: {
    emoji: { type: Object, required: true },
    size: { type: Number, default: 32 },
    withBorder: { type: Boolean, default: true },
    skinTone: { type: [String, Number], default: 0 }
  },
  computed: {
    resolvedEmoji(): IEmoji {
      return resolveEmojiSkinTone(this.emoji as IEmoji, this.skinTone as string | number);
    },
    label(): string {
      const emoji = this.emoji as IEmoji;
      return (emoji.aliases && emoji.aliases[0]) || emoji.data;
    },
    styleSize(): object {
      return {
        fontSize: `${this.size - 5}px`,
        lineHeight: `${this.size}px`,
        height: `${this.size}px`,
        width: `${this.size}px`
      };
    }
  },
  methods: {
    onClick() {
      this.$emit("click", this.resolvedEmoji);
    }
  }
});
</script>

<style lang="scss" scoped>
.emoji {
  display: inline-block;
  text-align: center;
  padding: 3px;
  box-sizing: content-box;
  overflow: hidden;
  transition: transform 0.2s;
  cursor: pointer;

  &:hover {
    transform: scale(1.05);
  }

  &:focus-visible {
    outline: 2px solid var(--ep-color-active);
    border-radius: 8px;
  }
}

.border:hover {
  background: #00000010;
  border-radius: 8px;
}
</style>
