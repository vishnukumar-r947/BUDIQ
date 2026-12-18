import { useId } from 'react';
import { motion } from 'framer-motion';

export interface BudiqLogoProps {
  variant?: 'primary' | 'icon' | 'app' | 'animated';
  surface?: 'auto' | 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showTagline?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: { icon: 28, wordmark: 'text-base', gap: 'gap-2' },
  md: { icon: 36, wordmark: 'text-xl', gap: 'gap-2.5' },
  lg: { icon: 48, wordmark: 'text-2xl', gap: 'gap-3' },
  xl: { icon: 84, wordmark: 'text-4xl', gap: 'gap-4' },
};

export function BudiqLogo({
  variant = 'primary',
  surface = 'auto',
  size = 'md',
  showTagline = false,
  className = '',
}: BudiqLogoProps) {
  const gradId = useId();
  const dims = SIZE_MAP[size];

  const wordmarkColor =
    surface === 'dark'
      ? 'text-[#DDE3E8]'
      : surface === 'light'
        ? 'text-[#141018]'
        : 'text-[var(--text-primary)]';

  const subtextColor =
    surface === 'dark'
      ? 'text-[#DDE3E8]/70'
      : surface === 'light'
        ? 'text-[#3A0F34]/80'
        : 'text-[var(--text-muted)]';

  const hexFill =
    surface === 'light' ? '#3A0F34' : '#260A22';
  const strokeMain =
    surface === 'light' ? '#3A0F34' : '#DDE3E8';
  const bracketStroke = '#DDE3E8';
  const marigold = '#EAAA00';

  const isAnimated = variant === 'animated';

  const emblem = (
    <svg
      width={dims.icon}
      height={dims.icon}
      viewBox="0 0 64 64"
      fill="none"
      role="img"
      aria-label="BUDIQ emblem"
      className={variant === 'app' ? 'rounded-xl shadow-md' : 'shrink-0'}
    >
      <defs>
        <linearGradient id={`hex-${gradId}`} x1="10" y1="8" x2="54" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={surface === 'light' ? '#4B1444' : '#3A0F34'} />
          <stop offset="100%" stopColor={surface === 'light' ? '#240720' : '#180917'} />
        </linearGradient>
        <linearGradient id={`metal-${gradId}`} x1="12" y1="12" x2="52" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="50%" stopColor="#DDE3E8" />
          <stop offset="100%" stopColor="#94A0AD" />
        </linearGradient>
      </defs>

      {variant === 'app' && (
        <rect
          width="64"
          height="64"
          rx="16"
          fill={surface === 'light' ? '#F6F7F9' : '#100D13'}
          stroke={surface === 'light' ? '#3A0F34' : '#DDE3E8'}
          strokeOpacity="0.2"
          strokeWidth="1.5"
        />
      )}

      {/* Hexagonal Neural Core */}
      <motion.path
        d="M32 7L53 19.2V44.8L32 57L11 44.8V19.2L32 7Z"
        fill={`url(#hex-${gradId})`}
        stroke={surface === 'light' ? strokeMain : `url(#metal-${gradId})`}
        strokeWidth="2.4"
        strokeLinejoin="round"
        initial={isAnimated ? { pathLength: 0, opacity: 0 } : false}
        animate={isAnimated ? { pathLength: 1, opacity: 1 } : undefined}
        transition={{ duration: 1.1, ease: 'easeInOut' }}
      />

      {/* Inner Synaptic Lattice */}
      <motion.path
        d="M32 16V48M25 24L32 16L39 24M25 40L32 48L39 40"
        stroke={marigold}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeOpacity="0.9"
        initial={isAnimated ? { pathLength: 0, opacity: 0 } : false}
        animate={isAnimated ? { pathLength: 1, opacity: 0.9 } : undefined}
        transition={{ duration: 0.9, delay: 0.55, ease: 'easeOut' }}
      />

      {/* Code Intelligence Brackets */}
      <motion.path
        d="M25 24L17.5 32L25 40"
        stroke={bracketStroke}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={isAnimated ? { pathLength: 0, opacity: 0 } : false}
        animate={isAnimated ? { pathLength: 1, opacity: 1 } : undefined}
        transition={{ duration: 0.7, delay: 0.9, ease: 'easeOut' }}
      />
      <motion.path
        d="M39 24L46.5 32L39 40"
        stroke={bracketStroke}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={isAnimated ? { pathLength: 0, opacity: 0 } : false}
        animate={isAnimated ? { pathLength: 1, opacity: 1 } : undefined}
        transition={{ duration: 0.7, delay: 0.9, ease: 'easeOut' }}
      />

      {/* Apex, Core & Base Nodes */}
      <motion.circle
        cx="32"
        cy="16"
        r="3.2"
        fill={marigold}
        initial={isAnimated ? { scale: 0, opacity: 0 } : false}
        animate={isAnimated ? { scale: 1, opacity: 1 } : undefined}
        transition={{ duration: 0.4, delay: 1.3 }}
      />
      <motion.circle
        cx="32"
        cy="32"
        r="4.2"
        fill={marigold}
        initial={isAnimated ? { scale: 0, opacity: 0 } : false}
        animate={isAnimated ? { scale: [0, 1.25, 1], opacity: 1 } : undefined}
        transition={{ duration: 0.6, delay: 1.45 }}
      />
      <motion.circle
        cx="32"
        cy="48"
        r="2.8"
        fill={hexFill === '#3A0F34' ? '#DDE3E8' : '#DDE3E8'}
        initial={isAnimated ? { scale: 0, opacity: 0 } : false}
        animate={isAnimated ? { scale: 1, opacity: 1 } : undefined}
        transition={{ duration: 0.4, delay: 1.35 }}
      />
    </svg>
  );

  if (variant === 'icon' || variant === 'app') {
    return <span className={`inline-flex items-center ${className}`}>{emblem}</span>;
  }

  return (
    <span className={`inline-flex items-center ${dims.gap} select-none ${className}`}>
      {emblem}
      <span className="flex flex-col leading-none">
        <span className={`font-display font-bold tracking-[0.14em] ${dims.wordmark} ${wordmarkColor}`}>
          BUD<span className="text-[#EAAA00]">IQ</span>
        </span>
        {showTagline && (
          <span className={`mt-1 text-[0.68rem] font-medium tracking-[0.16em] uppercase ${subtextColor}`}>
            Think Smarter. Code Better.
          </span>
        )}
      </span>
    </span>
  );
}
