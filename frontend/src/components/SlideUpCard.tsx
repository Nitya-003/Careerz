import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';

interface SlideUpCardProps {
  isOpen: boolean;
  onClose: () => void;
  titleId: string;
  header: React.ReactNode;
  children: React.ReactNode;
}

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

const EXIT_DURATION_MS = 250;

const SlideUpCard: React.FC<SlideUpCardProps> = ({
  isOpen,
  onClose,
  titleId,
  header,
  children,
}) => {
  const [shouldRender, setShouldRender] = useState(isOpen);
  const [isClosing, setIsClosing] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);

  const dialogRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const prefersReducedMotion = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Handle open/close transitions and focus restoration.
  useEffect(() => {
    if (isOpen) {
      if (!shouldRender) {
        triggerRef.current = document.activeElement as HTMLElement | null;
      }
      setShouldRender(true);
      setIsClosing(false);
      setDragOffset(0);
      return;
    }

    if (shouldRender) {
      if (prefersReducedMotion()) {
        setShouldRender(false);
        setIsClosing(false);
        triggerRef.current?.focus();
        triggerRef.current = null;
        return;
      }

      setIsClosing(true);
      const timer = window.setTimeout(() => {
        setShouldRender(false);
        setIsClosing(false);
        setDragOffset(0);
        triggerRef.current?.focus();
        triggerRef.current = null;
      }, EXIT_DURATION_MS);

      return () => window.clearTimeout(timer);
    }
  }, [isOpen, shouldRender]);

  // Move focus into the dialog on open.
  useEffect(() => {
    if (!shouldRender || isClosing) return;

    const rafId = window.requestAnimationFrame(() => {
      const container = dialogRef.current;
      if (!container) return;
      const focusable = container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR);
      if (focusable.length > 0) {
        focusable[0].focus();
      } else {
        container.focus();
      }
    });

    return () => window.cancelAnimationFrame(rafId);
  }, [shouldRender, isClosing]);

  // Lock body scroll while mounted.
  useEffect(() => {
    if (!shouldRender) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [shouldRender]);

  // Escape to close + focus trap.
  useEffect(() => {
    if (!shouldRender || isClosing) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current();
        return;
      }

      if (e.key !== 'Tab') return;
      const container = dialogRef.current;
      if (!container) return;

      const focusable = Array.from(
        container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
      ).filter((el) => el.offsetParent !== null || el === document.activeElement);

      if (focusable.length === 0) {
        e.preventDefault();
        container.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (e.shiftKey) {
        if (!active || active === first || !container.contains(active)) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (!active || active === last || !container.contains(active)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [shouldRender, isClosing]);

  if (!shouldRender) return null;

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartYRef.current = e.touches[0].clientY;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchStartYRef.current === null) return;
    const delta = e.touches[0].clientY - touchStartYRef.current;
    if (delta > 0) {
      setDragOffset(delta);
    }
  };

  const handleTouchEnd = () => {
    if (dragOffset > 90) {
      onClose();
    } else {
      setDragOffset(0);
    }
    touchStartYRef.current = null;
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-end justify-center bg-ink/50 backdrop-blur-[1px] sm:px-4 motion-reduce:animate-none ${
        isClosing ? 'animate-fade-out' : 'animate-fade-in'
      }`}
      onClick={(e) => {
        if (e.target === e.currentTarget && !isClosing) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        style={dragOffset > 0 ? { transform: `translateY(${dragOffset}px)` } : undefined}
        className={`w-full sm:max-w-2xl max-h-[90vh] bg-white rounded-t-3xl border border-b-0 border-slate-200 border-t-4 border-t-brand-600 shadow-lg flex flex-col overflow-hidden focus:outline-none motion-reduce:animate-none ${
          dragOffset > 0
            ? 'transition-none'
            : isClosing
            ? 'animate-slide-down'
            : 'animate-slide-up'
        }`}
      >
        {/* Drag Handle */}
        <div
          className="flex justify-center pt-3 pb-1 cursor-grab active:cursor-grabbing shrink-0 touch-none"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <div className="w-12 h-1.5 rounded-full bg-slate-300" aria-hidden="true" />
        </div>

        {/* White Header with Blue Accent */}
        <div
          className="bg-white px-6 pt-3 pb-5 border-b border-slate-200 shrink-0"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">{header}</div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dialog"
              className="p-2 rounded-xl text-slate-500 hover:text-brand-700 hover:bg-brand-50 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-colors duration-200 shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6">{children}</div>
      </div>
    </div>
  );
};

export default SlideUpCard;
