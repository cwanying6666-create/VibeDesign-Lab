# 浪味设计所 · DESIGN.md

> 提取日期：2026-11-13。来源：当前本地网站源码，站点标识 https://www.vibedesignlab.xyz/ 。这是一份实现现状的设计规范，不是重新设计提案；本次未对线上版本做浏览器视觉比对。下文的视觉风格描述是对现有组件的归纳，尺寸、色值与断点来自源码。

## 1. 品牌与视觉语言

品牌名称：浪味设计所；人物身份：浪味仙女、体验设计师。核心主题是设计师在 AI 时代的成长、公开学习与设计工作流。

整体采用白底、深色文字、电光蓝强调与低饱和粉紫色辅助。视觉重心是带白色描边的 3D 人物、可交互贴纸、商品化的知识展架，以及奶油色复古打字机。版面以大块留白、短标题、旋转色块和胶囊按钮形成轻松的个人工作室气质。

延续此风格时：用蓝色承担主要行动与标题强调，用紫色承担辅助链接、细线和状态；用粉紫浅底组织氛围。优先复用现有插画，不用无关图标替换人物、商品或贴纸。普通内容保持清晰排版，装饰与动画不得遮挡阅读和点击。

## 2. 配色

| 用途 | 色值 | 源码变量 |
| --- | --- | --- |
| 主文字 | `#151515` | `--pen-ink` |
| 标题文字 | `#242126` | `--pen-heading-ink` |
| 正文 | `#625d6d` | `--pen-body` |
| 次要文字 | `#504b59` | `--pen-muted` |
| 页面基础 | `#ffffff` | `--pen-white` |
| 主要强调、主按钮 | `#173ef5` | `--pen-blue` |
| 紫色链接与状态 | `#6240b1` | `--pen-purple` |
| 紫色描边 | `#8b64dc` | `--pen-purple-border` |
| 粉色标题底块 | `#f9c3e5` | `--pen-pink` |
| 公告条与展架标牌 | `#d3c5fa` | `--pen-pool` |
| 课程区域底色 | `#f8f6fe` | `--pen-course-bg` |
| 胶囊浅底 | `#f5efff` | `--pen-sticker-bg` |
| 标签浅底 | `#efedff` | `--pen-tag-bg` |
| WORKFLOW 水印 | `#e6dffd` | `--pen-workflow` |
| 轻分隔线 | `#e8e3f1` | `--pen-rule` |

组件专用色：展架背景 `#fff2d9`，柜体粉色 `#f9c3e5`，边缘 `#ffd9ed`，内侧 `#ec8abb`；墙面奶油色 `#fff1d6`、紫色瓷砖 `#c79af1`；课程纸张 `#fffcf4`、纸张文字 `#383144`、纸张边线 `#e5dfd3`。这些组件色并不全部被抽象成全局变量。

## 3. 字体与排版

| 使用位置 | 字体 |
| --- | --- |
| 中文全局 | Source Han Sans CN Core → Source Han Sans CN → PingFang SC → Microsoft YaHei → sans-serif |
| 英文、数字 | Inter → 上述中文回退 |
| 顶部品牌文字 | Smiley Sans，400 字重 |
| 经历区与分类目录 | Noto Sans SC → 全局字体 |

字体在 `public/fonts/` 自托管，使用 `font-display: swap`。中文与品牌字体有子集；完整思源字体负责缺字回退。不要删除完整字体和字体许可证。新增文案后，可用 `scripts/subset-fonts.py` 重新生成子集。

全局正文基准：21px / 1.45 / 400。长段落常用 1.8 行高。字重等级：400、500、600、700、800、900。小标题眉题 13px / 1.2 / 600，字距 2px。

实际组件字号优先于根变量，不能直接把根变量当作最终显示字号：

