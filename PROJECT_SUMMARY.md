# NovaBlog 项目说明文档

## 1. 项目简介

`NovaBlog` 是一个轻量级在线博客系统，支持用户注册登录、文章发布、分类管理、评论互动、收藏、点赞、作者主页与个人信息维护等功能。  
项目采用前后端分离思路实现，前端基于 `Vue 3 + HTML + CSS + JavaScript`，后端基于 `PHP + MySQL`。

本项目适合作为 Web 开发课程大作业，覆盖了页面设计、交互逻辑、接口开发、数据库设计、权限控制等核心知识点。

---

## 2. 技术栈

### 2.1 前端技术

- `HTML5`
  - 使用语义化标签，如 `header`、`section`、`form`、`article`
- `CSS3`
  - 自定义响应式布局
  - 卡片式玻璃拟态风格
  - 动画、浮动效果、粒子背景、3D 立方体效果
- `JavaScript`
  - 表单校验
  - 富文本编辑
  - 前端状态管理
  - 异步请求与交互逻辑
- `Vue 3`
  - 通过 CDN 引入
  - 使用 `createApp()` 创建应用
  - 使用 `v-if`、`v-for`、`v-model`、`@click` 等指令完成页面响应式渲染
- `Axios`
  - 用于前后端接口通信

### 2.2 后端技术

- `PHP`
  - 提供 REST 风格接口
  - 处理登录鉴权、文章 CRUD、评论、收藏、点赞、个人资料等业务
- `PDO`
  - 连接 MySQL 数据库
  - 使用预处理语句提升安全性

### 2.3 数据库

- `MySQL`
  - 存储用户、分类、文章、评论、收藏、点赞等数据

---

## 3. 项目结构

```text
D:\web\02
├─ index.html                # 单页应用入口
├─ database.sql              # 数据库建表脚本
├─ assets
│  ├─ css
│  │  └─ styles.css          # 全局样式与动画
│  └─ js
│     └─ app.js              # Vue 前端逻辑
└─ api
   ├─ config.php             # 数据库连接、会话与公共函数
   ├─ login.php              # 登录接口
   ├─ register.php           # 注册接口
   ├─ logout.php             # 退出接口
   ├─ user.php               # 当前用户信息接口
   ├─ posts.php              # 文章列表接口
   ├─ post_create.php        # 发布文章
   ├─ post_update.php        # 编辑文章
   ├─ post_delete.php        # 删除文章
   ├─ categories.php         # 分类列表
   ├─ category_create.php    # 新增分类
   ├─ category_delete.php    # 删除分类
   ├─ comments.php           # 评论列表
   ├─ comment_create.php     # 发布评论
   ├─ comment_delete.php     # 删除评论
   ├─ favorites.php          # 收藏列表
   ├─ favorite_toggle.php    # 收藏/取消收藏
   ├─ likes.php              # 点赞列表
   ├─ like_toggle.php        # 点赞/取消点赞
   └─ profile_update.php     # 修改个人信息
```

---

## 4. 核心功能

### 4.1 用户系统

- 用户注册
- 用户登录
- 用户退出
- 多账号切换
- 基于会话的登录状态保持
- 管理员与普通用户角色区分

### 4.2 文章系统

- 发布文章
- 编辑文章
- 删除文章
- 文章列表展示
- 文章详情展示
- 文章摘要与正文分区显示
- 正文支持图片粘贴嵌入

### 4.3 分类系统

- 分类展示
- 管理员新增分类
- 管理员删除分类
- 普通用户可使用已有分类发文

### 4.4 评论系统

- 发表评论
- 自动使用当前登录账号昵称
- 评论支持换行显示
- 评论头像显示
- 评论删除权限控制
  - 评论作者可删除
  - 帖子作者可删除
  - 管理员可删除

### 4.5 收藏与点赞系统

- 收藏文章 / 取消收藏
- 点赞文章 / 取消点赞
- 点赞不能重复，第二次点击即取消
- 个人主页可查看收藏文章和点赞文章

### 4.6 个人主页与作者主页

- 展示头像、用户名、简介
- 编辑个人信息
  - 用户名
  - 头像链接
  - 个人简介
- 查看自己发布的文章
- 查看作者主页
- 点击文章作者进入作者页面

### 4.7 页面交互与视觉效果

- 粒子背景动画
- 3D 立方体交互动画
- 卡片悬浮反馈
- 响应式布局
- 扁平化与未来科技感设计风格

---

## 5. 数据库设计

数据库脚本位于 [database.sql](./database.sql)。

### 5.1 users 用户表

用于存储用户账号、密码、角色、头像和个人简介。

### 5.2 categories 分类表

用于存储博客文章分类。

### 5.3 posts 文章表

用于存储文章标题、摘要、正文、作者、分类及时间信息。

### 5.4 comments 评论表

用于存储评论内容、评论作者、所属文章与时间信息。

### 5.5 favorites 收藏表

用于记录用户收藏了哪些文章。

### 5.6 likes 点赞表

用于记录用户点赞了哪些文章，并通过唯一约束防止重复点赞。

---

## 6. 核心代码说明

### 6.1 Vue 应用入口

文件：[assets/js/app.js](./assets/js/app.js)

