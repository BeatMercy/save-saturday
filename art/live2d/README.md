# 嘉潼 · 高清 Live2D v0.14

2026-12-29，待审阅。适用于《守护星期六》的首页、序章和美术设定。当前版本暂无后继版本。旧版模型保留在完整工程的 `art/characters/motion/live/`，v0.13 的替换纹理保留在 `art/archive/jiatong-texture-v0.13.png`。

## 查看

游戏首页点嘉潼的名字可触发对话。在「美术设定 → Live2D 动作」里可以选待机、说话、点头或微笑。「面部特写」调近镜头。「对照原画」切换到同一构图的静态画面。模型不可用时，首页与序章保留高清原画。

外部播放器请选择 [Jiatong.model3.json](live/Jiatong.model3.json)，同时保留 live 目录中的所有文件。模型使用 Cubism 3.03 运行格式。已在 Cubism Core 4.2.2 中验证加载和参数更新。工程附带按坐标生成网格、关键帧及贴图的脚本，可从项目素材重建模型。未制作 Cubism Editor 的 .cmo3 文件。说话动作按时间驱动，没有绑定录音。

## 构图与素材

第一版截图 01-home.png 未入库。本版在同尺寸下运行了首个可玩首页，参考其头部大小、肩线、双手交叠姿势和领口细节。嘉潼保留银白发髻、短发、两侧细辫、绿眼、翡翠蝶饰、领口单颗绿宝石与黑白裙。像素战斗与小镇造型沿用 v0.13。

| v0.14 素材 | 用途 |
| --- | --- |
| `src/jiatong.png` | 完整工程中的主立绘，1024 × 1536，沿用现行翡翠造型 |
| `blink.png` | 闭眼、圆口型、发辫遮挡处的头发与肩部衣料补图 |
| `expression.png` | 弯起的笑眼与张口微笑 |
| `atlas.json` 与 [贴图](live/texture_00.png) | 原始坐标、图集坐标与 2048 × 2048 透明纹理，图层以原始像素密度打包 |
| [模型](live/Jiatong.moc3) 和 `layout.json` | 15 个网格，3881 个顶点，6952 个三角形，12 个参数。游戏的轻量播放器使用额外的偏移表 |
| [待机](live/Idle.motion3.json) · [说话](live/Talk.motion3.json) · [点头](live/Nod.motion3.json) · [微笑](live/Smile.motion3.json) | 30 fps 的独立动作。视线、上眼睑、笑眼、唇形和发辫各有控制曲线 |

## 在完整工程中重建

直接运行游戏与常规 npm 构建使用现成的模型。仅在修改图层、几何或动作时需要 Python 3 和 py-moc3。下列命令在项目根目录执行。

```sh
npm ci
python3 -m pip install py-moc3==0.1.0
npm run model:jiatong
npm run build
npm test
```

`tools/portrait/atlas.cjs` 将原画和两张表情补图按原始比例装入图集。`rig.py` 使用项目已有模型的文件头和根变形器，重新写入画布、网格、参数、绘制顺序与关键形态。`motions.cjs` 导出动作。修改模型和图集时应同步更新 `layout.json`，避免游戏中的偏移表与二进制数据错位。

安装 Playwright Chromium 后可运行 `npm run test:release` 和 `npm run test:browser`。`npm run export:live` 从实际播放器导出 390 帧，默认写入 `.qa/live/`。可通过 `CHROMIUM_PATH` 和 `QA_DIR` 指定可执行文件与输出位置。