| 元素 | 桌面常态 | 手机（≤767px） |
| --- | --- | --- |
| 品牌文字 | 25px | 20px |
| 导航 | 16px | 14px |
| 首屏介绍 | 22px | `clamp(12px, 3.7vw, 18px)` |
| 首屏“我是” | 55px | `clamp(29px, 9vw, 46px)` |
| 首屏姓名 | 67px | `clamp(34px, 10.7vw, 54px)` |
| 课程主标题 | `clamp(28px, 4.1cqw, 60px)` | `clamp(28px, 8vw, 38px)` |
| 课程强调词 | `clamp(27px, 3.85cqw, 56px)` | 继承主标题 |
| 公告文字 | 22px | 17px |
| 文章弹窗标题 | 30px | 24px |
| 手机课程纸张正文 | — | 16px / 1.75 |

桌面高度≤700px时，首屏两个标题块缩至 42px、52px，介绍为18px。课程中的 `cqw` 相对于课程舞台容器宽度，不是视口宽度。

## 4. 页面结构与栅格

顺序：固定导航 → 人物首屏 → 滚动公告 → 五层个人经历 → 三维文章展架 → 课程打字机 → 撕纸过渡 → 联系贴纸。

- 内容容器最大宽度1440px，水平居中。
- 标准内容边距88px；≤1199px时48px；≤767px时 `clamp(20px, 5.6vw, 32px)`。
- 常用基础间距8、16、24px；区域内另有明确的28、32、40、44px等组件间距，不强行归并成单一倍数系统。
- 桌面导航高度68px；≤1023px改为116px双行导航。
- 默认锚点避让固定导航：导航高度+12px；沉浸展架另有自己的滚动定位逻辑。
- 桌面首屏占一个视口，优先 `100dvh`，公告条56px；人物底部允许向下延伸32px。
- 手机首屏舞台680px，公告条52px；768–1023px舞台790px。
- 桌面经历区采用sticky与纵深层叠；手机区块整体按自然顺序排列，经历区内部仍有纵深滚动。

## 5. 核心组件

### 导航

固定顶部、z-index 50。默认白色50%透明背景，20px模糊、140%饱和度，底部1px浅线；不支持模糊时使用96%不透明白底。品牌头像与文字在左，导航居中，Contact胶囊在右。导航激活项使用紫色、700字重；hover显示短下划线。

进入经历区时切换白字透明导航，背后延伸210px紫色渐变。进入沉浸式文章展架时导航可淡出并禁止交互，退出后恢复。

### 按钮与标题贴纸

主按钮：蓝底白字、1px蓝色边框、100px胶囊圆角，基准最小高度52px，内边距10px 25px，图标间距24px，箭头29px。课程按钮另按容器缩放，最小高度44px。

Contact：浅紫底、紫字、1.5px紫色描边、胶囊圆角；桌面常规宽145px、高39px（≤1199px宽130px），≤1023px为104×44px。hover改为紫底白字，active下移1px。

强调标题为真实文本加色块：粉底黑字前缀旋转−3°，蓝底白字姓名旋转2°；通用蓝底强调词旋转−1°。AI标签带选框四角，旋转−8°；Vibe Designer为紫色描边胶囊，旋转6°。不要将正文也处理成倾斜贴纸。

### 三维知识展架

Three.js渲染奶油粉紫色三联展柜，文章按AI入门知识、AI工具指南、AI设计实战组织，商品模型作为文章入口。布局和文章绑定共享 `src/lib/shelfArticles.ts` 数据入口。

墙面与棋盘地面、粉色圆角柜体、淡紫标牌共同构成场景。视口使用一个屏幕高度加底部纸边延展；`--shelf-paper-depth: clamp(140px, 13vw, 200px)`。底部撕纸SVG只占额外条带。

支持相机转动、商品选择、分类目录与列表降级。手机显示分类胶囊，按钮触控高度至少44px。不要删除键盘入口、加载占位图或失败时的文章列表入口。手机关闭动态阴影以降低渲染开销。

### 文章与分类弹窗

使用原生dialog与全屏透明容器，遮罩为22%奶油白加16px模糊。内容模拟浏览器窗口：白色面板、20px圆角、56px工具栏、红黄绿窗口点、圆角地址栏。

