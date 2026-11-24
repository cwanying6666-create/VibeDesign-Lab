import { useRef, type RefObject } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP);

/** Keep the native modal and focus trap alive until the exit timeline finishes. */
export function useArticleDialogMotion(dialog: RefObject<HTMLDialogElement | null>, onClose: () => void, initialFocus?: () => void) {
  const complete = useRef(onClose);
  complete.current = onClose;
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const closing = useRef(false);
  const reduce = useRef(false);
  const focus = useRef(initialFocus);
  const { contextSafe } = useGSAP(() => {
    const node = dialog.current;
    if (!node) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const overflow = document.body.style.overflow;
    const scrollPosition = { left: window.scrollX, top: window.scrollY };
    document.body.style.overflow = 'hidden';
    node.showModal();
    focus.current?.();
    // Native dialog autofocus must not move the page behind the overlay.
    if (window.scrollX !== scrollPosition.left || window.scrollY !== scrollPosition.top) {
      window.scrollTo({ ...scrollPosition, behavior: 'instant' });
    }
    const media = gsap.matchMedia();
    media.add({ reduce: '(prefers-reduced-motion: reduce)', normal: '(prefers-reduced-motion: no-preference)' }, context => {
      reduce.current = !!context.conditions?.reduce;
      closing.current = false;
      const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });
      timeline.current = tl;
      tl.fromTo(node.querySelector('.article-preview-veil'), { opacity: 0 }, { opacity: 1, duration: reduce.current ? 0 : .28 }, 0)
        .fromTo(node.querySelector('.article-preview-window'), { opacity: 0, y: reduce.current ? 0 : 16 }, { opacity: 1, y: 0, duration: reduce.current ? 0 : .32 }, 0);
      const companion = node.querySelector('.article-preview-product,.category-preview-tabs');
      if (companion) tl.fromTo(companion, { opacity: 0 }, { opacity: 1, duration: reduce.current ? 0 : .24 }, reduce.current ? 0 : .06);
      return () => { timeline.current = null; };
    }, node);
    return () => {
      media.revert();
      node.close();
      document.body.style.overflow = overflow;
      previous?.focus({ preventScroll: true });
    };
  }, { scope: dialog });
  return contextSafe(() => {
    if (closing.current) return;
    closing.current = true;
    const tl = timeline.current;
    if (reduce.current || !tl || tl.time() === 0) { complete.current(); return; }
    tl.eventCallback('onReverseComplete', () => complete.current());
    tl.timeScale(1.3).reverse();
  });
}
