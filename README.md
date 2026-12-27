# Whitewatch

[简体中文](README.zh-CN.md) · [Download ZIP](https://github.com/Texasforever48/Whitewatch/archive/refs/heads/main.zip)

Five roads lead to the White City. The Iron Wolf takes the middle one.

Whitewatch is a five-lane castle defence game for the browser. Stand watch through three chapters, from the Singing Downs to the Night of Ash, or choose **Siege** to face the Iron Wolf at once.

![The Iron Wolf approaches the gate under a hail of arrows](docs/whitewatch.jpg)

## Play offline

Download the ZIP, unpack it and open **index.html** in a recent browser. You can also download just [index.html](index.html) with GitHub’s **Download raw file** button. The game, artwork and engine all travel in that one file.

English is the default. Select **中文** in the upper right or press **L** to switch languages. The browser remembers your choice.

## Your first watch

1. Choose a card and click a square, or drag the card onto the field. A Silverleaf yields 25 Light every nine seconds. Spend it on defenders.
2. Select **To Arms!** Gather the golden drops for immediate use. Any you leave on the field are collected after seven seconds.
3. Keep an eye on the three shields above the gate. A breach or a blow from the Iron Wolf costs one shield. When the last falls, the city is lost.

The Iron Wolf sheds his armour at the gate. Hold the Queen of the Snow Owls in reserve until then. Her frost gives your archers five more seconds.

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

## Build and test

The offline build and combat tests need only Node.js. Run these commands from the repository root.

```sh
node build.cjs
node tests/simtest.cjs
node tests/siege.cjs
```

For an optional browser test, install Playwright and Chromium, then run `node tests/langtest.cjs`. Set `CHROME_PATH` to use an existing Chrome executable. The test checks both languages, combat state, menus and the layout on a smaller screen.

Edit the template and game code in [src/](src/). The fixed-step simulation lives in [sim.js](src/sim.js) and the bilingual text in [words.js](src/words.js). The build embeds the WebP images in [assets/](assets/) and the engine in [vendor/](vendor/) into the root `index.html`.

## Credits

Whitewatch uses [Phaser 3.90.0](https://github.com/phaserjs/phaser/tree/v3.90.0) under its [MIT licence](vendor/phaser.license). The illustrations were made with OpenAI ImageGen. The game synthesises sound effects in the browser.
