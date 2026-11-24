import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { useArticleDialogMotion } from '../hooks/useArticleDialogMotion';
import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { shelfGroups } from '../lib/shelfArticles';
import { PreviewBrowserBar } from './PreviewBrowserBar';
import { useMediaQuery } from '../hooks/useMediaQuery';
import './ArticlePreview.css';
import './CategoryPreview.css';
import '../styles/category-noto.css';

export function CategoryPreview({ initialCategory, onClose }: { initialCategory: number; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const [category, setCategory] = useState(initialCategory);
  const mobile = useMediaQuery('(max-width:767px)');
  const group = shelfGroups[category];
  function selectCategory(index: number) { setCategory(index); if (list.current) list.current.scrollTop = 0; }
  const close = useArticleDialogMotion(dialog, onClose, () => tabs.current[initialCategory]?.focus({ preventScroll: true }));
  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const rows = list.current;
      if (!rows) return;
      const visibleRows = Array.from(rows.children).filter(el => (el as HTMLElement).offsetTop - rows.offsetTop < rows.clientHeight);
      gsap.fromTo(visibleRows, { opacity: 0, y: 7 }, { opacity: 1, y: 0, duration: .23, stagger: .025, ease: 'power2.out', clearProps: 'opacity,transform' });
      const tab = tabs.current[category];
      const avatar = tab?.querySelector('.category-tab-avatar');
      if (tab) gsap.fromTo(tab, { backgroundColor: 'rgba(255,255,255,0)' }, { backgroundColor: '#ffffff', duration: .22 });
      if (avatar) gsap.fromTo(avatar, { autoAlpha: 0, x: 16, y: 7, scale: .92 }, { autoAlpha: 1, x: 0, y: 0, scale: 1, duration: .3, ease: 'power2.out', clearProps: 'opacity,visibility,transform' });
    }, dialog.current ?? undefined);
    return () => media.revert();
  }, { scope: dialog, dependencies: [category], revertOnUpdate: true });
  return createPortal(<dialog ref={dialog} className="article-preview category-preview" aria-label="分类文章目录" onCancel={e => { e.preventDefault(); close(); }} onClick={e => { if (e.target instanceof Element && !e.target.closest('.article-preview-window,.category-preview-tabs')) close(); }}>
    <div className="article-preview-veil" aria-hidden="true" />
    <div className="article-preview-layout category-preview-layout">
      <div className="category-preview-tabs" role="tablist" aria-label="文章分类" aria-orientation={mobile ? 'horizontal' : 'vertical'}>{shelfGroups.map((g, i) => <button ref={el => { tabs.current[i] = el; }} key={g.id} type="button" role="tab" id={`category-tab-${g.id}`} aria-controls="category-preview-panel" aria-selected={i === category} tabIndex={i === category ? 0 : -1} onClick={() => selectCategory(i)} onKeyDown={e => {
        const next = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? (i + 1) % 3 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? (i + 2) % 3 : e.key === 'Home' ? 0 : e.key === 'End' ? 2 : null;
        if (next !== null) { e.preventDefault(); selectCategory(next); tabs.current[next]?.focus(); }
      }}><span>{String(i + 1).padStart(2, '0')}</span><strong>{g.title}</strong><img className="category-tab-avatar" src={`/assets/shelf/category-avatars/${g.id}.webp`} alt="" aria-hidden="true" width="119" height="119" /></button>)}</div>
      <article className="article-preview-window category-preview-window">
        <PreviewBrowserBar onClose={close} />
        <div className="category-preview-copy" role="tabpanel" id="category-preview-panel" aria-labelledby={`category-tab-${group.id}`}>
          <h2 className="sr-only">{group.title}</h2>
          <div ref={list} className="category-preview-rows">{group.articles.map(a => <a key={a.id} href={a.href} target="_blank" rel="noopener noreferrer"><span className="category-article-circle" aria-hidden="true" /><span className="category-article-title">{a.title}</span></a>)}</div>
        </div>
      </article>
    </div>
  </dialog>, document.body);
}
