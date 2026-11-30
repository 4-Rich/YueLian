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


- **网站是纯前端的**，没有后端服务器和数据库。注册、登录、陪练、预约、订单等数据都存在**访问者自己的浏览器 localStorage** 里。
  - 这意味着：不同设备、不同浏览器看到的数据互不相同，也不会同步。
  - 清除浏览器数据会重置所有账号和预约记录。
- 体验管理员账号：`admin` / `123456`。
- 想修改陪练列表，编辑 `js/data.js` 里的 `seedCoaches` 数组；想改文字，在 `index.html` 或 `js/app.js` 里搜索对应文字即可。
- 本站使用 hash 路由（`#/home` 这种形式），刷新页面不会出现 404，无需额外配置。
