<script setup>
import { ref } from 'vue';
import { VEmojiPicker } from 'v-emoji-picker/vue3';

const selected = ref(null);
const category = ref(null);
</script>

<template>
  <VEmojiPicker
    :exceptEmojis="['clown_face']"
    :exceptCategories="['Flags']"
    :layout="'flex'"
    @select="selected = $event"
    @change-category="category = $event"
  />
  <p v-if="selected">Selected: {{ selected.data }} ({{ selected.aliases[0] }})</p>
  <p v-if="category">Category: {{ category.name }}</p>
</template>
