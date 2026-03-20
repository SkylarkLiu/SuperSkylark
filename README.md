# SuperSkylark 超级云雀

SuperSkylark 是一个以个人博客与工具展示为核心的技术品牌网站项目，强调深色、克制、现代、少量未来感的视觉气质，并以可上线 MVP 为第一目标。

## Features

- Next.js App Router + TypeScript 项目结构
- 深色设计系统与响应式首页
- 文章 / 日记 MDX 内容系统
- 工具列表与联系方式页面
- 基础 SEO：metadata、`robots.txt`、`sitemap.xml`
- PostgreSQL + Prisma + Auth.js 基础底座
- Docker、Docker Compose、Nginx 部署文件

## Tech Stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS v4
- shadcn/ui
- MDX
- PostgreSQL
- Prisma
- Auth.js
- Docker / Docker Compose
- Nginx

## Pages

- `/`
- `/articles`
- `/articles/[slug]`
- `/tools`
- `/diary`
- `/diary/[slug]`
- `/contact`

## Local Development

```bash
npm install
npm run prisma:generate
npm run dev
```

默认访问 `http://localhost:3000`。

说明：
当前 Windows 环境下 Next.js 16 的 Turbopack 与本机 SWC 原生绑定不兼容，因此开发与构建脚本都显式使用了 `--webpack`。

## Environment Variables

请基于 `.env.example` 创建 `.env` 或 `.env.local`。

核心变量：

- `DATABASE_URL`
- `AUTH_SECRET`
- `AUTH_GITHUB_ID`
- `AUTH_GITHUB_SECRET`
- `AUTH_URL`

## Common Commands

```bash
npm run dev
npm run lint
npm run build
npm run prisma:generate
npm run prisma:migrate:dev
npm run prisma:studio
npm run verify
```

`verify` 会依次执行：

```bash
npm run lint && npm run prisma:generate && npm run build
```

注意：
如果本地正在运行开发服务，Windows 上的 `prisma generate` 可能因为文件占用触发 `EPERM`。

## Deployment

项目已包含以下部署文件：

- `Dockerfile`
- `docker-compose.yml`
- `nginx/default.conf`
- `docs/deployment.md`

容器化与生产部署说明请查看：

- [`docs/deployment.md`](./docs/deployment.md)

## Project Docs

- [`docs/product.md`](./docs/product.md)
- [`docs/architecture.md`](./docs/architecture.md)
- [`docs/design-system.md`](./docs/design-system.md)
- [`docs/deployment.md`](./docs/deployment.md)

## Current Status

当前项目已完成 MVP 主体结构，但以下部分仍属于后续增强项：

- GitHub OAuth 真实联调
- 联系表单提交链路
- 工具区真实功能与详情页
- 生产 HTTPS、备份与监控
