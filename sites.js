/**
 * 分站导航配置文件
 * 以后新增分站时，只需在 SITES 数组中追加一个对象即可，无需修改其他代码。
 *
 * 字段说明：
 * - name:        分站显示名称
 * - description: 简短介绍
 * - url:         完整访问地址（含 https://）
 * - host:        展示用域名标签
 * - icon:        Emoji 图标
 * - badge:       状态标签（如 "开放中"、"测试中"、"新上线"）
 * - theme:       卡片点缀色（"pink" | "sky" | "mint" | "lavender" | "peach"）
 */
window.RIMINEKO_CONFIG = {
  // 点击猫咪多少次后解锁分站导航
  unlockClicks: 5,

  // 是否在列表末尾显示“敬请期待”预留占位卡片
  showComingSoonCard: true,

  // 分站入口列表
  sites: [
    {
      name: "喵喵聊天室",
      description: "来和大家一起聊天玩耍吧喵~",
      url: "https://chat.rimineko.top",
      host: "chat.rimineko.top",
      icon: "💬",
      badge: "开放中",
      theme: "pink"
    }

    // ===== 预留扩展示例（取消注释并修改即可启用） =====
    // ,{
    //   name: "喵喵小窝",
    //   description: "日常记录与随笔博客",
    //   url: "https://blog.rimineko.top",
    //   host: "blog.rimineko.top",
    //   icon: "📝",
    //   badge: "筹备中",
    //   theme: "sky"
    // }
    // ,{
    //   name: "猫咪游乐场",
    //   description: "各种摸鱼小游戏合集",
    //   url: "https://game.rimineko.top",
    //   host: "game.rimineko.top",
    //   icon: "🎮",
    //   badge: "筹备中",
    //   theme: "mint"
    // }
  ]
};
