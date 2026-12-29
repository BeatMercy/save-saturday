# 守护星期六 · Save Saturday

v0.14　嘉潼高清动态立绘

打开 [离线试玩](dist/game.html)，在首页点嘉潼的名字看她说话。进入「美术设定 → Live2D 动作」，用「面部特写」查看眨眼、嘴型与发饰，「对照原画」在相同构图下切换到静态立绘。模型入口为 [Jiatong.model3.json](art/v14/live/Jiatong.model3.json)。[模型制作说明](art/v14/README.md)包含素材清单、重建和导出方法。

![战斗画面](docs/battle-v0.13.png)

先试一次换队长。在「编队出击」中把菲妮设为队长。她仍在中排，嘉潼仍在最前方。出战后，看顶部的皇冠和三人的独立血条，再点下方相邻的同角色方块释放技能。

## 运行

- 离线试玩可下载 [game.html](dist/game.html) 后用浏览器打开，音画资源和角色模型都已内嵌。
- 网页部署使用整个 [dist](dist/) 目录，入口为 [index.html](dist/index.html)。请保留同级的脚本、样式和 assets 目录。
- 进度由浏览器保存在本地。v0.14 沿用 v0.13 的存档键。换浏览器、网址或本地文件路径时，原来的进度可能无法读取。

## 开发

需要 Node.js 20.9 或更新版本，项目使用 npm 锁定依赖。已在 Node.js 24 上验证。

```sh
npm ci
npm run dev
```

开发服务默认监听本机 4173 端口。修改 src 下的 JS、CSS 或 HTML 后，等终端显示构建完成再刷新页面。替换图片或模型后重启开发服务。可通过 PORT 环境变量修改端口。

## 常用修改

| 要改的内容 | 从这里开始 |
| --- | --- |
| 流程、输入和主循环 | [app/main.js](src/app/main.js) 与 [会话状态](src/app/state.js) |
| 角色技能、敌人、关卡和移动速度 | [角色](src/core/characters.js) 与 [关卡](src/core/levels.js) |
| 存档、入队顺序与养成 | [core/profile.js](src/core/profile.js) |
| 出块、承伤、补位与胜负 | [core/battle.js](src/core/battle.js) |
| 上阵预览、选人和队长 | [ui/formation.js](src/ui/formation.js) |
| 战斗状态、消块与弹窗 | [战斗模块](src/battle/) 与 [战斗样式](src/styles/battle.css) |
| 像素绘制、背景与施法 | [渲染](src/render/) 与 [动作轨迹](src/battle/spells.js) |
| 小镇、行人、商店与光照 | [town](src/town/) |
| 对话、立绘和模型 | [story](src/story/) 与 [Live2D 播放器](src/live2d/renderer.js) |
| 页面结构与样式 | [templates](src/templates/) 与 [styles](src/styles/) |
| 原图、精灵切帧与资源打包 | [美术清单](art/v13/README.md)、[切帧](tools/pack-actors.cjs) 与 [构建](tools/build.cjs) |

浏览器从 src/app/main.js 启动，ES 模块通过 import 引用依赖。存档和战斗计算可在 Node 中单独运行。网页和离线包使用相同的脚本入口与模板。dist 下的产物会在构建时被覆盖，请在 src、art 和 tools 中维护内容。

## 构建与验证

```sh
npm run build
npm test
npm run sim
npx playwright install chromium
npm run test:browser
npm run test:release
```

已有 Chromium 时可设置 CHROMIUM_PATH 指向可执行文件，跳过安装。浏览器测试会在 .qa 下生成带测试接口的副本。发布测试直接打开 dist 的两个入口，检查模型、动作、断网运行、立绘回退、队形和透明界面。

需要审阅素材时，运行 `npm run export:casts` 更新 [四人施法图集](art/v13/spells.png) 和 [动图](art/v13/Save-Saturday-Casts-v0.13.gif)。`npm run export:jiatong` 导出四人像素动作对照。`npm run export:street` 另需 FFmpeg。

## 设计与版本

[本版规则和验收方法](docs/World-and-Battle-v0.13.md) · [项目状态](docs/PROJECT_STATE.md) · [设计决策](docs/DECISIONS.md) · [角色图鉴](art/characters/README.md) · [初始设计文档](Save-Saturday-Game-Design-v0.1.md)
