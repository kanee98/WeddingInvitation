import { motion } from 'framer-motion';

/**
 * Kandyan Nelum (Sacred Lotus) & Liyawela-inspired fine filigree divider.
 * Harmonizes effortlessly with Sri Lankan Udarata Royal weddings as well as classic celebrations.
 */
export function BotanicalDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <span className="h-px w-12 sm:w-20 bg-gradient-to-r from-transparent to-[var(--color-accent)]/60" />
      <svg
        viewBox="0 0 64 26"
        fill="none"
        className="h-5 w-14 text-[var(--color-accent)]"
      >
        {/* Center Sacred Nelum Lotus Petals */}
        <path
          d="M32 3C29.5 8.5 28.5 13 32 18C35.5 13 34.5 8.5 32 3Z"
          stroke="currentColor"
          strokeWidth="1.1"
        />
        <path
          d="M32 18C27 16.5 23.5 12.5 23 7.5C27.5 9 30 12.5 32 18Z"
          stroke="currentColor"
          strokeWidth="1"
        />
        <path
          d="M32 18C37 16.5 40.5 12.5 41 7.5C36.5 9 34 12.5 32 18Z"
          stroke="currentColor"
          strokeWidth="1"
        />
        {/* Outer Liyawela Scroll Curves */}
        <path
          d="M22 15C17 17.5 11 16.5 8 13C10.5 11 14 11.5 15 14"
          stroke="currentColor"
          strokeWidth="0.95"
          strokeLinecap="round"
        />
        <path
          d="M42 15C47 17.5 53 16.5 56 13C53.5 11 50 11.5 49 14"
          stroke="currentColor"
          strokeWidth="0.95"
          strokeLinecap="round"
        />
        <circle cx="32" cy="21.5" r="1.4" fill="currentColor" />
        <circle cx="4" cy="13" r="1.1" fill="currentColor" opacity="0.65" />
        <circle cx="60" cy="13" r="1.1" fill="currentColor" opacity="0.65" />
      </svg>
      <span className="h-px w-12 sm:w-20 bg-gradient-to-l from-transparent to-[var(--color-accent)]/60" />
    </div>
  );
}

/**
 * Sandakada Pahana (Moonstone) & Royal Kandyan Lotus Medallion Crest
 */
export function CrestOrnament({ monogram }: { monogram: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      className="relative inline-flex items-center justify-center px-10 py-7"
    >
      <svg
        viewBox="0 0 200 140"
        fill="none"
        className="absolute inset-0 h-full w-full text-[var(--color-accent)]/50"
        aria-hidden="true"
      >
        <ellipse cx="100" cy="70" rx="84" ry="56" stroke="currentColor" strokeWidth="1" />
        <ellipse
          cx="100"
          cy="70"
          rx="77"
          ry="49"
          stroke="currentColor"
          strokeWidth="0.75"
          strokeDasharray="2.5 3"
        />
        <ellipse cx="100" cy="70" rx="71" ry="43" stroke="currentColor" strokeWidth="0.5" opacity="0.6" />
        {/* Crown Lotus Finial */}
        <path
          d="M100 4C97.5 9 97 13 100 17C103 13 102.5 9 100 4Z"
          fill="currentColor"
          opacity="0.8"
        />
        <path
          d="M100 17C95.5 15.5 93 12.5 92.5 9C96 10 98.5 13 100 17Z"
          fill="currentColor"
          opacity="0.6"
        />
        <path
          d="M100 17C104.5 15.5 107 12.5 107.5 9C104 10 101.5 13 100 17Z"
          fill="currentColor"
          opacity="0.6"
        />
      </svg>
      <span className="relative font-serif-display text-2xl sm:text-3xl tracking-[0.2em] text-[var(--color-ink)]">
        {monogram}
      </span>
    </motion.div>
  );
}

/**
 * Kandyan Pekada (Carved Pillar Bracket) inspired corner filigree
 */
export function CornerFlourish({ position }: { position: 'tl' | 'tr' | 'bl' | 'br' }) {
  const rotation =
    position === 'tl'
      ? 'top-3 left-3 rotate-0'
      : position === 'tr'
        ? 'top-3 right-3 rotate-90'
        : position === 'br'
          ? 'bottom-3 right-3 rotate-180'
          : 'bottom-3 left-3 -rotate-90';

  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none absolute h-8 w-8 text-[#ebd4b0]/65 ${rotation}`}
    >
      <path d="M1 34V7C1 3.68629 3.68629 1 7 1H34" stroke="currentColor" strokeWidth="1.1" />
      <path d="M5 26V9C5 6.79086 6.79086 5 9 5H26" stroke="currentColor" strokeWidth="0.75" opacity="0.75" />
      <path d="M9 14C9 11.2386 11.2386 9 14 9" stroke="currentColor" strokeWidth="0.9" />
      <circle cx="9" cy="9" r="1.4" fill="currentColor" />
    </svg>
  );
}
