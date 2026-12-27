# Whitewatch

[**▶ Play in your browser**](https://texasforever48.github.io/Whitewatch/) · [简体中文](README.zh-CN.md) · [Download the game](https://github.com/Texasforever48/Whitewatch/releases/latest/download/Whitewatch.html) · [Release notes](https://github.com/Texasforever48/Whitewatch/releases/latest) · [Illustrated field guide](assets/README.md) · [Container](#run-a-local-server)

> Five roads lead to the White City. The Iron Wolf takes the middle one.

Whitewatch is a five-lane castle defence game for the browser. Stand watch through three chapters, from the Singing Downs to the Night of Ash, or choose **Siege** to face the Iron Wolf at once.

[![The Iron Wolf approaches the gate under a hail of arrows](docs/whitewatch.jpg)](https://texasforever48.github.io/Whitewatch/)

## Choose your edition

| | What to open |
| --- | --- |
| [**Play in your browser**](https://texasforever48.github.io/Whitewatch/) | The game opens straight on the field. No download or sign-in required. |
| [**Play offline**](https://github.com/Texasforever48/Whitewatch/releases/latest/download/Whitewatch.html) | Open **Whitewatch.html** in a browser. The game, art and engine fit in this one file. |
| [**The Iron Wolf**](https://github.com/Texasforever48/Whitewatch/releases/download/v1.0.0/Whitewatch-v1.0.0.zip) | Unpack the first edition for the game and a bilingual key guide. |
| [**Run a local server**](#run-a-local-server) | Serve the same game from a container on port 8080. |
| [**Build from source**](https://github.com/Texasforever48/Whitewatch/archive/refs/heads/main.zip) | Unpack the project and open the root **index.html**, or rebuild it with Node.js. |

English is the default. Select **中文** in the upper right or press **L** to switch languages. The browser remembers your choice.

## On the road to Whitewatch

| Chapter | Waves | Watch for |
| --- | :---: | --- |
| I · The Singing Downs | 3 | The drumbeat. A slow column can be upon you before the next harvest. |
| II · Dusk Pass | 4 | Shamans among the ranks. A wounded orc may return to full strength. |
| III · The Night of Ash | 5 | The red banner. Those fighting beneath it strike harder. |
| Siege · The Iron Wolf | 1 | The middle road. The beast sets out while the flanks are still busy. |

## Your first watch

1. Choose a card and click a square, or drag the card onto the field. A Silverleaf yields 25 Light every nine seconds. Spend it on defenders.
2. Select **To Arms!** Gather the golden drops for immediate use. Any you leave on the field are collected after seven seconds.
3. Keep an eye on the three shields above the gate. A breach or a blow from the Iron Wolf costs one shield. When the last falls, the city is lost.

<details>
<summary><strong>A hint for Siege</strong> · When should the Queen answer?</summary>

<img src="assets/queen-of-the-snow-owls.webp" width="98" align="right" alt="Queen of the Snow Owls">

The Iron Wolf sheds his armour at the gate. Four seconds pass before the first blow. Call the Queen of the Snow Owls then and her frost buys another five. An archer whose own road is clear will turn her bow towards the gate.

[Meet the five defenders, three heroes and nine foes](assets/README.md)

</details>

## Controls

| Key | Action |
| --- | --- |
| 1–5 | Choose a card |
| Q / W / E | Call an unlocked hero once per battle |
| D | Recall a defender for half the cost |
| Esc | Cancel selection or pause |
| Space | Start, pause or resume |
| B | Open the field guide |
| X | Switch between normal and double speed |
| R | Switch between 3840 × 2160 and 1920 × 1080 |
| F / M / L | Full screen / sound / language |

The game targets 60 FPS. If a busy battle runs slowly, press **R** to lower the rendering resolution.

## Run a local server

The [GitHub Packages image](https://github.com/Texasforever48/Whitewatch/pkgs/container/whitewatch) supports Linux amd64 and arm64, including Docker on Apple Silicon.

```sh
docker run --rm -p 127.0.0.1:8080:8080 ghcr.io/texasforever48/whitewatch:1.0.0
```

Open [localhost:8080](http://localhost:8080). Press **Ctrl+C** in the terminal to stop the server. The `latest` tag follows the most recent published image.

## Build and test

The offline build and combat tests need only Node.js. Run these commands from the repository root.

```sh
node build.cjs
node tests/simtest.cjs
node tests/siege.cjs
node tests/bundle.cjs
```

Run `bash scripts/package.sh` to assemble the offline page, player ZIP and SHA-256 checksums in `dist/`.

For GitHub Pages, `node build.cjs --pages` writes the game to `dist/pages/`. This edition loads the art and scripts in parallel. The offline version still fits in one HTML file. To test the web edition locally, run `node tests/langtest.cjs --pages` with Playwright.

For an optional browser test, install Playwright and Chromium, then run `node tests/langtest.cjs`. Set `CHROME_PATH` to use an existing Chrome executable. The test checks both languages, combat state, menus and the layout on a smaller screen.

Edit the template and game code in [src/](src/). The fixed-step simulation lives in [sim.js](src/sim.js) and the bilingual text in [words.js](src/words.js). The build embeds the WebP images in [assets/](assets/) and the engine in [vendor/](vendor/) into the root `index.html`.

## Credits

Whitewatch uses [Phaser 3.90.0](https://github.com/phaserjs/phaser/tree/v3.90.0) under its [MIT licence](vendor/phaser.license). The illustrations were made with OpenAI ImageGen. The game synthesises sound effects in the browser.
