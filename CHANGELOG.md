# Changelog

All notable changes to this project are documented here.

## [3.1.0] - 2026-12-23

### Added
- Scoped `emoji` slot and `noSearchResults` slot for Vue 2 and Vue 3 (#46).
- Vue 3 adapter migrated to an SFC `<template>` implementation.

## [3.0.0] - 2026-12-23

### Added
- Vue 3 support through the dedicated `v-emoji-picker/vue3` entry, while keeping the root entry compatible with Vue 2 (issue #109).
- Shared framework-agnostic picker core used by both Vue 2 and Vue 3 implementations.
- `layout` (`grid` / `flex`), `width` and `height` props, based on the pending `next-vue3` branch work.
- `reset()` and `clearSearch()` component methods (issue #106).
- Accessible roles, labels, keyboard activation and arrow-key navigation for categories/emojis.
- Search clear button and empty-state message.
- CI workflow covering Node 20/22/24/26, lint, typecheck, tests and package verification.
- Package verification script that runs `npm pack`, validates exports and imports both entries in isolated consumer projects.
- `skinTone` prop with Unicode skin-tone variants for emojis that support them (issue #88).
- `maxEmojiVersion` prop and `addedIn` metadata to filter emojis by Unicode version (issue #63).
- Per-instance `i18n` translators; multiple pickers no longer mutate or leak global translations.
- SSR render tests for Vue 2 and Vue 3, plus continuous-list scroll regression tests.
- Scheduled GitHub Actions workflow to refresh the emoji dataset and open a PR.

### Changed
- Emoji dataset regenerated from emoji-datasource 16.0.0 (Unicode 16.0), covering Unicode 15.0/15.1/16.0 additions (issue #122).
- Search now searches across all categories when a query is active (issue #84).
- Continuous list labels now use the active i18n translations (issue #87).
- Build migrated from Vue CLI/Rollup 2 to Vite 7 library mode; tests migrated to Vitest.
- TypeScript, ESLint and Node tooling modernized; `yarn.lock` replaced with `package-lock.json`.
- Removed runtime dependencies `vue-class-component` and `vue-property-decorator`; components use plain Options API.
- Package now exposes an `exports` map with separate types for Vue 2 and Vue 3.
- `exceptCategories` and `exceptEmojis` accept names/aliases/data strings as well as objects.
- Breaking: deep imports changed to `lib/vue2/*` and `lib/vue3/*`; use the documented package entry points.

### Fixed
- `exceptEmojis` now works with aliases, unicode values and object references (issues #116 and PR #86).
- Continuous list categories are translated (issue #87).
- Category switching resets scroll in non-continuous mode (issue #98).
- Added `rolling_on_the_floor_laughing` alias for `🤣` (issue #101).
- Removed duplicate `😌` entry by merging its aliases.
- localStorage access is guarded for SSR/private mode and malformed JSON no longer breaks the picker.
- Frequently used emojis are saved as a limited, deduplicated list.
- Partial i18n objects no longer discard untranslated default categories; prototype-polluting keys are ignored.

### Security
- Replaced the obsolete Vue CLI 4 / webpack 4 dependency tree with current Vite/Vitest/ESLint equivalents, removing the old vulnerable toolchain from the package.
