import { useArticleDialogMotion } from '../hooks/useArticleDialogMotion';
import { useRef } from 'react';
import { createPortal } from 'react-dom';
import type { ShelfArticle } from '../lib/shelfArticles';
import './ArticlePreview.css';
import { StickerOutlineFilter } from './StickerOutlineFilter';
import { PreviewBrowserBar } from './PreviewBrowserBar';

const categories: Record<string, { number: string; label: string; image: string; summary: string }> = {
  foundations: { number: '01', label: 'FOUNDATIONS', image: 'milk-carton', summary: '从核心概念到配置方法，建立设计师的 AI 基础认知。' },
  tools: { number: '02', label: 'TOOLKIT', image: 'cookies-pack', summary: '探索工具的配置与使用方法，把 AI 用进日常设计工作。' },
  practice: { number: '03', label: 'DESIGN PRACTICE', image: 'beauty-whisk-cake', summary: '从想法到交付，探索 AI 参与设计的实际工作流程。' },
};
export function ArticlePreview({ article, onClose }: { article: ShelfArticle; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const category = categories[article.category];
  const figmaSetup = article.href.endsWith('/DGpRw6agYiHlwQktMAJcAINFnvc');
  const title = figmaSetup ? 'Figma MCP 配置教程' : article.title;
  const excerpt = figmaSetup
    ? '这是一篇“手把手教你安装并使用 FigmaMCP”的文章，对于代码零基础的设计师来说，配置的过程不算简单，建议不要只照着步骤来执行，理解每一步的意义更能灵活处理遇到的问题。'
    : ('excerpt' in article && typeof article.excerpt === 'string' && article.excerpt) || category.summary;
  const close = useArticleDialogMotion(dialog, onClose);
  return createPortal(<dialog ref={dialog} className="article-preview" aria-labelledby="article-preview-title" onCancel={event => { event.preventDefault(); close(); }} onClick={event => { if (event.target instanceof Element && !event.target.closest('.article-preview-window')) close(); }}>
    <StickerOutlineFilter id="preview-rounded-sticker" radius={6} />
    <svg width="0" height="0" className="preview-filter" aria-hidden="true"><defs><filter id="preview-product-outline" x="-25%" y="-25%" width="150%" height="150%"><feMorphology in="SourceAlpha" operator="dilate" radius="7" result="expanded" /><feFlood floodColor="white" /><feComposite in2="expanded" operator="in" /><feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs></svg>
    <div className="article-preview-veil" aria-hidden="true" />
    <div className="article-preview-layout">
      <div className="article-preview-product" aria-hidden="true"><span className="article-preview-sticker">{title}</span><img src={`/assets/shelf/${category.image}.webp`} alt="" /></div>
      <article className="article-preview-window">
        <PreviewBrowserBar onClose={close} />
        <div className="article-preview-copy"><p className="article-preview-category">{category.number} / {category.label}</p><h2 id="article-preview-title">{title}</h2>{figmaSetup && <time dateTime="2026-05-20">2026-05-20</time>}<p className="article-preview-excerpt">{excerpt}</p><a href={article.href} target="_blank" rel="noopener noreferrer" className="article-preview-read">Read more <span aria-hidden="true">⟶</span></a></div>
      </article>
    </div>
  </dialog>, document.body);
}
