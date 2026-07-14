# Changelog

## Unreleased

### Added
- Minimal passing test: `tests/example.test.ts`.
- Dev dependency: `@vitejs/plugin-react` to support Vitest/Vite plugin.

### Changed
- Pinned `@radix-ui/react-slot` to `^1.3.0` to resolve install errors.
- Updated `vitest.config.ts` to dynamically import ESM plugin to avoid CJS/ESM issues.

### Notes
- ESLint reported multiple warnings/errors across the codebase (unescaped entities, unused vars, prefer-const, and explicit any usage).
- TypeScript check pending — run `npx tsc --noEmit` to list type errors.
