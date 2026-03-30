# SuperSkylark 部署说明

## 1. 部署目标

当前项目推荐使用这套最直接的上线结构：

```text
Internet
  -> Nginx
    -> Next.js App
    -> PostgreSQL
```

对应关系：

- `nginx`：对外监听 `80`
- `app`：Next.js 生产服务，容器内监听 `3001`
- `postgres`：PostgreSQL 16 数据库

## 2. 服务器部署清单

在正式部署前，先确认服务器具备下面这些条件：

- 一台 Linux 服务器，建议 Ubuntu 22.04 或 Debian 12
- 已开放 `80` 端口
- 如果后续接 HTTPS，还需要开放 `443`
- 已安装 Git
- 已安装 Docker Engine
- 已安装 Docker Compose 插件
- 已准备好域名，并解析到服务器公网 IP
- 已准备好生产数据库密码
- 已准备好 `AUTH_SECRET`
- 已准备好 `WEATHERAPI_KEY`

建议的服务器最低配置：

- 2 vCPU
- 2 GB 内存
- 20 GB 可用磁盘

如果后续文章图片和音乐文件会持续增长，建议额外预留磁盘空间。

## 3. 运行时数据目录

为了避免应用容器重建后丢失站内新增内容，生产环境需要额外持久化下面这些目录：

- `data/content/articles`：后台新建或编辑后的文章 MDX 文件
- `data/content/diary`：后台新建或编辑后的日记 MDX 文件
- `data/public/uploads`：文章配图等上传文件
- `data/public/music`：BGM 上传文件

这些目录通过 `docker-compose.yml` 挂载到 `app` 容器内部，因此：

- `docker compose up -d --build` 不会清空这些内容
- 删除 `app` 容器不会清空这些内容
- 删除服务器上的 `data/` 目录才会真正丢失对应文件

建议上线前先创建目录：

```bash
mkdir -p data/content/articles
mkdir -p data/content/diary
mkdir -p data/public/uploads
mkdir -p data/public/music
```

## 4. 相关文件

- [Dockerfile](/D:/myproject/SuperSkylark/Dockerfile)
- [docker-compose.yml](/D:/myproject/SuperSkylark/docker-compose.yml)
- [nginx/default.conf](/D:/myproject/SuperSkylark/nginx/default.conf)
- [.env.example](/D:/myproject/SuperSkylark/.env.example)

## 5. 环境变量模板

先基于模板创建生产环境变量文件：

```bash
cp .env.example .env
```

推荐生产 `.env` 内容如下：

```env
NODE_ENV=production
PORT=3001
DATABASE_URL="postgresql://postgres:your_strong_password@postgres:5432/superskylark?schema=public"
AUTH_SECRET="replace-with-a-long-random-secret"
AUTH_URL="https://your-domain.com"
WEATHERAPI_KEY="replace-with-your-weatherapi-key"
```

说明：

- `DATABASE_URL`
  - 这里的主机名必须写 `postgres`
  - 因为在 Docker Compose 网络中，应用通过服务名连接数据库
- `AUTH_SECRET`
  - 必须替换成强随机字符串
  - 可以用下面命令生成：

```bash
openssl rand -base64 32
```

- `AUTH_URL`
  - 填你最终对外访问的完整域名
  - 例如：`https://your-domain.com`
- `WEATHERAPI_KEY`
  - 来自 WeatherAPI

## 6. 首次上线步骤

### 6.1 安装 Docker

如果服务器还没安装 Docker，可按官方方式安装。

安装完成后检查：

```bash
docker --version
docker compose version
```

### 6.2 拉取项目代码

```bash
git clone https://github.com/SkylarkLiu/SuperSkylark.git
cd SuperSkylark
```

如果你本地还有未推送的提交，先在本地执行：

```bash
git push origin main
```

然后服务器再拉最新代码：

```bash
git pull origin main
```

### 6.3 创建生产环境变量

```bash
cp .env.example .env
```

然后编辑 `.env`：

```bash
nano .env
```

至少替换：

