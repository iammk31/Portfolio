import { useEffect } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function useLenis(enabled = true) {
  useEffect(() => {
    if (!enabled) return undefined;
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

    let lenis = null;
    let tickerFn = null;

    const handleScrollTo = (event) => {
      const target = event.detail?.target;
      if (target === undefined || target === null) return;
      const immediate = event.detail?.immediate ?? false;
      const duration = immediate ? 0 : (event.detail?.duration ?? 1.2);

      if (target === 0 || target === 'top') {
        window.scrollTo({ top: 0, left: 0, behavior: immediate ? 'instant' : 'smooth' });
        if (lenis) lenis.scrollTo(0, { immediate, duration });
        return;
      }

      if (typeof target === 'string') {
        if (isMobile || !lenis) {
          const el = document.querySelector(target);
          if (el) el.scrollIntoView({ behavior: immediate ? 'auto' : 'smooth', block: 'start' });
        } else {
          lenis.scrollTo(target, { duration, immediate });
        }
      } else if (typeof target === 'number') {
        if (lenis) lenis.scrollTo(target, { duration, immediate });
        else window.scrollTo({ top: target, behavior: immediate ? 'instant' : 'smooth' });
      }
    };

    if (!isMobile) {
      lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenis.on('scroll', ScrollTrigger.update);
      tickerFn = (time) => {
        lenis.raf(time * 1000);
      };
      gsap.ticker.add(tickerFn);
      gsap.ticker.lagSmoothing(0);
    }

    window.addEventListener('lenis-scroll-to', handleScrollTo);

    return () => {
      window.removeEventListener('lenis-scroll-to', handleScrollTo);
      if (tickerFn) {
        gsap.ticker.remove(tickerFn);
        gsap.ticker.lagSmoothing(500, 33);
      }
      if (lenis) lenis.destroy();
    };
  }, [enabled]);
}
