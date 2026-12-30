# 四人施法 · v0.13

![实机施法动作](preview.gif)

[图集](spells.png)每帧 128 × 128，脚底锚点 (64,112)，每行 12 帧，每帧 60 毫秒，命中时间为 340 毫秒。行顺序按战斗角色编号排列，与待机合图的后两位相反。详见 [轨迹与元数据](spells.json)。

| 行 | 角色 | 动作 |
| --- | --- | --- |
| 0 | 菲妮 | [风邮双投](feini-cast.png) |
| 1 | 嘉潼 | [晶幕回廊](jiatong-cast.png) |
| 2 | 希娜 | [绣球抱抱](xina-cast.png) |
| 3 | 米娅 | [借走一秒](miya-cast.png) |

运行 npm run build 更新游戏素材。运行 npm run export:casts 从战斗绘制函数导出上述图集与动图。

早期[扎辫版施法](../archive/ponytail-v0.12/cast.png)保留作对照。
