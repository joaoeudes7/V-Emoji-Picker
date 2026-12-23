# Migration Guide

## From 2.x to 3.x

### Vue 2 applications

No template change is required. The root entry (`v-emoji-picker`) remains the Vue 2 build:

```js
import { VEmojiPicker } from 'v-emoji-picker';
// or
import VEmojiPicker from 'v-emoji-picker';
Vue.use(VEmojiPicker);
```

Changes to review:

- Deep imports such as `v-emoji-picker/lib/v-emoji-picker.cjs.js` moved to the package exports. Use `v-emoji-picker` or `v-emoji-picker/vue2`.
- `exceptEmojis` now intentionally matches aliases and unicode values in addition to emoji objects. If you previously passed `['clown_face']` expecting it to be ignored, it now excludes that emoji as expected.
- `initialCategory` is no longer mutated when invalid; the active category is resolved internally.
- Vue 2.6 remains supported; Vue 2.7 is recommended. Vue 2 itself is EOL upstream.

### Vue 3 applications

Vue 3 uses the `v-emoji-picker/vue3` entry:

```js
import VEmojiPicker, { VEmojiPicker as Component } from 'v-emoji-picker/vue3';

app.use(VEmojiPicker, {
  i18n: { search: 'Buscar...' }
});
```

or locally:

```vue
<script setup>
import { VEmojiPicker } from 'v-emoji-picker/vue3';
</script>

<template>
  <VEmojiPicker @select="onSelect" @change-category="onCategory" />
</template>
```

Notes:

- The default export is a Vue 3 plugin object with `install(app, options)`; the named export is the component.
- `@click.native` is not needed on the Vue 3 entry; `select` is emitted by the component.
- The `next-vue3` branch contribution (Composition API, layout/width/height direction) was used as reference; this release keeps one shared core and a dedicated Vue 3 adapter instead of replacing Vue 2 support.

### Props and methods

All existing props keep their names and defaults. New props: `layout`, `width`, `height`, `skinTone`, `maxEmojiVersion`.
New methods exposed through a template ref: `reset()`, `clearSearch()`.
The `i18n` prop is now instance-scoped instead of mutating the global locale.

### Emoji data

The bundled dataset was updated to Unicode 16.0 (emoji-datasource 16.0.0). Existing aliases are preserved; new emojis may add entries in `customEmojis` snapshots. If your application compares exact emoji counts, update expectations. Custom emoji lists are unaffected.