```js
const { createApp } = Vue;

createApp({
  data() {
    return {
      currentView: "home",
      user: null,
      posts: [],
      categories: [],
      comments: [],
    };
  },
}).mount("#app");
```

作用：

- 创建 Vue 应用
- 管理前端状态
- 负责页面切换、数据请求和交互逻辑

### 6.2 用户登录与注册

前端核心方法：[assets/js/app.js](./assets/js/app.js) 中 `submitAuth()`

作用：

- 校验用户名和密码
- 调用 `api/login.php` 或 `api/register.php`
- 登录成功后写入当前用户状态

后端接口：

- [api/login.php](./api/login.php)
- [api/register.php](./api/register.php)

### 6.3 文章发布与编辑

前端核心方法：

- [assets/js/app.js](./assets/js/app.js) 中 `submitPost()`
- [assets/js/app.js](./assets/js/app.js) 中 `editPost()`

后端接口：

- [api/post_create.php](./api/post_create.php)
- [api/post_update.php](./api/post_update.php)
- [api/post_delete.php](./api/post_delete.php)

作用：

- 普通用户可发布文章
- 用户只能编辑/删除自己的文章
- 管理员可管理全部文章

### 6.4 文章列表聚合查询

文件：[api/posts.php](./api/posts.php)

核心特点：

- 联表查询作者信息
- 统计评论数
- 统计点赞数

示例：

```php
SELECT
  p.id,
  p.user_id,
  p.category_id,
  p.title,
  p.summary,
  p.content,
  u.username AS author_name,
  COUNT(DISTINCT c.id) AS comment_count,
  COUNT(DISTINCT l.id) AS like_count
FROM posts p
LEFT JOIN users u ON u.id = p.user_id
LEFT JOIN comments c ON c.post_id = p.id
LEFT JOIN likes l ON l.post_id = p.id
GROUP BY p.id
ORDER BY p.created_at DESC
```

### 6.5 评论功能

前端核心方法：

- [assets/js/app.js](./assets/js/app.js) 中 `submitComment()`
- [assets/js/app.js](./assets/js/app.js) 中 `deleteComment()`
- [assets/js/app.js](./assets/js/app.js) 中 `canDeleteComment()`

后端接口：

- [api/comment_create.php](./api/comment_create.php)
- [api/comment_delete.php](./api/comment_delete.php)
- [api/comments.php](./api/comments.php)

特点：

- 评论自动绑定当前登录用户
- 支持删除权限判断
- 支持评论头像和换行显示

### 6.6 收藏功能

前端核心方法：

- [assets/js/app.js](./assets/js/app.js) 中 `toggleFavorite()`

后端接口：

- [api/favorite_toggle.php](./api/favorite_toggle.php)
- [api/favorites.php](./api/favorites.php)

特点：

- 点击一次收藏
- 再次点击取消收藏

### 6.7 点赞功能

前端核心方法：

- [assets/js/app.js](./assets/js/app.js) 中 `toggleLike()`

后端接口：

- [api/like_toggle.php](./api/like_toggle.php)
- [api/likes.php](./api/likes.php)

特点：

- 点赞不可重复
- 连续点击两次即取消点赞

### 6.8 个人信息编辑

前端核心方法：

- [assets/js/app.js](./assets/js/app.js) 中 `saveProfile()`
- [assets/js/app.js](./assets/js/app.js) 中 `toggleProfileEditor()`

后端接口：

- [api/profile_update.php](./api/profile_update.php)

支持修改：

- 用户名
- 头像链接
- 个人简介

### 6.9 会话与权限控制

文件：[api/config.php](./api/config.php)

核心函数：

- `db()`：数据库连接
- `getJsonInput()`：获取 JSON 请求体
- `jsonResponse()`：统一返回 JSON
- `requireLogin()`：登录校验
- `requireAdmin()`：管理员校验

作用：

- 统一数据库访问
- 统一返回结构
- 提供接口访问权限控制

---

## 7. 页面亮点

### 7.1 首页科技感设计

- 晴空海蓝 + 奶油米白 + 暖橙配色
- 3D 立方体动态旋转
- 粒子背景动画
- 悬浮卡片与光感效果

### 7.2 文章富文本体验

- 正文内容支持直接输入 HTML 富文本
- 支持复制粘贴图片到正文
- 可在首页、文章页、作者页提取首图展示

### 7.3 多角色权限设计

- 管理员：管理所有文章与分类
- 普通用户：发布和管理自己的文章
- 评论删除具备更细粒度权限控制

---

## 8. 项目总结

本项目完整实现了一个轻量级博客系统，涵盖：

- 前端页面设计
- Vue 响应式开发
- PHP 接口开发
- MySQL 数据建模
- 用户权限控制
- 数据增删改查
- 评论、收藏、点赞等交互功能

从课程项目角度来看，本项目已经具备较完整的 Web 应用开发流程与功能闭环，能够体现对前端、后端、数据库以及交互设计的综合掌握。

---

## 9. 可继续扩展的方向

- 增加文章搜索高亮
- 增加文章标签系统
- 增加后台数据统计面板
- 支持头像上传而不仅是链接
- 增加富文本工具栏
- 增加文章浏览量统计
- 增加二级评论与回复功能