- `DATABASE_URL`
- `AUTH_SECRET`
- `AUTH_URL`
- `WEATHERAPI_KEY`

### 6.4 创建运行时持久化目录

```bash
mkdir -p data/content/articles
mkdir -p data/content/diary
mkdir -p data/public/uploads
mkdir -p data/public/music
```

如果服务器上运行 Docker 的用户不是当前登录用户，还需要确认这些目录具备可写权限。

### 6.5 构建并启动容器

```bash
docker compose up -d --build
```

启动后检查容器状态：

```bash
docker compose ps
```

### 6.6 执行数据库迁移

当前 Docker 运行镜像已经保留了 Prisma CLI，所以可以直接在 `app` 容器里跑迁移：

```bash
docker compose exec app npx prisma migrate deploy
```

如果你还需要初始化超级管理员账号，再执行：

```bash
docker compose exec app npm run prisma:seed
```

### 6.7 查看日志

```bash
docker compose logs -f app
docker compose logs -f nginx
docker compose logs -f postgres
```

### 6.8 访问站点

如果还没接 HTTPS，先访问：

```text
http://your-server-ip
```

如果域名已经解析并有反向代理配置，也可以直接访问域名。

### 6.9 已有线上实例的数据迁移

如果你的服务器上已经运行过旧版本，并且内容曾经写进过旧 `app` 容器，请先把旧数据导出到新的 `data/` 目录，再执行重建。

建议顺序：

1. 先确认旧容器还在：

```bash
docker ps -a
```

2. 创建新的持久化目录：

```bash
mkdir -p data/content/articles
mkdir -p data/content/diary
mkdir -p data/public/uploads
mkdir -p data/public/music
```

3. 从旧容器复制内容到宿主机：

```bash
docker cp superskylark-app:/app/content/articles/. ./data/content/articles
docker cp superskylark-app:/app/content/diary/. ./data/content/diary
docker cp superskylark-app:/app/public/uploads/. ./data/public/uploads
docker cp superskylark-app:/app/public/music/. ./data/public/music
```

4. 再执行重建：

```bash
docker compose up -d --build
```

如果旧容器已经被删除，这类文件系统内容通常无法再从 Docker 中恢复。

## 7. 日常运维命令

### 启动

```bash
docker compose up -d
```

### 重建并启动

```bash
docker compose up -d --build
```

### 停止

```bash
docker compose down
```

### 停止并删除数据库卷

```bash
docker compose down -v
```

注意：

- `-v` 会删除 PostgreSQL 数据卷
- 生产环境不要随便执行

### 查看容器状态

```bash
docker compose ps
```

### 查看实时日志

```bash
docker compose logs -f
```

### 进入应用容器

```bash
docker compose exec app sh
```

### 进入数据库容器

```bash
docker compose exec postgres sh
```

## 8. 服务器上线执行清单

建议按下面顺序执行，尽量不要跳步：

1. 拉取最新代码并确认当前分支正确。
2. 创建 `.env`，填写 `DATABASE_URL`、`AUTH_SECRET`、`AUTH_URL`、`WEATHERAPI_KEY`。
3. 创建运行时持久化目录：

```bash
mkdir -p data/content/articles
mkdir -p data/content/diary
mkdir -p data/public/uploads
mkdir -p data/public/music
```

4. 如果是从旧部署迁移，先执行旧容器内容导出，再继续后续步骤。
5. 执行构建并启动：

```bash
docker compose up -d --build
```

6. 执行数据库迁移：

```bash
docker compose exec app npx prisma migrate deploy
```

7. 如需初始化管理员账号，再执行：

```bash
docker compose exec app npm run prisma:seed
```

8. 查看容器状态：

```bash
docker compose ps
```

9. 查看日志，确认 `app`、`postgres`、`nginx` 无明显报错：

```bash
docker compose logs --tail=100 app
docker compose logs --tail=100 postgres
docker compose logs --tail=100 nginx
```