文章详情桌面使用商品展示与正文双栏；分类目录左侧为分类胶囊，右侧为文章列表。选中分类白底紫字并显示人物头像；文章条目hover/focus用紫色处理。

≤767px改为纵向排列，左右合计留32px，内容间距24px，尊重safe-area，标题可自动断词。分类标签横排，列表可内部滚动；关闭按钮扩大命中范围，读原文按钮至少44px高。

### 课程打字机

浅紫背景、顶部42px圆角和轻微向上阴影。桌面舞台16:9，最大1440px，并随可用视口高度缩放。左侧文案约40%宽，右侧奶油紫色打字机约46%宽；淡紫色WORKFLOW作背景水印。

纸张奶油白、1px暖灰边、2px顶部圆角，配轻微内阴影。课程内容为“01 / 这门课讲什么？”、“02 / 这门课怎么学？”以及三项统计。

手机取消16:9限制：标题、说明、按钮、可读课程纸张、机器图片依次流式排列；隐藏背景水印、纸张裁切窗口、敲键与撞针装饰。可读纸张采用24px 20px内边距、12px圆角。统计项允许换行。

### 联系贴纸

白底，粉紫模糊光晕，淡粉CONTACT ME背景标题。人物、微信、小红书、X、抖音使用独立透明WebP，保留白色贴纸边和撕贴交互。

桌面舞台最大1440px、比例1440:810。≤640px舞台620px高，人物宽130%、left −15%、top 100px；社交贴纸按独立位置布局。元素的透明边缘允许局部裁切，但实际标签应保持可识别、可点击。撕纸过渡手机高度140px。

微信复制后显示反馈胶囊：手机宽 `calc(100vw - 32px)`、最大430px、高136px，文字可换行，微信号允许断词。

## 6. 动效与可访问性

- 桌面首屏按介绍→姓名→AI→Vibe→社交图标顺序入场，常规0.24秒，`power2.out`，小幅位移或缩放。
- 通用滚动揭示：0.4秒、纵向14px、stagger 0.1秒。
- 锚点滚动使用GSAP，支持用户滚轮、触摸和键盘中断，完成后转移焦点。
- 首屏流体仅用于精确指针设备，手机及减少动态效果模式不加载特效。
- `prefers-reduced-motion: reduce` 时关闭过渡，经历区各层自然显示；所有层限制100%宽度且取消旧最小高度，防止横向溢出。
- 聚焦样式基准为3px蓝色outline、5px offset；弹窗与特殊组件有局部覆盖。
- 保留跳到内容链接、sr-only文本、dialog语义、图片替代文本和按钮标签。纯装饰图片不重复朗读。

## 7. 响应式边界

| 边界 | 作用 |
| --- | --- |
| ≤1199px | 内容边距与部分桌面布局收紧 |
| ≤1023px | 双行导航、平板首屏；≥1024px启用桌面视口首屏与社交图标 |
| ≤767px | 手机流式布局、弹窗纵向布局、课程可读纸张 |
| ≤640px | 联系贴纸手机布局 |
| ≤639px | 展架局部控件与分类弹窗细化规则 |
| 弹窗面板容器≤659px | 浏览器窗口隐藏辅助工具，仅保留窗口点与地址栏 |

不同组件现存断点并不完全一致；维护时先按组件规则核对，不把所有小屏规则擅自合并为一个断点。不得通过隐藏整个页面横向溢出来掩盖内容宽度错误。

## 8. 素材与实现映射

