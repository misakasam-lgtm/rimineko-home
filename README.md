# rimineko.top 根域名彩蛋页 🐾

一个萌系风格的根域名彩蛋主页：
- 动态梦幻背景（柔光渐变 + 飘落樱花、星星、小猫爪印）
- 会眨眼、追随鼠标、被戳会“喵喵叫”的互动小猫（内置 Web Audio 合成猫叫声，无需外部音频文件）
- 隐藏彩蛋：连续点击猫咪 **5 次** 后解锁分站入口导航列表

## 如何添加新的分站入口

直接编辑根目录下的 `sites.js`，在 `window.RIMINEKO_CONFIG.sites` 数组中新增一项即可：

```js
{
  name: "新分站名称",
  description: "一句话介绍",
  url: "https://sub.rimineko.top",
  host: "sub.rimineko.top",
  icon: "✨",
  badge: "开放中",
  theme: "sky" // 可选: pink | sky | mint | lavender | peach
}
```
