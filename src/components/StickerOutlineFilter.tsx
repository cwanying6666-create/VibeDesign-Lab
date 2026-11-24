/** Circular alpha expansion keeps the outline rounded, without text-stroke miters or a bevel. */
export function StickerOutlineFilter({ id, radius }: { id: string; radius: number }) {
  const offsets = Array.from({ length: 24 }, (_, i) => {
    const angle = i * Math.PI * 2 / 24;
    return { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius };
  });
  return <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute', pointerEvents: 'none' }}><defs><filter id={id} x="-30%" y="-50%" width="160%" height="200%" colorInterpolationFilters="sRGB">
    {offsets.map(({ x, y }, i) => <feOffset key={i} in="SourceAlpha" dx={x} dy={y} result={`edge-${i}`} />)}
    <feMerge result="outline"><feMergeNode in="SourceAlpha" />{offsets.map((_, i) => <feMergeNode key={i} in={`edge-${i}`} />)}</feMerge>
    <feGaussianBlur in="outline" stdDeviation="0.65" result="smooth-outline" />
    <feComponentTransfer in="smooth-outline" result="antialiased-outline"><feFuncA type="linear" slope="1.5" intercept="-0.25" /></feComponentTransfer>
    <feFlood floodColor="#ffffff" /><feComposite in2="antialiased-outline" operator="in" /><feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge>
  </filter></defs></svg>;
}
