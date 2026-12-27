# Whitewatch

[English](README.md) · [下载 ZIP](https://github.com/Texasforever48/Whitewatch/archive/refs/heads/main.zip)

五条路通往白城。铁狼走的是中路。

Whitewatch 是一款五路守城网页游戏。主线从风吟平原开始，经暮色关隘，直到灰烬长夜。想直接迎战铁狼，点上方的「破门战」即可。

![铁狼沿中路逼近白城，守军在两翼迎战](docs/whitewatch-zh.jpg)

## 离线游玩

下载并解压 ZIP，用浏览器打开根目录的 **index.html**。也可以在 GitHub 的 [index.html](index.html) 页面点击 **Download raw file**，只下载这一个文件。游戏、美术和引擎都已打包在里面。

首次打开为英文。点右上角的「中文」或按 **L** 即可切换，浏览器会记住选择。

## 初次守城

1. 选一张卡，再点一块空地，也可以直接把卡拖到草地上。银叶圣树每 9 秒产出 25 点辉光，供你招募守军。
2. 点「开战」。点击金色光球可立刻收取辉光，没来得及点的会在 7 秒后自动入账。
3. 留意城门上方的三面盾。敌人突破防线或铁狼撞门，都会损失一面盾。三面盾全部耗尽，白城便会失守。

铁狼抵达城门时，护甲就会失效。把雪鸮女王留到这时再召唤，能给弓手多争取 5 秒。

| 按键 | 操作 |
| --- | --- |
| 1–5 | 选择卡牌 |
| Q / W / E | 召唤已解锁的英雄，每位每局限一次 |
| D | 撤回守军，返还一半辉光 |
| Esc | 取消选择或暂停 |
| 空格 | 开战、暂停或继续 |
| B | 查看战场图鉴 |
| X | 切换常速和两倍速 |
| R | 切换 3840 × 2160 和 1920 × 1080 |
| F / M / L | 全屏、音效、语言 |

游戏以 60 帧为目标。如果交战时画面不流畅，可按 **R** 降低渲染分辨率。

## 构建与测试

离线打包和战斗模拟测试只需 Node.js。在仓库根目录运行以下命令。

```sh
node build.cjs
node tests/simtest.cjs
node tests/siege.cjs
```

如需测试双语切换、战斗状态、菜单和小屏布局，安装 Playwright 和 Chromium 后运行 `node tests/langtest.cjs`。也可以用 `CHROME_PATH` 指定已有的 Chrome 可执行文件。

网页模板和游戏代码在 [src/](src/)，战斗逻辑在 [sim.js](src/sim.js)，双语文案在 [words.js](src/words.js)。构建脚本会把 [assets/](assets/) 中的 WebP 图片和 [vendor/](vendor/) 中的引擎一起嵌入根目录的 `index.html`。

## 制作说明

游戏使用 [Phaser 3.90.0](https://github.com/phaserjs/phaser/tree/v3.90.0)，引擎的 [MIT 许可证](vendor/phaser.license) 随项目附带。插画使用 OpenAI ImageGen 制作，音效由浏览器实时合成。
