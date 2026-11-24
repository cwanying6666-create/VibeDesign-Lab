import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import './ContactStickers.css';
import { contactStickers, portraitStickerImages } from '../content';

import { useCopyWechat } from './WechatFeedback';

const StickerPeel = lazy(() => import('./react-bits/StickerPeel'));


function ContactSticker({ sticker, enabled, reducedMotion }: {
  sticker: typeof contactStickers[number]; enabled: boolean; reducedMotion: boolean;
}) {
  const copyWechat = useCopyWechat();
  const host = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [ready, setReady] = useState(false);
  const [peeled, setPeeled] = useState(false);
  const [portraitIndex, setPortraitIndex] = useState(0);
  const isPortrait = sticker.id === 'portrait';
  const imageName = isPortrait ? portraitStickerImages[portraitIndex] : sticker.image;
  useEffect(() => {
    if (!enabled || !isPortrait) return;
    portraitStickerImages.forEach(name => { const image = new Image(); image.src = `/assets/contact-stickers/${name}.webp`; });
  }, [enabled, isPortrait]);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => {
    const node = host.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(node);
    return () => { observer.disconnect(); timers.current.forEach(clearTimeout); };
  }, []);
  function activate(event: MouseEvent<HTMLAnchorElement | HTMLButtonElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (sticker.id === 'wechat') void copyWechat();
    if (peeled) return;
    timers.current.forEach(clearTimeout);
    timers.current = [];
    if (isPortrait && reducedMotion) {
      setPortraitIndex(index => (index + 1) % portraitStickerImages.length);
      return;
    }
    // Reserve the tab during the user gesture; navigate once the peel finishes.
    const destination = sticker.href ? window.open('about:blank', '_blank') : null;
    if (destination) destination.opener = null;
    setPeeled(true);
    timers.current.push(setTimeout(() => {
      if (sticker.href) {
        if (destination) destination.location.href = sticker.href;
        else window.location.assign(sticker.href);
      }
    }, reducedMotion ? 0 : 620));
    if (isPortrait) {
      // Change the texture while the old sticker is fully off the page.
      timers.current.push(setTimeout(() => setPortraitIndex(index => (index + 1) % portraitStickerImages.length), 800));
    }
    timers.current.push(setTimeout(() => setPeeled(false), 1800));
  }
  const artwork = <div ref={host} className={`contact-sticker-art${peeled ? ' is-peeled' : ''}`}>
    <img loading="lazy" decoding="async" className={`contact-sticker-poster${ready && !reducedMotion ? ' is-ready' : ''}`} src={`/assets/contact-stickers/${imageName}.webp`} alt="" draggable={false} />
    {enabled && width > 0 && !reducedMotion && <Suspense fallback={null}><StickerPeel
      imageSrc={`/assets/contact-stickers/${imageName}.webp`} width={width} peeled={peeled}
      onReady={() => setReady(true)} intro={false} draggable={false} followPointer
      peelBackHoverPct={18} peelBackActivePct={35} curlRadius={18} shadowIntensity={0.35}
      finish="matte" backColor="#EFEDFF" dpr={Math.min(window.devicePixelRatio || 1, 2)}
    /></Suspense>}
  </div>;
  const className = `contact-sticker contact-sticker-${sticker.id}`;
  return sticker.href ? <a className={className} style={{ aspectRatio: sticker.ratio }} href={sticker.href} target="_blank" rel="noopener noreferrer" aria-label={`${sticker.label}，点击撕下贴纸并在新标签页打开`} onClick={activate}>{artwork}</a>
    : <button className={className} style={{ aspectRatio: sticker.ratio }} type="button" aria-label={isPortrait ? `浪味仙女，撕下换下一张，当前第 ${portraitIndex + 1} 张，共 4 张` : sticker.label} onClick={activate}>{artwork}</button>;
}

export function ContactStickers() {
  const section = useRef<HTMLElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(media.matches);
    update(); media.addEventListener('change', update);
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setEnabled(true); observer.disconnect(); }
    }, { rootMargin: '250px' });
    if (section.current) observer.observe(section.current);
    return () => { observer.disconnect(); media.removeEventListener('change', update); };
  }, []);
  return <footer ref={section} id="contact" className="contact-stickers" aria-labelledby="contact-title">
    <div className="contact-paper-tear" aria-hidden="true" />
    <div className="contact-sticker-stage">
      <h2 id="contact-title">CONTACT ME</h2>
      <div className="contact-sticker-glow" aria-hidden="true"><i /><i /></div>
      {contactStickers.map(sticker => <ContactSticker key={sticker.id} sticker={sticker} enabled={enabled} reducedMotion={reducedMotion} />)}
    </div>
  </footer>;
}
