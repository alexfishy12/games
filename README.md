# games

Alex Fisher's browser games, served at [games.alexjfisher.com](https://games.alexjfisher.com).

| Game | Engine | Folder |
|---|---|---|
| Alienated | Unity 2019 (WebGL) | `games/alienated` |
| Ninja Block Breaker | Unity (WebGL) | `games/ninja_block_breaker` |
| Pongus ([source](https://github.com/alexfishy12/Pongus)) | Godot 4 (web, threads) | `games/pongus` |

## Hosting

The site is static and hosted on Cloudflare Pages, which deploys every push to `main`
(other branches get a preview address).

- **Build command:** `node scripts/build.mjs` (no dependencies), **output:** `dist/`.
- Pages refuses files over 25 MiB. Pongus's engine (`release_0.1.wasm`, 47 MiB) is
  stored brotli-compressed in the build (about 6 MiB), and
  `functions/games/pongus/release_0.1.wasm.js` serves it under its original name.
- `_headers` gives Pongus the cross-origin isolation a threaded Godot build needs.

To run locally, serve the folder with any static server that sends the two
`Cross-Origin-*` headers for Pongus, or run `npx wrangler pages dev dist` after building.
