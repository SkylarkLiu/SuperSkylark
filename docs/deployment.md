# SuperSkylark 超级云雀 部署说明

## 1. 部署结构

当前项目采用以下部署结构：

```text
Internet
  -> Nginx
    -> Next.js App
    -> PostgreSQL
```

说明：

- Nginx 负责反向代理
- Next.js 应用以 Docker 容器运行
- PostgreSQL 以独立容器运行
- Docker Compose 统一编排应用与数据库

## 2. 相关文件

- [`Dockerfile`](d:/newProject/superskylark/Dockerfile)
- [`docker-compose.yml`](d:/newProject/superskylark/docker-compose.yml)
- [`nginx/default.conf`](d:/newProject/superskylark/nginx/default.conf)
- [`.env.example`](d:/newProject/superskylark/.env.example)

## 3. 本地构建与运行

### 3.1 准备环境变量

复制环境变量模板：

```bash
cp .env.example .env
```

Windows PowerShell 可手动创建 `.env`，并至少填写：

- `DATABASE_URL`
- `AUTH_SECRET`
- `AUTH_GITHUB_ID`
- `AUTH_GITHUB_SECRET`
- `AUTH_URL`

### 3.2 本地 Docker 启动

```bash
docker compose up --build
```

默认访问：

- 站点：`http://localhost`
- Next.js 容器内部端口：`3001`
- PostgreSQL 容器内部端口：`5432`

### 3.3 停止服务

```bash
docker compose down
```

如果需要同时删除数据库卷：

```bash
docker compose down -v
```

注意：`-v` 会删除 PostgreSQL 数据卷，请谨慎使用。

## 4. 生产部署步骤

### 4.1 服务器准备

- 安装 Docker
- 安装 Docker Compose 插件
- 准备域名并解析到服务器
- 准备生产环境变量

### 4.2 上传项目

将项目代码上传到服务器目标目录。

### 4.3 配置环境变量

基于 `.env.example` 创建生产 `.env`，并替换为真实值：

- 使用强随机值作为 `AUTH_SECRET`
- 使用真实 PostgreSQL 密码
- 使用真实 GitHub OAuth 配置
- 将 `AUTH_URL` 设置为生产域名，如 `https://your-domain.com`

### 4.4 启动服务

```bash
docker compose up -d --build
```

### 4.5 执行数据库迁移

当前项目已接入 Prisma。首次部署后建议在应用容器内执行：

```bash
docker compose exec app npx prisma migrate deploy
```

如果只是生成客户端，可执行：

```bash
docker compose exec app npx prisma generate
```

## 5. 数据持久化注意事项

PostgreSQL 数据通过 Compose volume 持久化：

- 卷名：`postgres_data`
- 挂载路径：`/var/lib/postgresql/data`

注意事项：

- 不要随意执行 `docker compose down -v`
- 生产环境建议定期做数据库备份
- 升级 PostgreSQL 镜像前建议先备份数据
- 若迁移 schema，请优先使用 Prisma migration 流程

## 6. 环境变量说明

### `NODE_ENV`

- 建议生产环境设为 `production`

### `PORT`

- Next.js 应用监听端口，容器内默认 `3001`

### `DATABASE_URL`

- PostgreSQL 连接串
- 在 Compose 网络中主机名应使用服务名 `postgres`

示例：

```env
DATABASE_URL="postgresql://postgres:postgres@postgres:5432/superskylark?schema=public"
```

### `AUTH_SECRET`

- Auth.js 使用的密钥
- 必须为强随机字符串

### `AUTH_GITHUB_ID`

- GitHub OAuth App 的 Client ID

### `AUTH_GITHUB_SECRET`

- GitHub OAuth App 的 Client Secret

### `AUTH_URL`

- 站点对外访问地址
- 用于 Auth.js 回调与生成正确链接

## 7. 反向代理说明

Nginx 配置文件位于：

- [`nginx/default.conf`](d:/newProject/superskylark/nginx/default.conf)

当前代理逻辑：

- 监听 `80`
- 所有请求转发到 `app:3001`
- 透传 `Host`、`X-Forwarded-*` 等常见头
- 保留 WebSocket 升级相关头

后续可扩展：

- HTTPS / Let's Encrypt
- gzip / brotli
- 缓存策略
- 更细粒度的安全头配置

## 8. 当前范围说明

当前部署方案属于 MVP 级可部署方案，重点是：

- 能构建
- 能编排
- 能运行
- 能持久化数据库

当前未包含：

- 自动 HTTPS 证书签发
- 自动备份
- 灰度发布
- 多实例负载均衡
