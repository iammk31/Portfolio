import React, { useEffect, useRef, useState } from 'react';

export function MenuStage({ children }) {
  const [stageState, setStageState] = useState('closed');
  const [snap, setSnap] = useState({ scrollY: 0, vh: 800 });
  const timerRef = useRef(null);
  const rafRef = useRef(null);

  useEffect(() => {
    const clearPending = () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };

    const onToggle = (event) => {
      const detail = event.detail || {};
      clearPending();

      if (detail.open) {
        const reduced =
          typeof window !== 'undefined' &&
          typeof window.matchMedia === 'function' &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const scrollY = window.scrollY;
        const vh = window.innerHeight || 800;
        setSnap({ scrollY, vh });

        if (reduced) {
          setStageState('open');
          return;
        }

        setStageState('entering');
        rafRef.current = window.requestAnimationFrame(() => {
          rafRef.current = window.requestAnimationFrame(() => {
            setStageState('open');
          });
        });
        return;
      }

      if (detail.immediate) {
        setStageState('closed');
        return;
      }

      setStageState((prev) => {
        if (prev === 'closed') return 'closed';
        timerRef.current = window.setTimeout(() => {
          setStageState('closed');
        }, 850);
        return 'closing';
      });
    };

    window.addEventListener('nav-menu-toggle', onToggle);
    return () => {
      clearPending();
      window.removeEventListener('nav-menu-toggle', onToggle);
    };
  }, []);

  const isActive = stageState !== 'closed';
  const clipInset = `inset(${snap.scrollY}px 0px max(0px, calc(100% - ${snap.scrollY + snap.vh}px)) 0px round ${
    stageState === 'open' ? '62px' : '0px'
  })`;

  const stageStyle = isActive
    ? {
        position: 'relative',
        zIndex: 55,
        backgroundColor: '#F4F1EA',
        transformOrigin: `50% ${snap.scrollY}px`,
        transform:
          stageState === 'open'
            ? 'translate3d(0px, 22px, 0px) scale(0.42)'
            : 'translate3d(0px, 0px, 0px) scale(1)',
        clipPath: clipInset,
        transition:
          stageState === 'entering'
            ? 'none'
            : 'transform 0.85s cubic-bezier(0.76, 0, 0.24, 1), clip-path 0.85s cubic-bezier(0.76, 0, 0.24, 1)',
        cursor: stageState === 'open' ? 'pointer' : undefined,
      }
    : undefined;

  return (
    <div
      style={stageStyle}
      onClick={() => {
        if (stageState === 'open') {
          window.dispatchEvent(new CustomEvent('nav-menu-request-close'));
        }
      }}
    >
      <div className={stageState === 'open' ? 'pointer-events-none select-none' : undefined}>
        {children}
      </div>
    </div>
  );
}
