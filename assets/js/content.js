/**
 * ============================================================================
 *  SITE DATA — 全站唯一内容源
 * ----------------------------------------------------------------------------
 *  所有页面（index / projects / notes / about / 404）都只读取本文件。
 *  修改文案、增删项目或文章，只需编辑本文件，无需改动任何 HTML。
 *
 *  约定：
 *  1. 以 "TODO" 开头的字符串会被渲染为「待填写」占位样式（虚线框）。
 *     填入真实内容后，去掉 "TODO " 前缀即可自动恢复正常显示。
 *  2. 数组代表列表：增删条目即增删页面卡片，页面会自动重新排版。
 *  3. 所有文本都会做 HTML 转义，可安全书写 & < > 等字符。
 *  4. 不要写注释以外的 JS 逻辑，本文件只放数据。
 * ============================================================================
 */
window.SITE_DATA = {
  site: {
    name: "TODO 姓名 / 常用 ID",
    initials: "DR",
    title: "TODO 一句话定位，例如：智能科学 · 嵌入式与底层系统方向",
    description: "TODO 站点描述，用于搜索结果与分享卡片",
    email: "TODO 邮箱",
    location: "TODO 城市",
    availability: "TODO 当前状态，例如：本科在读 · 备考 / 在学 STM32",
    since: 2026
  },

  /* 外链：label 为显示文字，url 为完整地址；留空的 url 不会渲染成可点击链接 */
  links: [
    { label: "GitHub",   icon: "github",   url: "https://github.com/draction-1248" },
    { label: "Bilibili", icon: "bilibili", url: "TODO" },
    { label: "邮箱",     icon: "mail",     url: "TODO" },
    { label: "简历 PDF", icon: "file",     url: "TODO" }
  ],

  hero: {
    eyebrow: "TODO 顶部小字，例如：PORTFOLIO / 2026",
    headline: "TODO 主标题，例如：把系统拆开，再装回去。",
    subline: "TODO 一到两句补充说明，交代你关注什么、正在做什么。",
    primary:   { label: "查看项目", href: "projects.html" },
    secondary: { label: "关于我",   href: "about.html" }
  },

  about: {
    paragraphs: [
      "TODO 自我介绍第一段：身份、专业、年级、关注方向。",
      "TODO 自我介绍第二段：近期在做的事、长期目标。",
      "TODO 自我介绍第三段（可选，可删除本行）。"
    ],
    facts: [
      { key: "方向", value: "TODO" },
      { key: "在学", value: "TODO" },
      { key: "工具", value: "TODO" },
      { key: "状态", value: "TODO" }
    ]
  },

  /* 技能分组：group 为分组名，items 为该组标签 */
  skills: [
    { group: "语言",     items: ["TODO"] },
    { group: "嵌入式",   items: ["TODO"] },
    { group: "工具链",   items: ["TODO"] },
    { group: "正在学",   items: ["TODO"] }
  ],

  /* 学习路线时间线：state 取值 done | now | next */
  roadmap: [
    { time: "TODO 时间", title: "TODO 节点标题", detail: "TODO 简短说明", state: "done" },
    { time: "TODO 时间", title: "TODO 节点标题", detail: "TODO 简短说明", state: "now" },
    { time: "TODO 时间", title: "TODO 节点标题", detail: "TODO 简短说明", state: "next" }
  ],

  /* 项目：featured: true 会出现在首页精选区 */
  projects: [
    {
      name: "TODO 项目名称 A",
      period: "TODO 起止时间",
      summary: "TODO 一句话说明这个项目解决什么问题。",
      detail: "TODO 展开说明：背景、做法、结果。",
      role: "TODO 承担角色",
      highlight: "TODO 可量化成果 / 奖项 / 数据",
      tags: ["TODO 技术标签"],
      links: [{ label: "详情", url: "TODO" }],
      cover: "",
      featured: true
    },
    {
      name: "TODO 项目名称 B",
      period: "TODO 起止时间",
      summary: "TODO 一句话说明这个项目解决什么问题。",
      detail: "TODO 展开说明：背景、做法、结果。",
      role: "TODO 承担角色",
      highlight: "TODO 可量化成果 / 奖项 / 数据",
      tags: ["TODO 技术标签"],
      links: [{ label: "详情", url: "TODO" }],
      cover: "",
      featured: true
    },
    {
      name: "TODO 项目名称 C",
      period: "TODO 起止时间",
      summary: "TODO 一句话说明这个项目解决什么问题。",
      detail: "TODO 展开说明：背景、做法、结果。",
      role: "TODO 承担角色",
      highlight: "TODO 可量化成果 / 奖项 / 数据",
      tags: ["TODO 技术标签"],
      links: [{ label: "详情", url: "TODO" }],
      cover: "",
      featured: false
    }
  ],

  /* 文章 / 笔记：url 留 "TODO" 时只显示卡片，不跳转 */
  notes: [
    {
      title: "TODO 文章标题 A",
      date: "TODO 日期",
      category: "TODO 分类",
      summary: "TODO 两到三句摘要。",
      tags: ["TODO"],
      url: "TODO"
    },
    {
      title: "TODO 文章标题 B",
      date: "TODO 日期",
      category: "TODO 分类",
      summary: "TODO 两到三句摘要。",
      tags: ["TODO"],
      url: "TODO"
    },
    {
      title: "TODO 文章标题 C",
      date: "TODO 日期",
      category: "TODO 分类",
      summary: "TODO 两到三句摘要。",
      tags: ["TODO"],
      url: "TODO"
    }
  ],

  footer: {
    note: "TODO 页脚一句话，或留空字符串"
  }
};
