# 嘉潼 · 原版造型与像素动作 v0.13

2026-12-29　当前游戏使用银白短发、小发髻、绿眼、翡翠发饰、单颗绿宝石领饰和黑白连衣裙。新像素稿和适配贴图供试玩审阅，尚未被后续版本替代。[扎辫版](../archive/ponytail-v0.12/README.md)保留为历史存档。

![四人待机](../characters/idle.png)

四人从左到右为菲妮、嘉潼、米娅、希娜。每格 96 × 96，脚底锚点为 (48, 92)，待机高度 86 像素。原图按行切分，逐格去除透明边缘，再对齐脚底。四人散步图只替换第二行。

| 嘉潼素材 | 使用位置 | 来源和输出 |
| --- | --- | --- |
| 剧情立绘 | 查看立绘、模型不可用时的备选 | [原图](../../src/jiatong.png)与 [v0.8 备份](../v08/jiatong-portrait.png)逐字节相同 |
| Live2D 半身 | 首页、序章、动作预览 | [原始模型与四个动作](../characters/motion/live/)和 [翡翠饰品贴图源](texture-source.png) |
| 24 帧表情与技能 | 头像、消块、待机、施法 | [绘图](jiatong-actions.png) → [透明图集](../sprites/jiatong.png) |
| 16 帧战斗 | 跑步、出击和受击 | [绘图](jiatong-motion.png)前四行 → [透明图集](../characters/motion/jiatong.png) |
| 4 帧散步 | 城镇闲逛 | 同一绘图末行 → [单人](jiatong-stroll.png)和[四人](stroll.png) |

原立绘采用仓库 61c3f43 中的 src/jiatong.png。原始模型目录内的旧贴图保留作历史记录。游戏使用同一份 Jiatong.moc3、网格布局和 Idle、Talk、Nod、Smile 四个 motion3 文件。构建程序把适配图转为模型使用的 1024 × 512 贴图。项目的 [WebGL 播放器](../../src/live2d/renderer.js)只支持这套模型的预计算网格和线性动作曲线。更换模型时需要同步更新布局和曲线解析。

## 四人施法

![实机施法动作](Save-Saturday-Casts-v0.13.gif)

[图集](spells.png)每帧 128 × 128，脚底锚点 (64,112)，每行 12 帧，每帧 60 毫秒，命中时间为 340 毫秒。行顺序按战斗角色编号排列，与待机合图的后两位相反。详见 [轨迹与元数据](spells.json)。

| 行 | 角色 | 动作 |
| --- | --- | --- |
| 0 | 菲妮 | [风邮双投](feini-cast.png) |
| 1 | 嘉潼 | [晶幕回廊](jiatong-cast.png) |
| 2 | 希娜 | [绣球抱抱](xina-cast.png) |
| 3 | 米娅 | [借走一秒](miya-cast.png) |

运行 npm run build 更新游戏素材。运行 npm run export:casts 从战斗绘制函数导出上述图集与动图。
