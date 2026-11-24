import { useMediaQuery } from '../hooks/useMediaQuery';
import { lazy, Suspense, useEffect, useState } from 'react';
const SplashCursor = lazy(() => import('./react-bits/SplashCursor'));

const COLORS = ['#2145ff', '#9b36ff', '#ff42cc', '#ff9855', '#e2ff45', '#66f5c0'];

export function PointerFluid() {
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)');
  const mouse = useMediaQuery('(hover: hover) and (pointer: fine)');
  const [active, setActive] = useState(false);
  useEffect(() => {
    if (reduced || !mouse) return;
    const start = () => setActive(true);
    window.addEventListener('pointermove', start, { once: true, passive: true });
    return () => window.removeEventListener('pointermove', start);
  }, [reduced, mouse]);
  if (reduced || !mouse || !active) return null;

  return (
    <Suspense fallback={null}><SplashCursor
      colors={COLORS}
      rainbow={false}
      colorSpeed={0.6}
      intensity={1.3}
      size={0.65}
      force={1}
      swirl={3}
      trail={1.8}
      momentum={1.2}
      shading={0.5}
      glow={0}
      quality="low"
      clickSplash
      intro={false}
      contained
      theme="light"
      zIndex={-1}
      className="pointer-fluid"
    /></Suspense>
  );
}
