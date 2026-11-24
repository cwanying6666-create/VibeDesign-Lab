# 浪味设计所

React、TypeScript、Vite 与 Tailwind CSS 网站。当前文件夹保留运行、构建、部署与字体维护所需文件。

## 运行与构建

```sh
npm ci
npm run dev
npm run build
npm run preview
node --test tests/shelfArticles.test.ts
```

Vercel 使用 `npm run build:combined`，发布 `dist-combined/`。前端当前不要求业务环境变量；本地部署授权与 `.env.local` 不应上传。`.vercel/project.json` 保留现有项目关联。

## 维护

页面源码位于 `src/`，线上静态资源与许可证位于 `public/`。`crawl-content.ts` 生成无需 JavaScript 的阅读版和 AI 可读文本，属于必要构建逻辑。字体子集维护脚本为 `scripts/subset-fonts.py`，需要 Python fonttools 与 brotli；原始字体保留用于生成子集与中文缺字回退。新增文案后可重新生成字体子集。

保留 Git 历史、本地开发依赖、部署 CLI 与授权文件。历史方案、模型、截图、设计档案、过期构建和未使用资源已清理。`dist/` 为最近一次验证通过的生产产物，可由构建重建。React Bits 与字体许可证随源码保留。

## 本地合并工程

个人主页和 `design-picks/` 的首页、详情页、收藏页是同一个 Vite 工程的入口。运行 `npm run dev:combined`，从主页的「去知识库」进入同源的 `/design-picks/`，「了解我」返回主页。

运行 `npm run build:combined` 生成 `dist-combined/`，再用 `npm run preview:combined` 验证构建。原有 `npm run build` 继续生成个人主页的生产构建，保留当前线上链接。

`design-picks/` 是设计拾光的唯一维护入口。`hackernews/` 保留原始数据和筛选记录，维护脚本在 `hackernews/maintenance/scripts/`，这些本地原始资料不参与联合部署。
