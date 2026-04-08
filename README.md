# Terminal

Run terminal workflows from your vault.

## Development

1. Install dependencies:
   `npm install`
2. Create local build config:
   copy `build.config.example.json` to `build.config.json`, then set `vaultPath` to your vault root path.
3. Build once:
   `npm run build`
4. Watch during development:
   `npm run dev`
5. Type-check:
   `npm run check`
6. Lint:
   `npm run lint`

## Build deployment

- `npm run build` compiles the plugin and copies these files to `<vaultPath>/.obsidian/plugins/terminal`:
  - `main.js`
  - `manifest.json`
  - `styles.css`
  - `versions.json`
- Build fails with a clear error when `build.config.json` is missing or invalid.
- `build.config.json` is ignored by git because it is machine-local.

## Project files

- `manifest.json`: Plugin metadata.
- `main.ts`: Plugin entry point.
- `styles.css`: Plugin styles.
- `versions.json`: Version to minimum app version map.
- `build.config.example.json`: Template for local build deployment config.
