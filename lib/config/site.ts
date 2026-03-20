export const siteConfig = {
  name: "SuperSkylark",
  nameZh: "超级云雀",
  title: "SuperSkylark 超级云雀",
  description: "一个聚合文章、工具与日记的个人技术品牌站点。",
  slogan: "技术是打破边界的羽翼，思想是永恒自由的苍穹。",
  siteUrl: "https://superskylark.dev",
  ogImage: "/brand/superskylark-logo.svg",
  email: "hello@superskylark.dev",
  location: "Shanghai / Remote",
  nav: [
    { title: "文章", href: "/articles" },
    { title: "工具", href: "/tools" },
    { title: "日记", href: "/diary" },
    { title: "联系方式", href: "/contact" },
  ],
} as const;

export const toolEntries = [
  {
    name: "Snippet Forge",
    summary: "沉淀高频代码片段与命令模板，快速生成可复用的工程片段。",
    status: "Concept",
    href: "/tools#snippet-forge",
    accent: "sky",
  },
  {
    name: "Focus Matrix",
    summary: "用极简的结构追踪每日重点、执行阻塞与长期目标的推进状态。",
    status: "Prototype",
    href: "/tools#focus-matrix",
    accent: "emerald",
  },
  {
    name: "Deploy Lens",
    summary: "为个人项目整理部署清单、环境变量与上线前校验流程。",
    status: "Planned",
    href: "/tools#deploy-lens",
    accent: "violet",
  },
] as const;

export const contactLinks = [
  {
    label: "邮箱",
    value: "hello@superskylark.dev",
    href: "mailto:hello@superskylark.dev",
  },
  {
    label: "GitHub",
    value: "github.com/superskylark",
    href: "https://github.com/superskylark",
  },
  {
    label: "X / Twitter",
    value: "@superskylark",
    href: "https://x.com/superskylark",
  },
] as const;

export const siteHighlights = [
  "文章记录长期思考与工程实践",
  "工具区承载持续迭代的小型产品",
  "日记区保留更轻量的日常技术轨迹",
] as const;