| 内容 | 文件或目录 |
| --- | --- |
| 主色与字体 | `src/styles/pen-theme.css` |
| 页面基础布局 | `src/styles/pen-home.css` |
| 手机覆盖规则 | `src/styles/pen-mobile.css` |
| 桌面首屏视口适配 | `src/styles/pen-hero-viewport.css` |
| 经历动效与坐标 | `src/components/ExperienceJourney.*`、`journeyLayers.json` |
| 展架模型与装饰 | `src/lib/shelfScene.ts`、`shelfDecorations.ts` |
| 展架与弹窗 | `ArticleShelf3D.*`、`ArticlePreview.*`、`CategoryPreview.*` |
| 课程舞台与纸张 | `src/components/CourseTypewriter.*` |
| 联系区域 | `src/components/ContactStickers.*` |
| 页面动效 | `src/hooks/usePageMotion.ts` |
| 首屏人物与品牌头像 | `public/assets/pen/hero-girl-neutral.webp`、`brand.webp` |
| 经历、社交、展架、联系素材 | `public/assets/journey/`、`hero-social/`、`shelf/`、`contact-stickers/` |
| 字体及使用许可 | `public/fonts/` |

现有颜色、比例和交互以组件实际规则为准。`tailwind-theme.css`与`tokens.css`仍有通用定义，不能将所有声明都当作当前页面正在使用的视觉规范。

## 9. 复用与验收

延展页面时复用主色、中文字体、蓝色标题贴纸、紫色描边胶囊和纸张组件；保持正文可读，避免把现有绝对定位坐标整体复制到新内容区。

建议验收320、390、430、700与1440px宽度，同时检查普通模式与减少动态效果模式：无整页横向溢出、导航不遮挡主要内容、文章目录可关闭且链接可访问、课程信息能读完、社交入口可触达。这里是复用后的验收建议，不代表本次重新执行了这些浏览器测试。

## 附录：当前主主题原始变量

以下为提取时 `pen-theme.css` 的变量快照，便于直接复用。它是基础值，仍需应用前述媒体查询与组件覆盖。

```css
:root {
  --pen-font: 'Source Han Sans CN Core', 'Source Han Sans CN', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  --pen-font-latin: 'Inter', 'Source Han Sans CN Core', 'Source Han Sans CN', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  --pen-ink: #151515;
  --pen-heading-ink: #242126;
  --pen-body: #625d6d;
  --pen-muted: #504b59;
  --pen-white: #fff;
  --pen-blue: #173ef5;
  --pen-purple: #6240b1;
  --pen-purple-border: #8b64dc;
  --pen-pink: #f9c3e5;
  --pen-pool: #d3c5fa;
  --pen-course-bg: #f8f6fe;
  --pen-sticker-bg: #f5efff;
  --pen-tag-bg: #efedff;
  --pen-workflow: #e6dffd;
  --pen-rule: #e8e3f1;
  --pen-content-width: 1440px;
  --pen-gutter: 88px;
  --pen-header-height: 68px;
  --pen-hero-height: 735px;
  --pen-notice-height: 75px;
  --pen-section-height: 810px;
  --pen-course-height: 807px;
  --pen-hairline: 1px;
  --pen-sticker-line: 1.5px;
  --pen-radius-pill: 100px;
  --pen-text-eyebrow: 13px;
  --pen-text-nav: 20px;
  --pen-text-body: 21px;
  --pen-text-button: 22px;
  --pen-text-positioning: 27px;
  --pen-text-tag-solid: 30px;
  --pen-text-brand: 32px;
  --pen-text-ai: 38px;
  --pen-text-course-accent: 56px;
  --pen-text-course: 60px;
  --pen-text-hero-prefix: 83.6436px;
  --pen-text-hero-name: 100.7525px;
  --pen-text-workflow: 112px;
  --pen-weight-regular: 400;
  --pen-weight-medium: 500;
  --pen-weight-semibold: 600;
  --pen-weight-bold: 700;
  --pen-weight-heavy: 800;
  --pen-weight-black: 900;
  --pen-line-heading: 1.25;
  --pen-line-body: 1.8;
  --pen-line-default: 1.45;
  --pen-tracking-eyebrow: 2px;
  --pen-space-sm: 8px;
  --pen-space-md: 16px;
  --pen-space-lg: 24px;
  --pen-button-height: 52px;
  --pen-button-padding: 25px;
  --pen-arrow-size: 29px;
  --pen-focus-width: 3px;
  --pen-focus-offset: 5px;
}
```
