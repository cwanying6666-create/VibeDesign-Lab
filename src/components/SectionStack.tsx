import { useEffect, useRef, useState, type ReactNode } from 'react';
import ScrollStack, { ScrollStackItem } from './react-bits/ScrollStack';
import './SectionStack.css';
import { useMediaQuery } from '../hooks/useMediaQuery';

/** One page scrollbar; each section keeps its natural reading height. */
export function SectionStack({ introduction, articles, course }: { introduction: ReactNode; articles: ReactNode; course: ReactNode }) {
  const host = useRef<HTMLDivElement>(null);
  const [top, setTop] = useState(86);
  const mobile = useMediaQuery('(max-width: 767px)');
  useEffect(() => {
    const header = document.querySelector('.pen-header-shell');
    if (!header) return;
    const observer = new ResizeObserver(() => {
      const offset = Math.ceil(header.getBoundingClientRect().height);
      setTop(offset);
      host.current?.style.setProperty('--section-stack-top', `${offset}px`);
    });
    observer.observe(header);
    return () => observer.disconnect();
  }, []);
  return <div ref={host} className="pen-section-stack">
    {mobile ? <div className="pen-mobile-sections">{introduction}{articles}<div className="shelf-course-paper" aria-hidden="true" />{course}</div> : <><ScrollStack
      useWindowScroll
      smoothScroll={false}
      snap={false}
      stackPosition={top}
      itemDistance={0}
      itemStackDistance={0}
      itemScale={0}
      baseScale={1}
      dimAmount={0}
      holdDistance={0}
    >
      <ScrollStackItem itemClassName="pen-stack-introduction">{introduction}</ScrollStackItem>
    </ScrollStack><div className="pen-articles-flow">{articles}</div><div className="pen-course-flow"><div className="shelf-course-paper" aria-hidden="true" />{course}</div></>}
  </div>;
}
