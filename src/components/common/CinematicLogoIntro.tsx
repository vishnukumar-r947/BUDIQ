import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { BudiqLogo } from './BudiqLogo';
import { useTheme } from '../../context/ThemeContext';

const INTRO_DURATION_MS = 5000;

export function CinematicLogoIntro({ onComplete }: { onComplete: () => void }) {
  const { effectiveReducedMotion } = useTheme();
  const [progress, setProgress] = useState(0);

  const particles = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => ({
        id: i,
        left: `${(i * 37) % 100}%`,
        top: `${(i * 53) % 100}%`,
        size: (i % 3) + 2,
        delay: (i % 6) * 0.35,
        gold: i % 4 === 0,
      })),
    []
  );

  useEffect(() => {
    if (effectiveReducedMotion) {
      const quickTimer = window.setTimeout(onComplete, 900);
      return () => window.clearTimeout(quickTimer);
    }

    const start = performance.now();
    const interval = window.setInterval(() => {
      const elapsed = performance.now() - start;
      const pct = Math.min(100, (elapsed / INTRO_DURATION_MS) * 100);
      setProgress(pct);
      if (pct >= 100) {
        window.clearInterval(interval);
        onComplete();
      }
    }, 50);

    return () => window.clearInterval(interval);
  }, [effectiveReducedMotion, onComplete]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="BUDIQ Workspace Introduction"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#100D13] px-6 text-[#DDE3E8]"
    >
      {/* Subtle Deep Aubergine + Marigold Radial Illumination */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: effectiveReducedMotion ? 0.1 : 1.4 }}
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(234,170,0,0.16) 0%, rgba(58,15,52,0.52) 32%, rgba(16,13,19,0.98) 70%)',
        }}
      />

      {/* Ambient Particles */}
      {!effectiveReducedMotion &&
        particles.map((p) => (
          <motion.span
            key={p.id}
            aria-hidden="true"
            className="pointer-events-none absolute rounded-full"
            style={{
              left: p.left,
              top: p.top,
              width: p.size,
              height: p.size,
              backgroundColor: p.gold ? '#EAAA00' : '#DDE3E8',
            }}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: [0.15, 0.75, 0.15], y: [-8, 8, -8] }}
            transition={{ duration: 3.4, delay: p.delay, repeat: Infinity, ease: 'easeInOut' }}
          />
        ))}

      {/* Central Metallic Logo & Marigold Reveal */}
      <div className="relative z-10 flex flex-col items-center text-center">
        <motion.div
          initial={effectiveReducedMotion ? false : { scale: 0.88, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: effectiveReducedMotion ? 0.1 : 0.9, ease: 'easeOut' }}
        >
          <BudiqLogo
            variant={effectiveReducedMotion ? 'icon' : 'animated'}
            surface="dark"
            size="xl"
          />
        </motion.div>

        <motion.div
          initial={effectiveReducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: effectiveReducedMotion ? 0.1 : 0.8, delay: effectiveReducedMotion ? 0 : 1.7 }}
          className="mt-6"
        >
          <p className="font-display text-3xl font-bold tracking-[0.26em] text-[#DDE3E8] sm:text-4xl">
            BUD<span className="text-[#EAAA00]">IQ</span>
          </p>
          <p className="mt-2.5 text-sm font-medium tracking-[0.22em] text-[#DDE3E8]/80 uppercase">
            Think Smarter. Code Better.
          </p>
        </motion.div>

        {/* Progress Bar */}
        <div className="mt-10 w-56 overflow-hidden rounded-full bg-[#DDE3E8]/15">
          <div
            className="h-1 rounded-full bg-gradient-to-r from-[#3A0F34] via-[#EAAA00] to-[#DDE3E8] transition-all duration-100"
            style={{ width: `${effectiveReducedMotion ? 100 : progress}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-[#DDE3E8]/60">Preparing your intelligence workspace…</p>
      </div>

      <button
        type="button"
        onClick={onComplete}
        className="fixed right-6 bottom-6 z-20 inline-flex items-center gap-1.5 rounded-xl border border-[#DDE3E8]/25 bg-[#19141D]/90 px-4 py-2 text-xs font-semibold text-[#DDE3E8] hover:border-[#EAAA00] hover:text-[#EAAA00] cursor-pointer"
      >
        <span>Skip Intro</span>
        <ArrowRight className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
