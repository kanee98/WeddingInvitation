import { motion } from 'framer-motion';

export function BotanicalDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3.5 ${className}`} aria-hidden="true">
      <span className="h-px w-12 sm:w-20 bg-gradient-to-r from-transparent to-[var(--color-accent)]/55" />
      <svg
        viewBox="0 0 48 20"
        fill="none"
        className="h-4 w-11 text-[var(--color-accent)]"
      >
        <path
          d="M24 2C21 7 16 10 8 10C16 10 21 13 24 18C27 13 32 10 40 10C32 10 27 7 24 2Z"
          stroke="currentColor"
          strokeWidth="1.1"
        />
        <circle cx="24" cy="10" r="1.6" fill="currentColor" />
        <circle cx="4" cy="10" r="1" fill="currentColor" opacity="0.6" />
        <circle cx="44" cy="10" r="1" fill="currentColor" opacity="0.6" />
      </svg>
      <span className="h-px w-12 sm:w-20 bg-gradient-to-l from-transparent to-[var(--color-accent)]/55" />
    </div>
  );
}

export function CrestOrnament({ monogram }: { monogram: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      className="relative inline-flex items-center justify-center px-8 py-5"
    >
      {/* Delicate oval laurel crest */}
      <svg
        viewBox="0 0 180 120"
        fill="none"
        className="absolute inset-0 h-full w-full text-[var(--color-accent)]/45"
        aria-hidden="true"
      >
        <ellipse cx="90" cy="60" rx="76" ry="50" stroke="currentColor" strokeWidth="0.9" />
        <ellipse
          cx="90"
          cy="60"
          rx="70"
          ry="44"
          stroke="currentColor"
          strokeWidth="0.6"
          strokeDasharray="2 3"
        />
        <path
          d="M90 6L92.5 11L98 12L93.5 15.5L95 21L90 18L85 21L86.5 15.5L82 12L87.5 11L90 6Z"
          fill="currentColor"
          opacity="0.7"
        />
      </svg>
      <span className="relative font-serif-display text-2xl sm:text-3xl tracking-[0.2em] text-[var(--color-ink)]">
        {monogram}
      </span>
    </motion.div>
  );
}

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
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none absolute h-6 w-6 text-white/45 ${rotation}`}
    >
      <path d="M1 27V6C1 3.23858 3.23858 1 6 1H27" stroke="currentColor" strokeWidth="1" />
      <path d="M5 22V8C5 6.34315 6.34315 5 8 5H22" stroke="currentColor" strokeWidth="0.7" opacity="0.65" />
    </svg>
  );
}

