# Contributing

Thank you for considering a contribution! Please follow the [Code of Conduct](CODE_OF_CONDUCT.md).

## Development setup

Requires Node.js `>=20.19.0`.

```bash
npm ci
npm run lint
npm run typecheck
npm test
npm run verify:package
```

## Pull Request process

1. Open an issue first for large features or breaking changes.
2. Create a focused branch from `master`.
3. Keep the Vue 2 (`src/**` root entry) and Vue 3 (`src/vue3/**`) entries working. Shared logic belongs in `src/core/`.
4. Add or update tests in `tests/core`, `tests/vue2` and `tests/vue3` for behavior in both entries when applicable.
5. Run `npm run lint`, `npm run typecheck`, `npm test` and `npm run verify:package` before opening the PR.
6. Update `Readme.md`, `CHANGELOG.md` and `MIGRATION.md` when public behavior changes.
7. Do not weaken tests or disable checks to make CI pass.
8. Use [Semantic Versioning](https://semver.org/) for releases.

By contributing, you agree that your contributions are licensed under the MIT License.
