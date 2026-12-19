import { useArticlePin } from '../hooks/useArticlePin';
import { gsap } from 'gsap';
import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { courses, homepage, navigation } from '../content';
import type { ShelfArticle } from '../lib/shelfArticles';
import { ContactStickers } from './ContactStickers';
import { PointerFluid } from './PointerFluid';
import { AnnouncementStrip } from './AnnouncementStrip';
import { HeroSocialLinks } from './HeroSocialLinks';
import { CourseTypewriter } from './CourseTypewriter';
import { useCopyWechat } from './WechatFeedback';
import { ExperienceJourney } from './ExperienceJourney';
import { SectionStack } from './SectionStack';
import './ImmersiveHeader.css';
import { ArticleOrbitList } from './ArticleOrbitList';
import { ArticlePreview } from './ArticlePreview';
import { CategoryPreview } from './CategoryPreview';
import { usePageMotion } from '../hooks/usePageMotion';

const ArticleShelf3D = lazy(() => import('./ArticleShelf3D'));

const asset = (name: string) => `/assets/pen/${name}.webp`;
function Arrow({ className = '' }: { className?: string }) {
  return <img className={`pen-arrow ${className}`} src={asset('A3DCXM')} alt="" aria-hidden="true" />;
}
function Eyebrow({ children, className = '', reveal = false }: { children: ReactNode; className?: string; reveal?: boolean }) {
  return <p data-reveal-item={reveal ? '' : undefined} className={`pen-eyebrow ${className}`}>{children}</p>;
}
function SiteHeader() {
  const [activeSection, setActiveSection] = useState('');
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const header = document.querySelector('.pen-header-shell');
      const line = (header?.getBoundingClientRect().bottom ?? 0) + 32;
      const journey = document.getElementById('about-me')?.getBoundingClientRect();
      const inJourney = Boolean(journey && journey.top <= (header?.getBoundingClientRect().bottom ?? 0) && journey.bottom > (header?.getBoundingClientRect().bottom ?? 0));
      header?.toggleAttribute('data-immersive', inJourney);
      let active = '';
      for (const { target } of navigation) {
        const section = document.getElementById(target);
        if (section && section.getBoundingClientRect().top <= line) active = target;
      }
      setActiveSection(active);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('hashchange', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('hashchange', schedule);
    };
  }, []);
  return <header className="pen-header">
    <a className="pen-brand" href="#about" aria-label={`${homepage.brand}，返回首页`}><img src={asset('brand')} alt="" /><span>{homepage.brand}</span></a>
    <nav aria-label="主导航">{navigation.map(item => <a key={item.target} href={`#${item.target}`} aria-current={activeSection === item.target ? 'location' : undefined}>{item.label}</a>)}</nav>
    <a className="pen-knowledge-link" href={import.meta.env.MODE === 'combined' ? '/design-picks/' : 'https://langwei-design-picks.cwanying6666.chatgpt.site/'}>
      去知识库
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path d="M5 15.2188L15 5.21875M15 15.2188V5.21875H5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </a>
  </header>;
}
function HeroSection() {
  return <section id="about" className="pen-hero" aria-labelledby="hero-title"><div className="pen-hero-surface"><PointerFluid /><div className="pen-stage pen-hero-stage">
    <p className="pen-positioning">探索设计师在 <span>AI 时代</span> 的成长之路</p>
    <h1 id="hero-title" className="pen-hero-title"><span className="pen-title-prefix">我是</span><span className="pen-title-name">浪味仙女</span></h1>
    <div className="pen-ai-sticker" aria-hidden="true"><span>AI</span>{[0, 1, 2, 3].map(i => <i key={i} />)}</div>
    <span className="pen-vibe-sticker">Vibe Designer</span>
    <img className="pen-hero-person" src={asset('hero-girl-neutral')} alt="戴白色花朵针织帽、穿白衬衫和黑粉领带的浪味仙女，眨眼微笑" fetchPriority="high" />
  </div><HeroSocialLinks /></div><AnnouncementStrip /></section>;
}
function GrowthSection() {
  return <ExperienceJourney />;
}

