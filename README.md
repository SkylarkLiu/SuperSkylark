# SuperSkylark 超级云雀

SuperSkylark 是一个面向长期构建的个人技术品牌网站，围绕文章、工具、日记与站点级体验展开。项目强调深色、克制、现代、少量未来感，并以可上线的 MVP 为核心目标持续迭代。

## 当前能力

- 基于 Next.js App Router 的站点架构
- 首页品牌化首屏、天气卡片、全站常驻 BGM 播放器
- MDX 文章与日记内容系统
- 站内账号登录与角色权限体系
- 管理员 / 超级管理员文章发布与编辑
- 文章编辑器支持图片上传
- BGM 曲库浏览与管理员上传
- PostgreSQL + Prisma 数据层
- Docker、Docker Compose、Nginx 部署文件

## 角色权限

- `super_admin`
  - 管理站点后台全部能力
  - 管理用户、数据、设置
  - 管理文章与 BGM 曲库
- `admin`
  - 管理文章内容
  - 上传文章图片
  - 上传 BGM 曲目
- `user`
  - 浏览公开页面
  - 预留评论与互动能力扩展

## 技术栈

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

## 主要页面

- `/`
- `/articles`
- `/articles/[slug]`
- `/articles/new`
- `/articles/[slug]/edit`
- `/tools`
- `/diary`
- `/diary/[slug]`
- `/contact`
- `/login`
- `/register`

## 本地开发

```bash
npm install
npm run prisma:generate
npm run dev
```

默认访问：

```text
http://localhost:3001
```

说明：

- 当前开发与构建脚本均显式使用 `--webpack`
- Windows 环境下已补齐 `@next/swc-win32-x64-msvc` 与 `lightningcss-win32-x64-msvc`

## 环境变量

至少需要配置：

```env
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/superskylark"
AUTH_URL="http://localhost:3001"
AUTH_SECRET="your-auth-secret"
WEATHERAPI_KEY="your_weatherapi_key"
```

说明：

- 天气卡同时使用 WeatherAPI 与节气/黄历接口
- 数据库为 PostgreSQL
- 认证为站内账号登录，不使用 GitHub OAuth

## 数据库初始化

1. 确保 PostgreSQL 已启动并创建数据库 `superskylark`
2. 执行 Prisma 生成与种子脚本

```bash
npm run prisma:generate
npm run prisma:seed
```

种子脚本会初始化站点默认超级管理员账号。若需调整，请编辑：

- `prisma/seed.mjs`

## 常用命令

```bash
npm run dev
npm run lint
npm run build
npm run verify
npm run prisma:generate
npm run prisma:migrate:dev
npm run prisma:studio
npm run prisma:seed
```

`verify` 会依次执行：

```bash
npm run lint && npm run prisma:generate && npm run build
```

## 内容编辑

管理员与超级管理员可在 `/articles` 页面看到上传入口，并可在文章卡片右上角进入编辑页。

文章编辑器支持：

- 标题、摘要、日期、分类、标签编辑
- MDX 正文编辑
- 文章图片上传
- 已发布状态控制

上传的文章图片会写入：

```text
public/uploads/articles
```

## BGM 系统

- 首页显示完整播放器卡片
- 非首页显示侧边悬浮播放器
- 全站切页保持播放状态
- 支持播放列表面板
- 管理员与超级管理员可上传 BGM 曲目

上传的音乐文件会写入：

```text
public/music
```

## 项目文档

- [产品说明](./docs/product.md)
- [架构说明](./docs/architecture.md)
- [设计系统](./docs/design-system.md)
- [认证设计](./docs/authentication.md)
- [管理员工作流](./docs/admin-workflows.md)
- [部署说明](./docs/deployment.md)

## 部署相关

仓库已包含以下部署文件：

- `Dockerfile`
- `docker-compose.yml`
- `nginx/default.conf`
- `.env.example`

推荐使用 Docker Compose 在服务器上部署：

```bash
cp .env.example .env
docker compose up -d --build
docker compose exec app npx prisma migrate deploy
docker compose exec app npm run prisma:seed
```

更多部署细节请查看：

- [docs/deployment.md](./docs/deployment.md)

## 当前状态

项目已具备可运行的 MVP 主体结构，当前重点已覆盖：

- 首页品牌与交互体验
- 账号登录与权限控制
- 文章发布 / 编辑
- 图片上传
- 天气与时间信息展示
- 全站 BGM 播放与曲库管理

后续适合继续推进的方向：

- 评论系统
- 管理后台聚合面板
- 工具模块真实功能化
- 更完整的内容工作流
- HTTPS、监控、备份与生产运维完善
