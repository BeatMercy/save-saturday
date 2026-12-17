# Save Saturday 闪卡制作能力 v0.1

## 作品与状态
- 角色：希娜（浅茶短发、小熊花饰、深蓝裙；沿用 src/xina.png 的现有透明立绘，不重新设计角色）。
- 卡片：「星夜来信」，SSR；用途：抽卡奖励演出、素材工坊试制。状态：实验待审阅，非正式抽卡系统或最终设定。版本：0.1，无被替代资产。
- 卡面图层：蓝紫星夜、原创金属边框、透明角色、镭射纹样、玻璃高光、动态星尘、可编辑标题及稀有度。
- 依赖：浏览器 Canvas 2D；独立渲染不依赖 Live2D 或第三方 CDN，不复制参考站界面/源代码。

## 操作
1. 运行项目 Demo，在首页进入「闪卡试制」，查看希娜演出并保存快照。
2. 本地用 HTTP 静态服务器打开 sar-cards/index.html；选择图片、编辑名字/稀有度、构图、特效和移动参数。
3. 导出 PNG 或 SAR v1 JSON；自选图片内嵌，原有相对路径素材随 JSON 同目录发布。发布清单为示例，如已有 langcore.json 请合并 sarCards，而非覆盖。
4. 在 LangCore Studio 的 SAR 卡库中关注 BeatMercy/save-saturday；公开仓库清单指向本次卡片。参考：https://github.com/Misakago/langcore-live2d-studio/blob/main/docs/SAR_CARD_PUBLISHING.md
5. 卡片 JSON 与原版格式兼容，但 Canvas 渲染器是独立实现，并非逐像素复刻 LangCore 的 3D 材质；motif/back 等保留字段尚未驱动独立渲染。第三方实际导入和渲染需进一步验证。

## 文件
- xina-starlight.sarcard.json：标准可移植描述
- xina.webp、xina-bg.webp、xina-frame.png：图层素材
- ../src/sar-card.js：跨页面通用渲染
- ../src/sar-demo.js、sar-demo.css、sar-dialog.html：主 Demo 入口
- index.html：原创闪卡制作器
