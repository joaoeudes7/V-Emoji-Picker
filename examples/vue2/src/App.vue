<template>
  <div>
    <VEmojiPicker
      :exceptEmojis="['clown_face']"
      :exceptCategories="['Flags']"
      @select="selected = $event"
      @changeCategory="category = $event"
    />
    <p v-if="selected">Selected: {{ selected.data }} ({{ selected.aliases[0] }})</p>
    <p v-if="category">Category: {{ category.name }}</p>
  </div>
</template>

<script>
import { VEmojiPicker } from 'v-emoji-picker';

export default {
  components: { VEmojiPicker },
  data: () => ({ selected: null, category: null })
};
</script>
