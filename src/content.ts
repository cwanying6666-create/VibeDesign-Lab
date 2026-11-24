export const profile = {
  name: '浪味仙女',
  role: '体验设计师',
  positioning: '探索设计师在 AI 时代的成长之路',
};
export const navigation = [
  { label: '我是谁', target: 'about' },
  { label: '我在想', target: 'articles' },
  { label: '我在做', target: 'courses' },
  { label: '找到我', target: 'contact' },
];
export type ContentEntry = { id: string; title: string; summary: string; cover?: string; href?: string };
export const courses: ContentEntry[] = [{ id: 'ai-design-workflow', title: 'AI 设计工作流必修课', summary: '面向想转型AI设计师、设计学生、初入职场设计师及Vibe Coder' }];
export const coursePrintout = {
  title: 'AI 设计工作流必修课',
  sections: [
    { heading: '01 / 这门课讲什么？', lines: ['基础课｜建立 AI 设计工作流认知', '进阶课｜用 AI 做一个完整项目', '拓展课｜完善产品设计并正式上线'], outcome: '最终，获得一个真实可访问的网站链接。' },
    { heading: '02 / 这门课怎么学？', lines: ['飞书知识库', '配套文档、视频与学习资料'] },
  ],
  statistics: ['14 节实战课程', '13 份配套资料', '1 个完整项目'],
};
export const socialLinks: { label: string; href?: string }[] = [
  { label: '微信' },
  { label: '小红书', href: 'https://www.xiaohongshu.com/user/profile/596068fd50c4b466a9456f96' },
  { label: 'X / 推特', href: 'https://x.com/vibedesign_lab?s=11' },
  { label: '抖音', href: 'https://v.douyin.com/HVw3kW6FxCE/' },
];
export const homepage = {
  brand: '浪味设计所',
  introduction: '从小画画，设计科班出身，在大厂积累了丰富的设计经验。\n现在我想看看，在 AI 时代设计师的职业前景。',
  announcement: ['New', 'AI Native的设计师必修课', '上新啦'],
  contactTitle: '让灵感，从一次聊天开始。',
};
export type FolderCollection = {
  id: string; title: string; summary: string;
  theme: 'blue' | 'purple' | 'pink';
  articles?: { title: string; displayTitle?: string; excerpt: string; href: string; topic: string }[];
};
export const folderCollections: FolderCollection[] = [
  { id: 'foundations', title: 'AI入门知识', summary: '从核心概念开始，建立你的 AI 认知。', theme: 'blue',
    articles: [
      { title: '从零开始搞懂MCP', topic: 'MCP', excerpt: '这一篇关于“MCP是什么”的文章，我建议设计师先从学习“MCP如何使用”开始，然后再来看这篇，这样有利于形成对MCP系统性的理解。', href: 'https://pdqu8vr1mv.feishu.cn/wiki/Xm1WwGyfliSWyFkiOm2cQCnInEb' },
      { title: 'Skill 撰写教程', topic: 'SKILL', excerpt: 'skill 是用自然语言撰写，所以对零代码基础的人来说不算难。', href: 'https://pdqu8vr1mv.feishu.cn/wiki/RBUowDNPaic4PIkJCqycnOxanSf' },
      { title: '提示词工程', topic: 'PROMPT', excerpt: '业务背景输入：产品所属行业、当前业务场景、页面存在原因、核心业务目标', href: 'https://pdqu8vr1mv.feishu.cn/wiki/QBGQwc3gOiWkaukBh0Sc18CwnFd' },
    ] },
  { id: 'tools', title: 'AI工具指南', summary: '从安装到上手，把工具用进日常。', theme: 'purple',
    articles: [
      { title: 'Codex+obsidian搭建设计师的知识库', displayTitle: '搭建设计师的知识库', topic: 'CODEX × OBSIDIAN', excerpt: '用 Codex + Obsidian，把收藏的案例、文章与截图，整理成可复用的设计知识。', href: 'https://pdqu8vr1mv.feishu.cn/wiki/J98fwtaFkiVaeAkcacBcf75Enib' },
      { title: '设计师AI第一课｜Codex安装到上手', displayTitle: 'Codex安装到上手', topic: 'CODEX', excerpt: '面向设计师的 Codex 上手教程，从安装注册、界面认识到功能使用，开始用 AI 做设计。', href: 'https://pdqu8vr1mv.feishu.cn/wiki/CLbZwR7owiBbAqkXQ7xcuGBnn1b' },
      { title: 'Figma六大功能更新', topic: 'FIGMA', excerpt: '汇集 Figma 六项新功能的介绍与申请入口：设计智能体、生成工具、Shader、Weave、Code Layer 和 Motion。', href: 'https://pdqu8vr1mv.feishu.cn/wiki/QeqFwMmpbi8mDdkv1eJcDKJ1nWb' },
    ] },
  { id: 'practice', title: 'AI设计实战', summary: '从想法到交付，跑通设计每一步。', theme: 'pink',
    articles: [
      { title: '从图片到可交付页面：我用 Codex 跑了一遍完整设计流程', displayTitle: '从图片到可交付页面', topic: 'CODEX', excerpt: '用 Product Design 串联页面分析、意向图生成、设计规范与 HTML 还原，最后交付 Figma 文件。', href: 'https://pdqu8vr1mv.feishu.cn/wiki/NyirwKevdi9kxekgFPncaO4hnkb' },
      { title: '用pencil做一个完整的游戏UI工作流', displayTitle: 'Pencil游戏UI工作流', topic: 'PENCIL', excerpt: '从项目与角色设定出发，生成游戏界面图，再用 Pencil 制作设计稿、用 Codex 完善前端交互。', href: 'https://pdqu8vr1mv.feishu.cn/wiki/OBlmwzzdRiphzTkCukQcQFkcnhh' },
      { title: 'Codex*image2｜图片直出figma', displayTitle: '从UI图片到Figma', topic: 'IMAGE2 × FIGMA', excerpt: '用 Codex、image2 与 Figma MCP，从界面图、交互原型到素材生成，完成可编辑设计稿的交付。', href: 'https://pdqu8vr1mv.feishu.cn/wiki/Yos1wT4ici70RgkDBInci9Sjnng' },
    ] },
];

export const portraitStickerImages = ['portrait-original', 'portrait-surprised', 'portrait-happy', 'portrait-smirk'];

export const wechatAccount = 'VibeDesign_Lab';
export const contactStickers = [
  { id: 'portrait', image: 'portrait-original', label: '浪味仙女，点击撕下人物贴纸', ratio: '900 / 526' },
  { id: 'wechat', image: 'wechat-original', label: '微信，复制微信号 VibeDesign_Lab', ratio: '900 / 546' },
  { id: 'xiaohongshu', image: 'xiaohongshu-original', label: '小红书主页', ratio: '914 / 554', href: socialLinks[1].href },
  { id: 'x', image: 'x-original', label: 'X / 推特主页', ratio: '900 / 546', href: socialLinks[2].href },
  { id: 'douyin', image: 'douyin-original', label: '抖音主页', ratio: '900 / 546', href: socialLinks[3].href },
];
