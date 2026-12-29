# v0.12 施法图集

2026-12-29 · 用于实战、动作对照和后续美术审阅。四组保留为历史记录。新图集见 [v0.13](../v13/README.md)。保留所有原始精灵图和嘉潼 v0.9 备案。

| 行号（从 0 起） | 角色 | 技能 | 文件 | 动作 |
| --- | --- | --- | --- | --- |
| 0 | 菲妮 | 风邮双投 | [feini-cast.png](feini-cast.png) | 后撤蓄力，连续投出两封信 |
| 1 | 嘉潼 | 晶幕回廊 | [jiatong-cast.png](jiatong-cast.png) | 闭眼凝聚，悬起并展开翡翠晶幕 |
| 2 | 希娜 | 绣球抱抱 | [xina-cast.png](xina-cast.png) | 合手、跳起、张开双臂，花朵与治疗标记升起 |
| 3 | 米娅 | 借走一秒 | [miya-cast.png](miya-cast.png) | 压低重心，逆转表盘，前冲留下残影与三道爪痕 |

[spells.png](spells.png) 为 1536 × 512 透明总图。每行 12 帧，从左往右，每帧 128 × 128，脚底锚点为 (64,112)。[spells.json](spells.json) 包含帧序、偏移、帧时和命中点。每个 pose 数值 0 至 23 对应 art/sprites/ 下的姿势，24 至 39 对应 art/characters/motion/ 下的第 0 至 15 帧。up 正值表示向上，dx 正值表示向右。
