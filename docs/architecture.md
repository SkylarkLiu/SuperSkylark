# SuperSkylark 超级云雀 架构文档

## 1. 架构目标

项目采用“可上线的 MVP + 易扩展”原则，围绕以下目标设计：

- 保持代码结构清晰
- 降低早期复杂度
- 支持内容站快速上线
- 为认证、数据库、工具扩展预留空间
- 支持容器化部署

## 2. 技术选型

### 2.1 前端

- Next.js（App Router）
- React
- TypeScript
- Tailwind CSS
- shadcn/ui

### 2.2 内容系统

- MDX

### 2.3 数据层

- PostgreSQL
- Prisma

### 2.4 认证

- Auth.js

### 2.5 部署

- Docker
- Docker Compose
- Nginx

## 3. 当前目录结构

```text
superskylark/
|- app/
|  |- api/auth/[...nextauth]/
|  |- articles/
|  |- diary/
|  |- tools/
|  |- contact/
|  |- error.tsx
|  |- loading.tsx
|  |- not-found.tsx
|  |- robots.ts
|  |- sitemap.ts
|  |- globals.css
|  |- layout.tsx
|  |- page.tsx
|- components/
|  |- layout/
|  |- shared/
|  |- ui/
|- content/
|  |- articles/
|  |- diary/
|- data/
|  |- content/
|  |  |- articles/
|  |  |- diary/
|  |- public/
|  |  |- uploads/
|  |  |- music/
|- lib/
|  |- config/
|  |- content/
|  |- db/
|- prisma/
|  |- schema.prisma
|- nginx/
|  |- default.conf
|- docs/
|  |- product.md
|  |- architecture.md
|  |- design-system.md
|  |- deployment.md
|- Dockerfile
|- docker-compose.yml
|- .env.example
```

## 4. 模块分层

### 4.1 `app/`

负责：

- 页面入口
- 路由结构
- metadata
- loading / error / not-found
- robots / sitemap

### 4.2 `components/`

- `ui/`：shadcn/ui 基础组件
- `layout/`：页头、页脚、用户区
- `shared/`：内容卡片、空状态、模块标题、工具卡片等

### 4.3 `lib/`

- `content/`：MDX 读取、frontmatter 解析、内容渲染
- `db/`：Prisma Client
- `config/`：站点配置、导航、工具数据、联系信息

### 4.4 `content/`

- `articles/`：文章 MDX
- `diary/`：日记 MDX

### 4.5 `data/`

- 生产环境运行时持久化目录
- `data/content/articles/`：站内新增或编辑后的文章 MDX
- `data/content/diary/`：站内新增或编辑后的日记 MDX
- `data/public/uploads/`：文章图片等上传文件
- `data/public/music/`：BGM 上传文件

## 5. 数据边界

### 当前实现

- 文章与日记：文件系统 + MDX
- 文章图片与 BGM：文件系统上传
- 工具展示：首页与工具页读取静态配置
- 用户与鉴权：PostgreSQL + Prisma + Auth.js
- 联系消息：数据库 schema 已预留，页面提交逻辑未接入

### 后续扩展

- 工具信息可迁移到 PostgreSQL
- 联系表单可写入 `ContactMessage`
- 用户资料、收藏、阅读记录可进入数据库

## 6. 核心实体

### Auth 相关

- `User`
- `Account`
- `Session`
- `VerificationToken`

### 站点扩展

- `Tool`
- `ContactMessage`

## 7. 当前路由

```text
/
/articles
/articles/[slug]
/tools
/diary
/diary/[slug]
/contact
/api/auth/[...nextauth]
/robots.txt
/sitemap.xml
```

## 8. SEO 与状态策略

已实现：

- 站点级 metadata
- 页面级 metadata
- Open Graph / Twitter Card
- `robots.txt`
- `sitemap.xml`
- `loading.tsx`
- `error.tsx`
- `not-found.tsx`

## 9. 部署拓扑

```text
Internet
  -> Nginx
    -> Next.js App
    -> PostgreSQL
```

说明：

- Nginx 负责反向代理
- Next.js 以容器方式运行
- PostgreSQL 以独立容器运行
- Docker Compose 统一编排
- `app` 运行时内容通过宿主机 `data/` 目录持久化

## 10. 当前风险与注意事项

- GitHub OAuth 还需真实环境变量才能完成联调
- Windows 上运行 `prisma generate` 可能因文件占用触发 `EPERM`
- 工具与联系消息数据库模型已准备，但写入链路尚未启用
- 当前部署方案为 MVP 单机部署方案，未含 HTTPS 自动化与备份自动化
- 文章、日记、图片、音乐当前依赖单机文件持久化，后续若做多实例需迁移到更适合的内容或对象存储方案
