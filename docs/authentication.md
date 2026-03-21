# Authentication & Authorization

## Stage Goal

为 SuperSkylark 建立可扩展的站内账号与权限体系，满足以下目标：

- 浏览站点内容不强制登录
- 支持“用户名或邮箱 + 密码”登录
- 用户数据可扩展到其他工具站点共享
- 在 `User` 表中记录工具注册状态与角色权限
- 为后台、文章管理、评论管理等后续功能预留统一鉴权入口

## Current Decision

当前采用：

- Auth.js Credentials Provider
- Prisma `User` 表存储站内账号
- JWT Session 保存登录态
- 角色 + 权限辅助函数控制访问能力

当前不接入 GitHub 登录。

## User Model

`User` 当前关键字段：

- `username`
  站内唯一用户名，可用于登录
- `email`
  站内唯一邮箱，也可用于登录
- `passwordHash`
  密码哈希，不存储明文密码
- `role`
  角色字段，数据库中使用以下取值：
  - `super_admin`
  - `admin`
  - `user`
- `registeredToolSlugs`
  用于记录该账号是否注册过其他工具，例如 `eternal`、`resume`

## Role Matrix

### `super_admin`

- 管理后台全部内容
- 编辑网站设置
- 管理用户
- 修改所有数据

### `admin`

- 管理部分后台内容
- 编辑和上传文章
- 管理评论区

### `user`

- 阅读文章
- 发表评论
- 查看评论

## Authorization Strategy

权限控制分两层：

1. 角色层级判断
   - `super_admin` > `admin` > `user`
2. 细粒度权限判断
   - 通过 `lib/auth/roles.ts` 中的权限映射统一处理

后续新增后台能力时，应优先使用统一的角色/权限辅助函数，而不是在页面里手写字符串判断。  
只要继续沿用这套辅助函数，`super_admin` 会天然覆盖未来新增的权限判断。

## Bootstrap Admin Account

项目内提供了 `prisma/seed.mjs`，用于初始化超级管理员账号：

- 用户名：`superskylark`
- 邮箱：`superskylark@superskylark.dev`
- 密码：`qwe!2345`
- 角色：`super_admin`

运行方式：

```bash
npm run prisma:seed
```

## Current Boundaries

当前阶段仍不包含：

- 邮箱验证码 / Magic Link
- 找回密码
- 多站点单点登录
- 已上线后台页面的完整 RBAC 接线

但数据结构、会话字段和鉴权工具已经为这些扩展预留了基础。
