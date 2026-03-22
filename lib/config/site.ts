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
    name: "AI简历生成",
    summary: "一个AI 驱动的简历制作网站",
    status: "RESUME",
    href: "/resume",
    accent: "sky",
  },
  {
    name: "永恒胶囊",
    summary: "永恒胶囊是一个专注于数字记忆管理的应用，旨在帮助用户存储和守护重要的数字资产",
    status: "ETERNAL",
    href: "/eternal",
    accent: "emerald",
  }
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
