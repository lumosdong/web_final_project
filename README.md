# NovaBlog 课程大作业

一个面向课程展示的轻量级在线博客系统，采用 `Vue 3 + PHP + MySQL` 实现，前端走未来科技风，包含漂浮、旋转、渐变、发光等动画效果。

## 功能清单

- 用户注册、登录、退出
- 文章新增、编辑、删除、浏览、详情查看
- 分类新增、删除、筛选
- 评论发布与展示
- 前台首页、文章页、详情页、登录页、后台管理页
- 表单校验、动态渲染、数据库持久化

## 项目结构

```text
.
├─ index.html
├─ assets
│  ├─ css/styles.css
│  └─ js/app.js
├─ api
│  ├─ config.php
│  ├─ user.php
│  ├─ register.php
│  ├─ login.php
│  ├─ logout.php
│  ├─ categories.php
│  ├─ category_create.php
│  ├─ category_delete.php
│  ├─ posts.php
│  ├─ post_create.php
│  ├─ post_update.php
│  ├─ post_delete.php
│  ├─ comments.php
│  └─ comment_create.php
└─ database.sql
```

## 运行方式

1. 创建 MySQL 数据库并执行 [database.sql](/D:/web/02/database.sql)。
2. 按需修改 [api/config.php](/D:/web/02/api/config.php) 中的数据库连接配置：
   - `DB_HOST`
   - `DB_NAME`
   - `DB_USER`
   - `DB_PASS`
3. 使用 PHP 内置服务器启动项目根目录：

```bash
php -S localhost:8000
```

4. 浏览器访问：

```text
http://localhost:8000/index.html
```

## 课程要求映射

- `HTML`：使用了 `header`、`section`、`article`、`form`、`nav` 等语义化标签
- `CSS`：实现了布局、视觉反馈、科技感动画与响应式适配
- `JavaScript / Vue`：实现表单校验、动态渲染、页面切换与状态管理
- `PHP + MySQL`：实现注册登录、文章分类评论 CRUD 与持久化存储

## 可继续增强

- 图片上传
- 富文本编辑器
- 评论删除
- 分类编辑
- 分页与文章搜索高亮
- 管理员/普通用户权限细分
