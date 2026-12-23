<template>
  <div>
    <div>
      <VEmojiPicker
        v-if="visible"
        :customEmojis="emojis"
        :continuousList="true"
        :dark="true"
      />
    </div>
    <button @click="changeEmojis">Change</button>
    <button @click="changeVisibleEmojis">Toggle View</button>
  </div>
</template>

<script lang="ts">
import Vue from 'vue';
import { VEmojiPicker, emojisDefault } from './index';

export default Vue.extend({
  name: 'AppTestUI',
  components: { VEmojiPicker },
  data() {
    return {
      emojis: emojisDefault,
      visible: true
    };
  },
  methods: {
    changeEmojis() {
      this.emojis = emojisDefault.slice(0, 8);
    },
    changeVisibleEmojis() {
      this.visible = !this.visible;
    }
  }
});
</script>
