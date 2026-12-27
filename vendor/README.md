# Browser engine

Whitewatch ships [Phaser 3.90.0](https://github.com/phaserjs/phaser/releases/tag/v3.90.0). The game embeds the engine so the first frame can render without an internet connection.

| File | Upstream | Role |
| --- | --- | --- |
| [phaser.min.js](phaser.min.js) | [Browser distribution](https://cdn.jsdelivr.net/npm/phaser@3.90.0/dist/phaser.min.js) | Renderer and scene management |
| [phaser.license](phaser.license) | [MIT licence](https://cdn.jsdelivr.net/npm/phaser@3.90.0/LICENSE.md) | Included in the HTML immediately before the engine |

When updating Phaser, replace both files from the same release. Run `node build.cjs` and `node tests/bundle.cjs` from the root, then test a battle at each resolution. The engine licence applies to Phaser.
