# Agents instructions for this repository

## Build, lint, and type-check commands

- Install dependencies: `npm install`
- Build (production bundle + vault deploy copy): `npm run build`
- Dev watch build (bundle only, no deploy copy): `npm run dev`
- Lint: `npm run lint`
- Type-check: `npm run check`

There is currently no test runner configured in `package.json`, so there is no single-test command yet.

## High-level architecture

- This is a single-entry Obsidian plugin:
  - Runtime entrypoint: `main.ts`
  - Metadata: `manifest.json`
  - Styles: `styles.css`
  - Compatibility map: `versions.json`
- `main.ts` registers one left ribbon action (`terminal`) and launches a terminal from the vault path:
  - Windows: prefers `wt.exe` with default Windows Terminal profile (`-d <vaultPath>`), falls back to `cmd.exe`
  - macOS: `open -a Terminal`
  - Linux: `x-terminal-emulator`
- Build/deploy flow is centralized in `esbuild.config.mjs`:
  1. Bundle `main.ts` to `main.js`
  2. On production builds, read `build.config.json` and `manifest.json`
  3. Copy `main.js`, `manifest.json`, `styles.css`, `versions.json` to `<vaultPath>/.obsidian/plugins/<manifest.id>`

## Key conventions in this codebase

- Keep this plugin desktop-oriented (`manifest.json` has `"isDesktopOnly": true`) because terminal launching depends on desktop environment capabilities.
- `build.config.json` is machine-local configuration (gitignored). Use `build.config.example.json` as the template and require a valid `vaultPath`.
- Do not hardcode plugin output folder names in build logic; derive from `manifest.json` `id`.
- ESLint uses `eslint-plugin-obsidianmd` (`recommendedWithLocalesEn`) and TypeScript parser config from `eslint.config.mjs`; keep UI strings sentence case and follow Obsidian plugin constraints enforced by that preset.
