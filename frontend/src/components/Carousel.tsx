import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface CarouselProps {
  label: string;
  children: React.ReactNode;
  className?: string;
  loading?: boolean;
  skeletonCount?: number;
}

const Carousel: React.FC<CarouselProps> = ({
  label,
  children,
  className = '',
  loading = false,
  skeletonCount = 3,
}) => {
  const items = React.Children.toArray(children);
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(items.length > 1);

  const updateScrollState = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;

    const { scrollLeft, clientWidth, scrollWidth } = track;
    const atStart = scrollLeft <= 2;
    const atEnd = scrollLeft + clientWidth >= scrollWidth - 2;

    setCanScrollPrev(!atStart);
    setCanScrollNext(!atEnd);

    const childrenEls = Array.from(track.children) as HTMLElement[];
    if (childrenEls.length === 0) return;

    if (atEnd) {
      setActiveIndex(childrenEls.length - 1);
      return;
    }

    let closestIndex = 0;
    let closestDistance = Infinity;
    const baseLeft = track.offsetLeft;

    childrenEls.forEach((child, idx) => {
      const childStart = child.offsetLeft - baseLeft;
      const dist = Math.abs(childStart - scrollLeft);
      if (dist < closestDistance) {
        closestDistance = dist;
        closestIndex = idx;
      }
    });

    setActiveIndex(closestIndex);
  }, []);

  useEffect(() => {
    updateScrollState();
    window.addEventListener('resize', updateScrollState);
    return () => window.removeEventListener('resize', updateScrollState);
  }, [items.length, updateScrollState]);

  const scrollToIndex = useCallback(
    (index: number) => {
      const track = trackRef.current;
      if (!track) return;
      const childrenEls = Array.from(track.children) as HTMLElement[];
      if (childrenEls.length === 0) return;

      const clamped = Math.max(0, Math.min(index, childrenEls.length - 1));
      const target = childrenEls[clamped];
      const left = target.offsetLeft - track.offsetLeft;
      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      track.scrollTo({
        left,
        behavior: reducedMotion ? 'auto' : 'smooth',
      });
    },
    []
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      scrollToIndex(activeIndex + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      scrollToIndex(activeIndex - 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      scrollToIndex(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      scrollToIndex(items.length - 1);
    }
  };

  if (loading) {
    return (
      <div
        role="region"
        aria-label={`Loading ${label}`}
        aria-busy="true"
        className={`min-w-0 max-w-full ${className}`}
      >
        <div className="flex items-center justify-between gap-4 mb-3">
          <div className="h-4 w-12 rounded bg-slate-200 animate-pulse motion-reduce:animate-none" />
          <div className="hidden md:flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200" />
            <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200" />
          </div>
        </div>
        <div className="flex overflow-hidden gap-4 pb-2">
          {Array.from({ length: skeletonCount }).map((_, idx) => (
            <div
              key={idx}
              className="shrink-0 w-[85%] md:w-[320px] rounded-2xl border border-slate-200 bg-white p-5 space-y-4 animate-pulse motion-reduce:animate-none"
            >
              <div className="flex items-center justify-between">
                <div className="h-5 w-20 rounded-full bg-brand-50" />
                <div className="h-4 w-12 rounded bg-slate-200" />
              </div>
              <div className="space-y-2">
                <div className="h-5 w-3/4 rounded bg-slate-200" />
                <div className="h-4 w-full rounded bg-slate-100" />
                <div className="h-4 w-2/3 rounded bg-slate-100" />
              </div>
              <div className="h-2 w-full rounded-full bg-slate-100" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (items.length === 0) return null;

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      className={`min-w-0 max-w-full ${className}`}
    >
      {/* Desktop Controls + Position */}
      <div className="flex items-center justify-between gap-4 mb-3">
        <span className="text-xs font-medium text-slate-500">
          {activeIndex + 1} / {items.length}
        </span>

        <div className="hidden md:flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollToIndex(activeIndex - 1)}
            disabled={!canScrollPrev}
            aria-label="Previous card"
            className="w-8 h-8 rounded-full border border-slate-200 bg-white text-ink flex items-center justify-center hover:border-brand-500 hover:text-brand-700 hover:bg-brand-50 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:border-slate-200 disabled:hover:bg-white disabled:hover:text-ink transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollToIndex(activeIndex + 1)}
            disabled={!canScrollNext}
            aria-label="Next card"
            className="w-8 h-8 rounded-full border border-slate-200 bg-white text-ink flex items-center justify-center hover:border-brand-500 hover:text-brand-700 hover:bg-brand-50 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:border-slate-200 disabled:hover:bg-white disabled:hover:text-ink transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Scroll-Snap Track */}
      <div
        ref={trackRef}
        tabIndex={0}
        onScroll={updateScrollState}
        onKeyDown={handleKeyDown}
        aria-label={`${label} items`}
        className="flex overflow-x-auto snap-x snap-mandatory gap-4 scroll-smooth motion-reduce:scroll-auto no-scrollbar pb-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded-2xl"
      >
        {items.map((child, idx) => (
          <div
            key={idx}
            className="snap-start shrink-0 w-[85%] md:w-[320px] flex"
          >
            <div className="w-full flex flex-col">{child}</div>
          </div>
        ))}
      </div>

      {/* Dot Indicators */}
      {items.length > 1 && (
        <div className="flex items-center justify-center gap-1.5 mt-3">
          {items.map((_, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => scrollToIndex(idx)}
                aria-label={`Go to item ${idx + 1} of ${items.length}`}
                aria-current={isActive ? 'true' : undefined}
                className={`h-2 rounded-full transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
                  isActive ? 'w-6 bg-brand-600' : 'w-2 bg-slate-300 hover:bg-brand-200'
                }`}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Carousel;
