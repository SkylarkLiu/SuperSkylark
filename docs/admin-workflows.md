# Admin Workflows

## Scope

当前为管理员与超级管理员开放两类站内操作：

- 文章上传与编写
- BGM 曲库上传

## Articles

在 `/articles` 页面中：

- `admin` 与 `super_admin` 可见 “上传” 按钮
- 点击后进入 `/articles/new`
- 该页面会直接生成站内 MDX 文件，落到 `content/articles`

当前表单支持：

- 标题
- slug
- 摘要
- 发布日期
- 分类
- 标签
- 是否发布
- 正文（MDX）

## BGM Library

所有用户都可以：

- 点击播放器右上角的播放列表按钮
- 查看当前曲库中的全部曲目
- 点击任意曲目切换播放

仅 `admin` 与 `super_admin` 可以：

- 连续点击播放器唱片三次
- 打开音乐上传面板
- 上传音频文件到 `public/music`

支持的音频格式：

- mp3
- wav
- ogg
- m4a
- flac
- aac

## Notes

- 播放器曲库目前以 `public/music` 目录为准
- 上传成功后会刷新曲库列表
- 普通用户没有上传入口，也不能调用上传接口
