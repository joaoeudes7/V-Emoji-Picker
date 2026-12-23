# V-Emoji-Picker

Native emoji picker component for **Vue 2 and Vue 3** with no runtime dependencies besides Vue.

[![npm](https://img.shields.io/npm/v/v-emoji-picker.svg?style=flat-square)](https://www.npmjs.com/package/v-emoji-picker)
[![bundlephobia](https://img.shields.io/bundlephobia/minzip/v-emoji-picker.svg?style=flat-square)](https://bundlephobia.com/result?p=v-emoji-picker@latest)
[![npm](https://img.shields.io/npm/dm/v-emoji-picker.svg?style=flat-square)](https://www.npmjs.com/package/v-emoji-picker)
[![vue2](https://img.shields.io/badge/vue-2.x-brightgreen.svg?style=flat-square)](https://v2.vuejs.org/)
[![vue3](https://img.shields.io/badge/vue-3.x-brightgreen.svg?style=flat-square)](https://vuejs.org/)
![example: Android](.demo.png)

Emoji data is generated from **Unicode 16.0** (1,906 emojis) and includes legacy aliases for backwards compatibility.

## Contents
- [Installation](#installation)
- [Usage with Vue 3](#usage-with-vue-3)
- [Usage with Vue 2](#usage-with-vue-2)
- [Props](#props)
- [Events](#events)
- [Methods](#methods)
- [Slots](#slots)
- [Custom emojis](#using-custom-emojis)
- [Custom categories](#using-custom-categories)
- [Excepting emojis and categories](#excepting-emojis-and-categories)
- [i18n](#i18n)
- [Package exports and CDN](#package-exports-and-cdn)
- [Development](#development)
- [Migration to 3.x](#migration-to-3x)
- [License](#license)

## Installation

```bash
npm install v-emoji-picker
# or
yarn add v-emoji-picker
```

`vue` is a peer dependency. Supported versions: `^2.6.11 || ^2.7.0 || ^3.2.25`.

> Existing Vue 2 applications keep importing from the package root (`v-emoji-picker`).
> Vue 3 applications import from the dedicated `v-emoji-picker/vue3` entry.

## Usage with Vue 3

```vue
<template>
  <VEmojiPicker @select="selectEmoji" @change-category="onCategory" />
</template>

<script setup>
import { VEmojiPicker } from 'v-emoji-picker/vue3';

function selectEmoji(emoji) {
  console.log(emoji); // { data, category, aliases }
}

function onCategory(category) {
  console.log(category);
}
</script>
```

Or install globally:

```js
import { createApp } from 'vue';
import App from './App.vue';
import VEmojiPicker from 'v-emoji-picker/vue3';

const app = createApp(App);
app.use(VEmojiPicker, { i18n: { search: 'Search...' } });
app.mount('#app');
```

## Usage with Vue 2

```vue
<template>
  <div id="app">
    <VEmojiPicker @select="selectEmoji" />
  </div>
</template>

<script>
import { VEmojiPicker } from 'v-emoji-picker';

export default {
  name: 'Demo',
  components: { VEmojiPicker },
  methods: {
    selectEmoji(emoji) {
      console.log(emoji);
    }
  }
};
</script>
```

Or install globally:

```js
import Vue from 'vue';
import VEmojiPicker from 'v-emoji-picker';

Vue.use(VEmojiPicker);
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `customEmojis` | `IEmoji[]` | `emojisDefault` | Emoji list (Unicode 16.0 by default). |
| `customCategories` | `ICategory[]` | `categoriesDefault` | Category list. |
| `limitFrequently` | `number` | `15` | Maximum number of frequently used emojis. |
| `emojisByRow` | `number` | `5` | Number of columns in grid layout and keyboard navigation width. |
| `continuousList` | `boolean` | `false` | Render all categories in one scrollable list. |
| `emojiSize` | `number` | `32` | Emoji size in pixels. |
| `emojiWithBorder` | `boolean` | `true` | Hover highlight for emoji items. |
| `showSearch` | `boolean` | `true` | Show search input. |
| `showCategories` | `boolean` | `true` | Show category bar. |
| `dark` | `boolean` | `false` | Dark theme. |
| `initialCategory` | `string` | `'Peoples'` | Initial category name. |
| `exceptCategories` | `(ICategory \| string)[]` | `[]` | Categories to hide (objects or names). |
| `exceptEmojis` | `(IEmoji \| string)[]` | `[]` | Emojis to hide (objects, unicode data or aliases). |
| `i18n` | `object` | `{}` | Partial translation overrides. |
| `layout` | `'grid' \| 'flex'` | `'grid'` | Emoji grid layout. |
| `width` | `string \| number` | `325` | Picker width (`number` is treated as px). |
| `height` | `string \| number` | `350` | Emoji list height (`number` is treated as px). |
| `skinTone` | `1-5 \| 'light' \| 'medium-light' \| 'medium' \| 'medium-dark' \| 'dark'` | `0` | Renders matching skin-tone variants when available. |
| `maxEmojiVersion` | `string` | `''` | Hides emojis added after the given Unicode version (for example `'14.0'`). |

```ts
interface IEmoji {
  data: string;
  category: string;
  aliases: string[];
  addedIn?: string;
  skinVariations?: Record<string, string>;
}

interface ICategory {
  name: string;
  icon: string;
}
```

## Events

| Event | Payload | Description |
| --- | --- | --- |
| `select` | `IEmoji` | Emitted when an emoji is selected. |
| `changeCategory` | `ICategory` | Emitted when the active category changes (click or continuous-list scroll). |

## Methods

Via template ref:

```js
// Vue 2: const picker = this.$refs.picker;
// Vue 3: const picker = ref();
picker.reset();       // clears search and restores initialCategory
picker.clearSearch(); // clears only the search field
```

Both methods are available in Vue 2 and Vue 3.

## Slots

| Slot | Props | Description |
| --- | --- | --- |
| `noSearchResults` | `{ filter }` | Replaces the default empty state when no emojis match. |
| `emoji` | `{ emoji, size, withBorder }` | Replaces the visual emoji content; click/keyboard selection remains on the wrapper. |

```vue
<VEmojiPicker>
  <template #noSearchResults="{ filter }">
    No emojis for "{{ filter }}"
  </template>
  <template #emoji="{ emoji }">
    <span v-html="toTwemoji(emoji.data)"></span>
  </template>
</VEmojiPicker>
```

## Using custom Emojis

Pass an array of `IEmoji` to `customEmojis`:

```js
const customEmojis = [
  { data: '😀', category: 'Peoples', aliases: ['grinning'] }
];
```

`data` can also be an SVG or image string, as it is rendered with `v-html`.

## Using custom Categories

Pass an array of `ICategory` to `customCategories`:

```js
const customCategories = [
  { name: 'Peoples', icon: '<svg>...</svg>' }
];
```

## Excepting emojis and categories

`exceptEmojis` accepts unicode values, aliases or full emoji objects, in any combination:

```vue
<VEmojiPicker :exceptEmojis="['clown_face', '🇧🇷', { data: '🤣' }]" />
<VEmojiPicker :exceptCategories="['Flags', { name: 'Foods' }]" />
```

## i18n

```js
const i18n = {
  search: 'Pesquisar...',
  categories: {
    Activity: 'Atividades',
    Flags: 'Bandeiras',
    Foods: 'Comida',
    Frequently: 'Frequentes',
    Objects: 'Objetos',
    Nature: 'Natureza',
    Peoples: 'Pessoas',
    Symbols: 'Símbolos',
    Places: 'Locais'
  }
};
```

```vue
<VEmojiPicker :i18n="i18n" />
```

Built-in locale files live in `src/locale/lang` (`enUK`, `esES`, `ptBR`, `ruRU`). Partial category translations are merged with the defaults. The `i18n` prop is scoped to each picker instance, so multiple pickers on the same page can use different translations without leaking into each other.

## Package exports and CDN

| Import | Target | Framework |
| --- | --- | --- |
| `v-emoji-picker` | `lib/vue2/v-emoji-picker.{esm.js,cjs}` | Vue 2 |
| `v-emoji-picker/vue2` | `lib/vue2/v-emoji-picker.{esm.js,cjs}` | Vue 2 |
| `v-emoji-picker/vue3` | `lib/vue3/v-emoji-picker.{esm.js,cjs}` | Vue 3 |

The Vue 2 build also ships an IIFE bundle at `lib/vue2/v-emoji-picker.iife.js` (`unpkg`/`jsdelivr` field), with Vue kept external as global `Vue`. Styles are injected at runtime on the client; SSR imports are safe and access `localStorage`/`document` only behind guards.

## Development

Requires Node.js `>=20.19.0`.

```bash
npm ci
npm run lint
npm run typecheck
npm test            # builds both entries and runs core + Vue 2 + Vue 3 tests
npm run verify:package
```

The emoji dataset can be regenerated with:

```bash
node scripts/update-emojis.mjs
```

A scheduled GitHub Actions workflow runs the same script monthly and opens a PR after lint, typecheck, tests and package verification pass.

## Migration to 3.x

See [MIGRATION.md](MIGRATION.md) and [CHANGELOG.md](CHANGELOG.md).

## License

MIT
