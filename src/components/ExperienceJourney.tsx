import { useEffect, useRef } from 'react';
import layers from './journeyLayers.json';
import './ExperienceJourney.css';

/** Five planes from the user's IP.pen, ordered nearest to farthest. */
export function ExperienceJourney() {
  const sectionRef = useRef<HTMLElement>(null);
  const planeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rigRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    const draw = () => {
      frame = 0;
      if (motion.matches) {
        planeRefs.current.forEach(plane => plane?.setAttribute('aria-hidden', 'false'));
        return;
      }
      const top = 0;
      section.style.setProperty('--journey-top', `${top}px`);
      const rect = section.getBoundingClientRect();
      const travel = section.offsetHeight - (innerHeight - top);
      const progress = Math.max(0, Math.min(4, (top - rect.top) / Math.max(1, travel) * 4));
      planeRefs.current.forEach((plane, index) => {
        if (!plane) return;
        const distance = index - progress;
        const z = -distance * 380;
        // Offset successive planes sideways so they can share a continuous
        // camera move without stacking portraits and headings in the center.
        const fade = Math.min(1, Math.max(0, (0.92 - Math.abs(distance)) / 0.55));
        // Let adjacent scenes sit closer, but retire the enlarged foreground
        // plane earlier so it cannot dominate the incoming scene.
        const exit = Math.min(1, Math.max(0, (-distance - 0.12) / 0.42));
        const alpha = fade * fade * (3 - 2 * fade) * (1 - exit * exit * (3 - 2 * exit));
        const sideways = Math.min(section.clientWidth, 1440) * 0.32;
        plane.style.transform = `translate3d(${distance * sideways}px, ${distance * -65}px, ${z}px) rotateY(${-distance * 7}deg)`;
        plane.style.opacity = String(alpha);
        plane.style.visibility = alpha > 0 ? 'visible' : 'hidden';
        plane.setAttribute('aria-hidden', alpha > 0 ? 'false' : 'true');
      });
      progressRef.current?.style.setProperty('--journey-progress', `${progress / 4 * 100}%`);
      section.querySelectorAll('[data-journey-step]').forEach((step, index) => {
        step.setAttribute('aria-current', Math.round(progress) === index ? 'step' : 'false');
      });
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(draw); };
    const resize = new ResizeObserver(schedule);
    resize.observe(section);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    motion.addEventListener('change', schedule);
    draw();
    return () => { cancelAnimationFrame(frame); resize.disconnect(); window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule); motion.removeEventListener('change', schedule); };
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const rig = rigRef.current;
    if (!section || !rig) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let targetX = 0, targetY = 0, x = 0, y = 0;
    let frame = 0, previous = 0;
    const animate = (now: number) => {
      const dt = Math.min(previous ? now - previous : 16, 50);
      previous = now;
      const ease = 1 - Math.exp(-dt / 140);
      x += (targetX - x) * ease;
      y += (targetY - y) * ease;
      rig.style.transform = `rotateX(${-y * 5}deg) rotateY(${x * 7}deg) translate3d(${x * -12}px, ${y * -8}px, 0)`;
      if (Math.abs(targetX - x) + Math.abs(targetY - y) > .001) frame = requestAnimationFrame(animate);
      else { frame = 0; previous = 0; }
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(animate); };
    const move = (event: PointerEvent) => {
      if (motion.matches || event.pointerType !== 'mouse') return;
      const rect = section.querySelector('.journey-sticky')!.getBoundingClientRect();
      targetX = Math.max(-1, Math.min(1, (event.clientX - rect.left) / rect.width * 2 - 1));
      targetY = Math.max(-1, Math.min(1, (event.clientY - rect.top) / rect.height * 2 - 1));
      schedule();
    };
    const reset = () => { targetX = 0; targetY = 0; schedule(); };
    section.addEventListener('pointermove', move);
    section.addEventListener('pointerleave', reset);
    motion.addEventListener('change', reset);
    return () => { cancelAnimationFrame(frame); section.removeEventListener('pointermove', move); section.removeEventListener('pointerleave', reset); motion.removeEventListener('change', reset); };
  }, []);

  return <section id="about-me" className="experience-journey" ref={sectionRef} aria-label="从画画到设计，再到 AI：我的经历">
    <div className="journey-sticky">
      <img loading="lazy" decoding="async" className="journey-background" src={layers[0].background} alt="" aria-hidden="true" draggable={false} />
      <div className="journey-caption"><span>01 / ABOUT ME</span><span>从画画到设计，再到 AI</span></div>
      <div className="journey-camera"><div className="journey-rig" ref={rigRef}>
        {layers.map((layer, index) => <div className={`journey-plane ${index === 4 ? 'journey-finale' : ''}`} key={index} ref={node => { planeRefs.current[index] = node; }}>
          <div className="journey-layout">
            {index < 4 ? <>
              <div className="journey-copy" style={{left:`${layer.title.x / 1440 * 100}%`,top:`${layer.title.y / 809 * 100}%`,width:`${layer.title.width / 1440 * 100}%`,height:`${layer.title.height / 809 * 100}%`}}><h2>{layer.texts[0]} <span>{layer.texts[1]}</span>{index === 1 ? ' 专业' : ''}</h2></div>
              {layer.description && <p className="journey-description" style={{left:`${layer.description.x / 1440 * 100}%`,top:`${layer.description.y / 809 * 100}%`,width:`${layer.description.width / 1440 * 100}%`}}>{layer.texts[layer.texts.length - 1]}</p>}
            </> : <h2 className="journey-final-title" style={{left:`${layer.title.x / 1440 * 100}%`,top:`${layer.title.y / 809 * 100}%`,width:`${layer.title.width / 1440 * 100}%`,height:`${layer.title.height / 809 * 100}%`}}><span>{layer.texts[0]}</span><strong>{layer.texts[1]}</strong></h2>}
            {layer.images.map((img, j) => {
              const isPortrait = img.height > 400;
              const scale = isPortrait ? 1 : 0.85;
              return <img key={img.src + j} src={img.src} className="journey-art" alt={isPortrait ? layer.texts.slice(0,2).join('') : ''} loading="lazy" decoding="async" draggable={false} style={{left:`${(img.x + img.width * (1 - scale) / 2) / 1440 * 100}%`,top:`${(img.y + img.height * (1 - scale) / 2) / 809 * 100}%`,width:`${img.width * scale / 1440 * 100}%`,height:`${img.height * scale / 809 * 100}%`,transform:`rotate(${img.angle}deg)`}} />;
            })}
          </div>
        </div>)}
      </div></div>
      <div className="journey-navigation" ref={progressRef}>
        <span className="journey-scroll-hint">向下滚动，走进我的经历 ↓</span>
        <div className="journey-steps" aria-label="经历阶段">{['画画','设计专业','设计师','AI × 设计','VibeDesign'].map((label,index)=><span key={label} data-journey-step>{String(index+1).padStart(2,'0')}<b>{label}</b></span>)}</div>
        <div className="journey-track" aria-hidden="true"><i /></div>
      </div>
    </div>
  </section>;
}
