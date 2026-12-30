# 守护星期六 · 美术资源

新增文件按用途存放，版本和审阅状态记录在对应说明中。旧版造型保留在 archive，重复导出物从 Git 历史取回。

| 用途 | 文件与维护方式 |
| --- | --- |
| 角色设定与立绘 | [四人图鉴](characters/README.md) · [嘉潼像素源图](jiatong/README.md) · [剧情立绘](../src/jiatong.png) |
| 动态立绘 | [模型制作说明](live2d/README.md) · [运行入口](live2d/live/Jiatong.model3.json) |
| 像素动画 | [表情与散步](sprites/) · [战斗动作](characters/motion/)。stroll-base.png 为切帧底图，更新嘉潼后输出 stroll.png |
| 技能展示 | [施法图集](casts/README.md)，通过 npm run export:casts 更新 |
| 加载插画 | [加载画面](loading/) |
| 旧版造型 | [修长版](archive/slim/README.md) · [扎辫版](archive/ponytail-v0.12/README.md) · [旧模型贴图](archive/jiatong-texture-v0.13.png) |

v07、v08 保留早期场景与角色资源。旧模型仍用于生成高清模型的文件头与根变形器。
