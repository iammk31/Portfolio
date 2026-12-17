import { useEffect, useState, useRef, useMemo } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';

export function LoadingScreen({ onComplete, accent = '#2563EB' }) {
  const [isVisible, setIsVisible] = useState(true);
  const hasCompletedRef = useRef(false);
  const prefersReducedMotion = useReducedMotion();

  const particles = useMemo(
    () =>
      Array.from({ length: 8 }, () => ({
        left: `${Math.random() * 100}%`,
        top: `${Math.random() * 100}%`,
      })),
    []
  );

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(false), 1400);
    return () => clearTimeout(timer);
  }, []);

  const handleExitComplete = () => {
    if (!hasCompletedRef.current) {
      hasCompletedRef.current = true;
      onComplete?.();
    }
  };

  return (
    <AnimatePresence onExitComplete={handleExitComplete}>
      {isVisible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.02 }}
          transition={
            prefersReducedMotion
              ? { duration: 0.2 }
              : { duration: 0.4, ease: [0.43, 0.13, 0.23, 0.96] }
          }
          className="fixed inset-0 z-[9999] bg-[#F4F1EA] flex items-center justify-center overflow-hidden"
        >
          {!prefersReducedMotion && (
            <>
              <motion.div
                className="absolute w-96 h-96 rounded-full blur-3xl"
                style={{ backgroundColor: `${accent}18` }}
                animate={{ scale: [1, 1.2, 1], x: [-20, 20, -20], y: [-20, 20, -20] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              />
              <motion.div
                className="absolute w-96 h-96 rounded-full bg-[#141414]/5 blur-3xl"
                animate={{ scale: [1.2, 1, 1.2], x: [20, -20, 20], y: [20, -20, 20] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
              />
            </>
          )}

          <div className="relative z-10">
            <motion.div
              className="w-24 h-24 rounded-full border-2 border-[#141414]/15"
              style={{ borderTopColor: accent }}
              animate={prefersReducedMotion ? undefined : { rotate: 360 }}
              transition={prefersReducedMotion ? undefined : { duration: 1.5, repeat: Infinity, ease: 'linear' }}
            />
            <motion.div
              className="absolute inset-2 rounded-full border-2 border-t-[#141414]"
              style={{ borderColor: `${accent}33`, borderTopColor: '#141414' }}
              animate={prefersReducedMotion ? undefined : { rotate: -360 }}
              transition={prefersReducedMotion ? undefined : { duration: 2, repeat: Infinity, ease: 'linear' }}
            />
            <motion.div
              className="absolute inset-4 rounded-full border-2 border-[#141414]/15"
              style={{ borderTopColor: accent }}
              animate={prefersReducedMotion ? undefined : { rotate: 360 }}
              transition={prefersReducedMotion ? undefined : { duration: 1, repeat: Infinity, ease: 'linear' }}
            />
            <motion.div
              className="absolute inset-0 m-auto w-3 h-3 rounded-full"
              style={{ backgroundColor: accent }}
              animate={
                prefersReducedMotion
                  ? undefined
                  : { scale: [1, 1.5, 1], opacity: [0.8, 1, 0.8] }
              }
              transition={prefersReducedMotion ? undefined : { duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            />
          </div>

          {!prefersReducedMotion &&
            particles.map((pos, i) => (
              <motion.div
                key={i}
                className="absolute w-1 h-1 rounded-full"
                style={{ ...pos, backgroundColor: `${accent}66` }}
                animate={{ y: [0, -30, 0], opacity: [0, 1, 0] }}
                transition={{ duration: 3, repeat: Infinity, delay: i * 0.3, ease: 'easeInOut' }}
              />
            ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