function ArticlesSection() {
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<ShelfArticle | null>(null);
  const closeArticle = () => { setSelectedArticle(null); setSelectedCategory(null); window.dispatchEvent(new Event('article-dialog-close')); };
  const [listView, setListView] = useState(false);
  const [sceneRequested, setSceneRequested] = useState(false);
  const articleHost = useRef<HTMLElement>(null);
  useArticlePin(articleHost, sceneRequested && !listView);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setSceneRequested(true); observer.disconnect(); }
    }, { rootMargin: '600px' });
    if (articleHost.current) observer.observe(articleHost.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (listView) return;
    const header = document.querySelector<HTMLElement>('.pen-header-shell');
    if (!header) return;
    const previousInert = header.inert;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let hidden: boolean | undefined;
    let timeline: gsap.core.Timeline;
    const context = gsap.context(() => {
      timeline = gsap.timeline({ paused: true }).to(header, {
        autoAlpha: 0, y: -18, duration: .22, ease: 'power2.out',
      });
    }, header);
    const update = () => {
      frame = 0;
      const bounds = articleHost.current?.getBoundingClientRect();
      // Include the journey header's 210px gradient spill, before it reaches the title.
      const entrance = Math.max(innerHeight * .2, header.offsetHeight + 144);
      const exit = header.offsetHeight + 24;
      const active = !!bounds && bounds.top <= entrance + (hidden ? 16 : 0) && bounds.bottom > exit - (hidden ? 16 : 0);
      if (active === hidden) return;
      const initial = hidden === undefined;
      hidden = active;
      document.body.toggleAttribute('data-shelf-immersive', active);
      header.inert = active || previousInert;
      if (initial || reduced.matches) timeline.progress(active ? 1 : 0).pause();
      else if (active) timeline.timeScale(1).play();
      else timeline.timeScale(1.1).reverse();
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    const preference = () => { timeline.progress(hidden ? 1 : 0).pause(); };
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    reduced.addEventListener('change', preference);
    const observer = new ResizeObserver(schedule);
    if (articleHost.current) observer.observe(articleHost.current);
    observer.observe(header);
    update();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      reduced.removeEventListener('change', preference);
      context.revert();
      document.body.removeAttribute('data-shelf-immersive');
      header.inert = previousInert;
    };
  }, [listView]);
  return <section ref={articleHost} id="articles" className="pen-articles" data-reveal-group aria-labelledby="articles-title"><div className="pen-stage pen-articles-stage">
    <h2 id="articles-title" className="sr-only">探索记录 · 三维知识展示架</h2>
    <div id="article-view-content" className="article-view-content" data-view={listView ? 'list' : 'shelf'}>
      {!listView && sceneRequested && <Suspense fallback={<p className="shelf-loading" role="status">正在加载三维展示架…</p>}><ArticleShelf3D onCategorySelect={setSelectedCategory} onToggleList={() => setListView(true)} onArticleSelect={article => { setSelectedArticle(article); window.dispatchEvent(new CustomEvent('article-select', { detail: article })); }} /></Suspense>}
      {listView && <><button className="shelf-return" type="button" onClick={() => setListView(false)}>返回三维展架 ↔</button><ArticleOrbitList /></>}
    </div>
    {selectedArticle && <ArticlePreview article={selectedArticle} onClose={closeArticle} />}
    {selectedCategory !== null && <CategoryPreview initialCategory={selectedCategory} onClose={closeArticle} />}
  </div></section>;
}
function CourseJoinButton() {
  const copyWechat = useCopyWechat();
  return <button type="button" className="pen-button" onClick={() => void copyWechat()}>
    ¥149 加入课程
  </button>;
}
function CourseSection() {
  const sectionRef = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const section = sectionRef.current;
    const stage = section?.querySelector<HTMLElement>('.pen-course-stage');
    if (!section || !stage) return;
    const align = () => {
      const styles = getComputedStyle(section);
      const pageWidth = Math.min(section.clientWidth, parseFloat(styles.getPropertyValue('--pen-content-width')));
      const gutter = parseFloat(styles.getPropertyValue('--pen-gutter'));
      const inset = (section.clientWidth - pageWidth) / 2 + gutter - stage.offsetLeft;
      stage.style.setProperty('--course-copy-left', `${inset}px`);
    };
    const observer = new ResizeObserver(align);
    observer.observe(section);
    observer.observe(stage);
    align();
    return () => observer.disconnect();
  }, []);
  const course = courses[0];
  return <section ref={sectionRef} id="courses" className="pen-course" data-reveal-group aria-labelledby="course-title"><div className="pen-stage pen-course-stage">
    <Eyebrow reveal className="pen-course-eyebrow">03 / THE PLAYBOOK</Eyebrow>
    <span className="pen-workflow" aria-hidden="true">WORKFLOW</span>
    <div className="pen-course-copy"><h2 data-reveal-item id="course-title">AI 设计工作流<span className="pen-highlight">必修课</span></h2><p data-reveal-item>{course.summary}</p><div className="pen-course-actions"><CourseJoinButton /><a className="pen-button pen-button-secondary" href="https://card.vibedesignlab.xyz">制作电子贺卡</a></div></div>
    <CourseTypewriter />
  </div></section>;
}
export function PortfolioPage() {
  const motionRef = usePageMotion();
  return <div ref={motionRef} className="portfolio-page"><a className="pen-skip-link" href="#articles">跳到探索记录</a><div className="pen-header-shell"><SiteHeader /></div><main><HeroSection /><SectionStack introduction={<GrowthSection />} articles={<ArticlesSection />} course={<CourseSection />} /></main><ContactStickers /></div>;
}
