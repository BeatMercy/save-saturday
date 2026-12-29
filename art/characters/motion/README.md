# 守护星期六 · 动作样机 01

> 本页记录早期独立样机。现行玩法与角色设定请见 [最新说明](../../../docs/World-and-Battle-v0.13.md)。


运行 python build.py 后在上一级目录打开 Motion.html。无需联网，半身预览需要 WebGL。可以暂停、拖动时间轴、逐帧查看和切换速度。

## 战斗动作

菲妮、家彤、米娅、希娜各一张 384 × 384 透明图集，每格 96 × 96，行优先编号 0–15，朝右，脚底锚点 (48,92)。clips.json 的每项为 [帧号, 毫秒]。跳跃高度与施法粒子在 view.html 里单独处理。倒地在预览中会重播，游戏可停在第 14 帧。

|角色|图集|
|---|---|
|菲妮|![菲妮](feini.png)|
|家彤|![家彤](jiatong.png)|
|米娅|![米娅](miya.png)|
|希娜|![希娜](xina.png)|

## 家彤半身

此半身模型保留先前版本，尚未同步 2026-12-15 的翡翠蝴蝶造型；Live2D 作业暂停，待用户确认形象后再继续。上方战斗像素图已更新。


模型入口为 live/Jiatong.model3.json，附 Idle、Talk、Nod、Smile 四段 4 秒动作，Talk 是预设节奏。头部分左右网格，独立控制左右眨眼、嘴、呼吸、头部三轴及身体倾斜。短发随头部移动。没有音频、跟踪、独立发丝物理或 Cubism 编辑工程。WebGL 预览用 layout.json 定位当前模型内的网格与关键帧，仅适配本版模型。已做二进制回读、三角形与软件渲染检查，尚未在 Cubism Core 或 VTube Studio 验收。

## 参考

- [sprite-gen](https://github.com/aldegad/sprite-gen) 的动作分行、透明图集与落脚点思路
- [Codixel](https://github.com/mankidev/codixel) 的参考图、分帧检查及场景对照方法
- [live2d-halfbody-skill](https://github.com/bellisji233/live2d-halfbody-skill) 的模型写出模块与随附 py-moc3。使用自定义简化网格，没有上传角色到第三方拆层服务。
