import type { RefObject } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin, useGSAP);

/** Gentle full-screen arrival and a short buffer, without capturing wheel input. */
export function useArticlePin(host: RefObject<HTMLElement | null>, enabled: boolean) {
  useGSAP(() => {
    const section = host.current;
    if (!section || !enabled) return;
    const media = gsap.matchMedia();
    media.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
      const stage = section.querySelector<HTMLElement>('.pen-articles-stage');
      let alignment: gsap.core.Tween | undefined;
      let arrived = false;
      const interrupt = () => { alignment?.kill(); alignment = undefined; };
      if (stage) gsap.fromTo(stage, { scale: .965, transformOrigin: '50% 50%' }, {
        scale: 1, ease: 'none',
        scrollTrigger: { trigger: section, start: 'top 80%', end: 'top 18%', scrub: .25 },
      });
      const arrival = ScrollTrigger.create({
        trigger: section,
        start: 'top 18%', end: 'top top',
        onEnter: self => {
          // Only assist a gentle first approach; fast scrolling can pass straight through.
          if (arrived || !self.isActive || Math.abs(self.getVelocity()) > 2400 || document.querySelector('dialog[open]')) return;
          arrived = true;
          alignment = gsap.to(window, {
            scrollTo: { y: self.end, autoKill: true },
            duration: .38, ease: 'power2.out', overwrite: 'auto',
          });
        },
      });
      ScrollTrigger.create({
        id: 'article-room-hold', trigger: section,
        start: 'top top',
        end: () => `+=${Math.round(Math.min(120, innerHeight * .12))}`,
        pin: true, pinSpacing: true, anticipatePin: 1, invalidateOnRefresh: true,
      });
      window.addEventListener('wheel', interrupt, { passive: true });
      window.addEventListener('touchstart', interrupt, { passive: true });
      window.addEventListener('pointerdown', interrupt, { passive: true });
      window.addEventListener('keydown', interrupt);
      let frame = 0;
      let size = '';
      const observer = new ResizeObserver(([entry]) => {
        const next = `${entry.contentRect.width}:${entry.contentRect.height}`;
        if (next === size) return;
        size = next;
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => ScrollTrigger.refresh());
      });
      if (stage) observer.observe(stage);
      return () => {
        interrupt(); arrival.kill(); observer.disconnect(); cancelAnimationFrame(frame);
        window.removeEventListener('wheel', interrupt);
        window.removeEventListener('touchstart', interrupt);
        window.removeEventListener('pointerdown', interrupt);
        window.removeEventListener('keydown', interrupt);
      };
    }, section);
    return () => media.revert();
  }, { scope: host, dependencies: [enabled], revertOnUpdate: true });
}
