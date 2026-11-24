import type { Plugin } from 'vite';
import { profile, homepage, navigation, folderCollections, courses, coursePrintout, socialLinks } from './src/content';
import { feishuArchive } from './src/feishuArchive';

const origin = 'https://www.vibedesignlab.xyz';
const escapeHtml = (text: string) => text.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!);
const link = (title: string, href: string) => `<a href="${escapeHtml(href)}">${escapeHtml(title)}</a>`;
const collections = folderCollections.map(collection => ({
  ...collection,
  entries: [...(collection.articles ?? []), ...(feishuArchive[collection.id] ?? [])],
}));
const contacts = socialLinks.filter((social): social is typeof social & { href: string } => Boolean(social.href));

// Shared by the no-JS fallback and the standalone static reading page.
// Never paint this simplified layout while the interactive app is loading.
const staticContent = `<main id="static-content">
  <header><p>${escapeHtml(homepage.brand)}</p><nav>${navigation.map(item => link(item.label, `#${item.target}`)).join(' · ')}</nav></header>
  <section id="about"><h1>${escapeHtml(profile.name)} · ${escapeHtml(profile.role)}</h1><p>${escapeHtml(profile.positioning)}</p><p>${escapeHtml(homepage.introduction)}</p></section>
  <section id="articles"><h2>边探索，边记录</h2>${collections.map(collection => `<section><h3>${escapeHtml(collection.title)}</h3><p>${escapeHtml(collection.summary)}</p><ul>${collection.entries.map(article => `<li>${link(article.title, article.href)}${'excerpt' in article && typeof article.excerpt === 'string' ? `<p>${escapeHtml(article.excerpt)}</p>` : ''}</li>`).join('')}</ul></section>`).join('')}</section>
  <section id="courses"><h2>${escapeHtml(courses[0].title)}</h2><p>${escapeHtml(courses[0].summary)}</p><div id="course-printout">${coursePrintout.sections.map(section => `<section><h3>${escapeHtml(section.heading)}</h3>${section.lines.map(line => `<p>${escapeHtml(line)}</p>`).join('')}${section.outcome ? `<p>${escapeHtml(section.outcome)}</p>` : ''}</section>`).join('')}<p>${coursePrintout.statistics.map(escapeHtml).join(' · ')}</p></div></section>
  <section id="contact"><h2>${escapeHtml(homepage.contactTitle)}</h2><ul>${contacts.map(social => `<li>${link(social.label, social.href)}</li>`).join('')}</ul></section>
  <footer>${link('纯文本内容', '/llms-full.txt')}</footer>
</main>`;

const markdown = `# ${homepage.brand} · ${profile.name}

> ${profile.role}。${profile.positioning}。

官方网站：${origin}/

## 关于我

${homepage.introduction}

## 文章与教程

${collections.map(collection => `### ${collection.title}

${collection.summary}

${collection.entries.map(article => `- [${article.title}](${article.href})${'excerpt' in article && typeof article.excerpt === 'string' ? `：${article.excerpt}` : ''}`).join('\n')}`).join('\n\n')}

## ${courses[0].title}

${courses[0].summary}

${coursePrintout.sections.map(section => `### ${section.heading}

${section.lines.map(line => `- ${line}`).join('\n')}${section.outcome ? `\n\n${section.outcome}` : ''}`).join('\n\n')}

${coursePrintout.statistics.join(' · ')}

## 联系与社交平台

${contacts.map(social => `- [${social.label}](${social.href})`).join('\n')}

文章原文位于飞书，是否可读取取决于原文的公开权限。本文件提供本站已公开的文章标题、摘要与链接，不包含登录后内容。
`;

export function crawlContent(): Plugin {
  return {
    name: 'crawl-content',
    transformIndexHtml(html, { path }) {
      if (path.startsWith('/design-picks/')) return html;
      return html.replace('<div id="root"></div>', `<div id="root"><noscript>${staticContent}</noscript></div>`);
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'readable.html', source: `<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escapeHtml(homepage.brand)} · 静态阅读版</title><link rel="canonical" href="${origin}/"><link rel="icon" href="/favicon.png?v=2"><style>body{max-width:960px;margin:auto;padding:32px 24px;font:16px/1.8 sans-serif;overflow-wrap:anywhere}section{margin:32px 0}a{color:#173ef5}</style></head><body>${staticContent}</body></html>` });
      this.emitFile({ type: 'asset', fileName: 'llms-full.txt', source: markdown });
      this.emitFile({ type: 'asset', fileName: 'llms.txt', source: `# ${homepage.brand} · ${profile.name}\n\n> ${profile.role}，分享 AI 设计工作流、工具教程与设计实践。\n\n## 网站内容\n\n- [官网](${origin}/)：个人介绍、文章目录、课程与社交平台。\n- [静态阅读版](${origin}/readable.html)：无需 JavaScript 即可读取的网页正文。\n- [完整文本](${origin}/llms-full.txt)：无需 JavaScript 即可读取的公开内容与文章链接。\n\n外部飞书文章受各自公开权限限制。\n` });
    },
  };
}
