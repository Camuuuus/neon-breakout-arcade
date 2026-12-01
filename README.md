# NEON BREAKOUT · 霓虹打砖块

[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/c/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/Camuuuus/neon-breakout-arcade/rank.svg)](https://make.fun/c/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/Camuuuus/neon-breakout-arcade/reward.svg)](https://make.fun/c/best-arcade-game-20261201-2000)

一款为 make.fun「Make the best arcade game」赏金赛做的霓虹打砖块街机游戏：移动挡板反弹小球，击碎全部砖块过关。

- **5 张手绘关卡图**循环挑战，球速逐关提升；**爆炸砖**会连环引爆周围砖块，**钢砖**打不碎只能反弹。
- **6 种道具**：加宽、多球、激光、减速、加命、护盾，从碎砖里掉落，用挡板接住生效。
- **连击倍率**：连续碎砖攒连击，最高 ×5；过关奖励分数与积分。
- **积分商店**：过关攒积分，兑换一次性道具；游戏结束时可花 3 积分原地复活（每局限一次）。
- **完整街机流程**：开始界面、暂停、结束界面（显示最终分数）、一键重开；键盘（← → / 空格 / P）、鼠标、触屏都能玩；带震动反馈与合成音效。

## 本地游玩

```sh
node serve.ts
# 打开 http://localhost:8080
```

纯静态文件，离线可玩，不发起任何网络请求。

## 提交说明

`main.ts`（Node 22，仅标准库）把 `game/` 与 `screenshots/` 复制到 `/output`，并用 `vendor/makefun-game.ts` 生成 `/output/dossier.json`：

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

参赛作品：make.fun「Make the best arcade game」（best-arcade-game-20261201-2000）。

## License

MIT — 见 [LICENSE](LICENSE)。
