export const siteConfig = {
  name: "SuperSkylark",
  nameZh: "超级云雀",
  title: "SuperSkylark 超级云雀",
  description: "面向长期主义的个人技术站点，聚合文章、工具、实验日志与产品化思考。",
  slogan: "技术是打破边界的羽翼，思想是永恒自由的苍穹。",
  siteUrl: "https://superskylark.dev",
  ogImage: "/brand/superskylark.png",
  email: "864764135@qq.com",
  location: "广东 / 珠海",
  nav: [
    { title: "首页", href: "/" },
    { title: "文章", href: "/articles" },
    { title: "工具", href: "/tools" },
    { title: "日记", href: "/diary" },
    { title: "联系方式", href: "/contact" },
  ],
} as const;

export const toolEntries = [
  {
    name: "Snippet Forge",
    summary: "沉淀高频代码片段、命令模板与工程策略，构建可复用的执行单元。",
    status: "Concept",
    href: "/tools#snippet-forge",
    accent: "sky",
  },
  {
    name: "Focus Matrix",
    summary: "围绕目标、阻塞与节奏建立决策面板，让复杂执行保持可见与可控。",
    status: "Prototype",
    href: "/tools#focus-matrix",
    accent: "emerald",
  },
  {
    name: "Deploy Lens",
    summary: "整理部署链路、环境变量与上线校验，降低个人项目的交付摩擦。",
    status: "Planned",
    href: "/tools#deploy-lens",
    accent: "violet",
  },
] as const;

export const contactLinks = [
  {
    label: "邮箱",
    value: "864764135@qq.com",
    href: "mailto:864764135@qq.com",
  },
  {
    label: "GitHub",
    value: "github.com/skylarkliu",
    href: "https://github.com/skylarkliu",
  },
] as const;

export const siteHighlights = [
  "文章模块用于沉淀长期有效的技术判断、工程经验与系统化方法。",
  "工具模块承载持续迭代的小型产品，强调真实可用而非概念陈列。",
  "日记模块保留轻量但高密度的技术轨迹，记录思考、试验与迭代瞬间。",
] as const;