10. 打开站点并检查首页、文章页、日记页、工具页、联系页。
11. 登录管理员账号，测试：
- 新建文章
- 编辑文章
- 上传文章图片
- 上传 BGM

12. 到服务器上确认数据已真正落到宿主机目录：

```bash
find data/content -maxdepth 2 -type f
find data/public -maxdepth 2 -type f
```

13. 再执行一次重建验证持久化：

```bash
docker compose up -d --build
```

14. 重建后再次检查刚才新增的文章、图片、音乐是否仍可访问。

## 9. 数据持久化说明

当前项目有两类持久化数据。

### 9.1 PostgreSQL 数据

数据库数据通过 Compose volume 保存：

- 卷名：`postgres_data`
- 容器目录：`/var/lib/postgresql/data`

这意味着：

- 删除容器不会丢数据库
- 删除卷才会真正清空数据库

建议：

- 定期做 PostgreSQL 备份
- 升级前先备份
- 不要直接对生产库做破坏性操作

### 9.2 应用运行时文件

下面这些文件通过宿主机目录 `data/` 保存：

- `./data/content/articles -> /app/content/articles`
- `./data/content/diary -> /app/content/diary`
- `./data/public/uploads -> /app/public/uploads`
- `./data/public/music -> /app/public/music`

这意味着：

- 重建 `app` 容器不会丢文章、日记、配图和音乐文件
- 代码发版与内容文件是分开的两类资产
- 备份时不能只备数据库，还要备 `data/`

不建议在生产环境随意删除 `data/` 目录。

## 10. 备份脚本建议

仓库内可以放两类备份脚本：

- [scripts/backup-postgres.sh](/Users/superskylark/myproject/SuperSkylark/scripts/backup-postgres.sh)：导出 PostgreSQL
- [scripts/backup-runtime-data.sh](/Users/superskylark/myproject/SuperSkylark/scripts/backup-runtime-data.sh)：归档 `data/` 目录

推荐做法：

- 每天至少备份一次数据库
- 每天至少备份一次 `data/` 目录
- 升级前额外手动备份一次
- 备份文件不要和业务目录放在同一个磁盘分区太久

建议保留策略：

- 保留最近 7 天的日备份
- 保留最近 4 周的周备份
- 大版本升级前单独保留一份手工备份

如果服务器空间有限，至少保证：

- 数据库有最近一份可恢复备份
- `data/` 目录有最近一份可恢复归档

## 11. Nginx 说明

当前 Nginx 配置文件：

- [default.conf](/D:/myproject/SuperSkylark/nginx/default.conf)

当前行为：

- 监听 `80`
- 把所有请求转发到 `app:3001`
- 保留常见反向代理头
- 兼容 WebSocket 升级

当前还没有内置 HTTPS。后续上线正式域名时，建议加：

- Let's Encrypt
- 443 监听
- HTTP 跳转 HTTPS

## 12. 上线前检查清单

在正式切流量前，至少确认下面这些项目：

- `docker compose ps` 全部为健康或运行状态
- `docker compose logs app` 无 Prisma / Auth.js 报错
- 数据库迁移已执行
- 超级管理员账号可登录
- `data/content/articles`、`data/content/diary`、`data/public/uploads`、`data/public/music` 已创建
- `/articles`、`/diary`、`/tools`、`/contact` 可正常打开
- 首页天气卡正常显示
- BGM 播放器可正常播放和切歌
- 上传文章图片、上传 BGM 曲目在生产环境可用
- 新建文章或日记后，宿主机 `data/` 目录内可以看到对应文件
- 执行一次 `docker compose up -d --build` 后，已上传内容仍然存在
- 域名已正确解析

## 13. 当前边界

这套部署方案适合当前 MVP 阶段，特点是：

- 结构清晰
- 易于上线
- 便于排查
- 对单机部署友好

当前还未覆盖：

- 自动 HTTPS
- 自动备份
- 灰度发布
- 多实例负载均衡
- 对象存储分离图片和音频资源

如果后续访问量增长，再考虑把静态资源、数据库备份、HTTPS 和监控单独完善。
