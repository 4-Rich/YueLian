# 约练 · 校园运动陪练平台

一个纯静态网站（HTML + CSS + JavaScript），无需安装任何依赖，可直接部署到 GitHub Pages、Netlify、Vercel 等静态托管平台。

## 文件结构

```
.
├── index.html        页面结构
├── css/
│   └── style.css     样式
├── js/
│   ├── data.js       数据层（陪练初始数据、浏览器本地存储）
│   └── app.js        页面逻辑（路由、预约、订单、后台）
└── .nojekyll         GitHub Pages 所需，避免文件被 Jekyll 处理
```

## 方法一：部署到 GitHub Pages

1. 注册 GitHub 账号，新建一个仓库（Repository），比如取名 `yuelian`。
2. 把本文件夹里的**全部文件**（包括 `.nojekyll`，注意它是隐藏文件）上传到仓库根目录。
   - 网页端：进入仓库 → Add file → Upload files → 把文件拖进去 → Commit。
   - 命令行：`git init` → `git add .` → `git commit -m "init"` → 关联远程仓库 → `git push`。
3. 进入仓库 **Settings → Pages**，Source 选择 `Deploy from a branch`，分支选 `main`（或 `master`），目录选 `/ (root)`，保存。
4. 等 1～2 分钟，访问地址形如：`https://你的用户名.github.io/仓库名/`。

## 方法二：部署到 Netlify（更简单）

1. 注册 Netlify 账号（可用 GitHub 账号直接登录）。
2. 进入 Netlify 后台，找到 **Sites → Add new site → Deploy manually**。
3. 把整个文件夹**直接拖进**上传区域，等待部署完成。
4. 得到一个形如 `https://随机名字.netlify.app` 的链接，可在 Site settings 里改成自定义名字。

> 也可以先把文件夹传到 GitHub 仓库，然后在 Netlify 里选 **Import from Git**，以后每次 `git push` 都会自动重新部署。

## 重要说明

- **网站是纯前端的**，没有后端服务器和数据库。注册、登录、陪练、预约、订单等数据都存在**访问者自己的浏览器 localStorage** 里。
  - 这意味着：不同设备、不同浏览器看到的数据互不相同，也不会同步。
  - 清除浏览器数据会重置所有账号和预约记录。
- 体验管理员账号：`admin` / `123456`。
- 想修改陪练列表，编辑 `js/data.js` 里的 `seedCoaches` 数组；想改文字，在 `index.html` 或 `js/app.js` 里搜索对应文字即可。
- 本站使用 hash 路由（`#/home` 这种形式），刷新页面不会出现 404，无需额外配置。
