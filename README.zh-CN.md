# Whitewatch

[**▶ 在线游玩**](https://texasforever48.github.io/Whitewatch/) · [English](README.md) · [下载游戏](https://github.com/Texasforever48/Whitewatch/releases/latest/download/Whitewatch.html) · [版本说明](https://github.com/Texasforever48/Whitewatch/releases/latest) · [图鉴](assets/README.md) · [容器部署](#本地部署)

> 五条路通往白城。铁狼走的是中路。

Whitewatch 是一款五路守城网页游戏。主线从风吟平原开始，经暮色关隘，直到灰烬长夜。想直接迎战铁狼，点上方的「破门战」即可。

[![铁狼沿中路逼近白城，守军在两翼迎战](docs/whitewatch-zh.jpg)](https://texasforever48.github.io/Whitewatch/)

## 选一种玩法

| 入口 | 打开方式 |
| --- | --- |
| [**在线游玩**](https://texasforever48.github.io/Whitewatch/) | 点开即进入战场，无需下载或登录。 |
| [**单文件离线版**](https://github.com/Texasforever48/Whitewatch/releases/latest/download/Whitewatch.html) | 用浏览器打开 **Whitewatch.html**，插画、音效和引擎都在里面。 |
| [**铁狼版 v1.0.0**](https://github.com/Texasforever48/Whitewatch/releases/download/v1.0.0/Whitewatch-v1.0.0.zip) | 解压后可得到游戏和双语按键速查表。 |
| [**容器部署**](#本地部署) | 通过 Docker 启动，在本机 8080 端口游玩。 |
| [**项目源码**](https://github.com/Texasforever48/Whitewatch/archive/refs/heads/main.zip) | 解压后打开根目录的 **index.html**，也可用 Node.js 重新构建。 |

首次打开为英文。点右上角的「中文」或按 **L** 即可切换，浏览器会记住选择。

## 守城路线

| 战场 | 波次 | 留意 |
| --- | :---: | --- |
| 第一关 · 风吟平原 | 3 | 听见鼓声就看看两翼。下一批辉光还没成熟，敌人可能已经到跟前了。 |
| 第二关 · 暮色关隘 | 4 | 注意队伍里的萨满。受伤的兽人会在它身边恢复。 |
| 第三关 · 灰烬长夜 | 5 | 看到红旗就检查盾卫。旗帜附近的敌人近战伤害更高。 |
| 破门战 · 铁狼突袭 | 1 | 铁狼开场就在中路，两翼的守军也不能撤空。 |

## 初次守城

1. 选一张卡，再点一块空地，也可以直接把卡拖到草地上。银叶圣树每 9 秒产出 25 点辉光，供你招募守军。
2. 点「开战」。点击金色光球可立刻收取辉光，没来得及点的会在 7 秒后自动入账。
3. 留意城门上方的三面盾。敌人突破防线或铁狼撞门，都会损失一面盾。三面盾全部耗尽，白城便会失守。

<details>
<summary><strong>破门战提示</strong> · 雪鸮女王什么时候出场？</summary>

<img src="assets/queen-of-the-snow-owls.webp" width="98" align="right" alt="雪鸮女王">

铁狼一到门前，护甲就会失效。离第一次撞门还有 4 秒，此时召唤雪鸮女王，能再争取 5 秒。两翼弓手只要清空本路，就会掉头支援城门。

[查看 5 张卡牌、3 位英雄和 9 种敌人的图鉴](assets/README.md)

</details>

## 操作速查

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

## 本地部署

[GitHub Packages 镜像](https://github.com/Texasforever48/Whitewatch/pkgs/container/whitewatch) 支持 Linux amd64 和 arm64，也可在 Apple Silicon 的 Docker 环境中运行。

```sh
docker run --rm -p 127.0.0.1:8080:8080 ghcr.io/texasforever48/whitewatch:1.0.0
```

打开 [localhost:8080](http://localhost:8080) 即可游玩。在终端按 **Ctrl+C** 停止服务。想跟随最新镜像，可将版本号换为 `latest`。

## 构建与测试

离线打包和战斗模拟测试只需 Node.js。在仓库根目录运行以下命令。

```sh
node build.cjs
node tests/simtest.cjs
node tests/siege.cjs
node tests/bundle.cjs
```

执行 `bash scripts/package.sh`，可在 `dist/` 生成单文件游戏、玩家版 ZIP 和 SHA-256 校验文件。

用 `node build.cjs --pages` 在 `dist/pages/` 生成 GitHub Pages 网页版，插画与脚本会并行加载。离线版仍是单个 HTML 文件。安装 Playwright 后，运行 `node tests/langtest.cjs --pages` 可在本地测试网页版。

如需测试双语切换、战斗状态、菜单和小屏布局，安装 Playwright 和 Chromium 后运行 `node tests/langtest.cjs`。也可以用 `CHROME_PATH` 指定已有的 Chrome 可执行文件。

网页模板和游戏代码在 [src/](src/)，战斗逻辑在 [sim.js](src/sim.js)，双语文案在 [words.js](src/words.js)。构建脚本会把 [assets/](assets/) 中的 WebP 图片和 [vendor/](vendor/) 中的引擎一起嵌入根目录的 `index.html`。

## 制作说明

游戏使用 [Phaser 3.90.0](https://github.com/phaserjs/phaser/tree/v3.90.0)，引擎的 [MIT 许可证](vendor/phaser.license) 随项目附带。插画使用 OpenAI ImageGen 制作，音效由浏览器实时合成。
