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

## 3. 相关文件

- [Dockerfile](/D:/myproject/SuperSkylark/Dockerfile)
- [docker-compose.yml](/D:/myproject/SuperSkylark/docker-compose.yml)
- [nginx/default.conf](/D:/myproject/SuperSkylark/nginx/default.conf)
- [.env.example](/D:/myproject/SuperSkylark/.env.example)

## 4. 环境变量模板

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

## 5. 首次上线步骤

### 5.1 安装 Docker

如果服务器还没安装 Docker，可按官方方式安装。

安装完成后检查：

```bash
docker --version
docker compose version
```

### 5.2 拉取项目代码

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

### 5.3 创建生产环境变量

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

### 5.4 构建并启动容器

```bash
docker compose up -d --build
```

启动后检查容器状态：

```bash
docker compose ps
```

### 5.5 执行数据库迁移

当前 Docker 运行镜像已经保留了 Prisma CLI，所以可以直接在 `app` 容器里跑迁移：

```bash
docker compose exec app npx prisma migrate deploy
```

如果你还需要初始化超级管理员账号，再执行：

```bash
docker compose exec app npm run prisma:seed
```

### 5.6 查看日志

```bash
docker compose logs -f app
docker compose logs -f nginx
docker compose logs -f postgres
```

### 5.7 访问站点

如果还没接 HTTPS，先访问：

```text
http://your-server-ip
```

如果域名已经解析并有反向代理配置，也可以直接访问域名。

## 6. 日常运维命令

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

## 7. 数据持久化说明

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

## 8. Nginx 说明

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

## 9. 上线前检查清单

在正式切流量前，至少确认下面这些项目：

- `docker compose ps` 全部为健康或运行状态
- `docker compose logs app` 无 Prisma / Auth.js 报错
- 数据库迁移已执行
- 超级管理员账号可登录
- `/articles`、`/diary`、`/tools`、`/contact` 可正常打开
- 首页天气卡正常显示
- BGM 播放器可正常播放和切歌
- 上传文章图片、上传 BGM 曲目在生产环境可用
- 域名已正确解析

## 10. 当前边界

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
