import { motion } from 'framer-motion';
import type { DesignMotif } from '../types/event';

function useActiveMotif(explicit?: DesignMotif): DesignMotif {
  if (explicit) return explicit;
  if (typeof document !== 'undefined') {
    const val = document.documentElement.dataset.designMotif as DesignMotif | undefined;
    if (val) return val;
  }
  return 'classic-editorial';
}

/**
 * Motif-aware stationery ornament divider:
 * Renders Lotus Mandala, Muhurtham Kolam/Gopuram, Beeralu Lace Diamond, Minimalist Line,
 * or Kandyan Liyawela filigree depending on the selected design template.
 */
export function BotanicalDivider({
  className = '',
  motif: explicitMotif,
}: {
  className?: string;
  motif?: DesignMotif;
}) {
  const motif = useActiveMotif(explicitMotif);

  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <span className="h-px w-12 sm:w-20 bg-gradient-to-r from-transparent to-[var(--color-accent)]/60" />

      {motif === 'minimalist-modern' ? (
        <svg viewBox="0 0 40 20" fill="none" className="h-4 w-10 text-[var(--color-accent)]">
          <rect
            x="16"
            y="6"
            width="8"
            height="8"
            transform="rotate(45 20 10)"
            stroke="currentColor"
            strokeWidth="1.1"
          />
          <circle cx="8" cy="10" r="1" fill="currentColor" />
          <circle cx="32" cy="10" r="1" fill="currentColor" />
        </svg>
      ) : motif === 'muhurtham-temple' ? (
        <svg viewBox="0 0 64 26" fill="none" className="h-5 w-14 text-[var(--color-accent)]">
          {/* Sacred Kolam & Gopuram Gopura Finial */}
          <path d="M32 2L35.5 9H28.5L32 2Z" stroke="currentColor" strokeWidth="1" />
          <path d="M24 14L32 8L40 14L32 20L24 14Z" stroke="currentColor" strokeWidth="1.1" />
          <circle cx="32" cy="14" r="2" fill="currentColor" />
          <path
            d="M19 14C15 11 10 11 7 14C10 17 15 17 19 14Z"
            stroke="currentColor"
            strokeWidth="0.9"
          />
          <path
            d="M45 14C49 11 54 11 57 14C54 17 49 17 45 14Z"
            stroke="currentColor"
            strokeWidth="0.9"
          />
        </svg>
      ) : motif === 'beeralu-lace' ? (
        <svg viewBox="0 0 68 24" fill="none" className="h-5 w-16 text-[var(--color-accent)]">
          {/* Southern Sri Lankan Beeralu Bobbin Lace Diamond Lattice */}
          <path d="M34 3L42 12L34 21L26 12L34 3Z" stroke="currentColor" strokeWidth="1" />
          <path d="M22 6L28 12L22 18L16 12L22 6Z" stroke="currentColor" strokeWidth="0.9" />
          <path d="M46 6L52 12L46 18L40 12L46 6Z" stroke="currentColor" strokeWidth="0.9" />
          <circle cx="34" cy="12" r="2" fill="currentColor" />
          <circle cx="10" cy="12" r="1.2" fill="currentColor" opacity="0.7" />
          <circle cx="58" cy="12" r="1.2" fill="currentColor" opacity="0.7" />
        </svg>
      ) : (
        <svg viewBox="0 0 64 26" fill="none" className="h-5 w-14 text-[var(--color-accent)]">
          {/* Center Sacred Nelum Lotus Petals & Kandyan Liyawela Scroll */}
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
      )}

      <span className="h-px w-12 sm:w-20 bg-gradient-to-l from-transparent to-[var(--color-accent)]/60" />
    </div>
  );
}

/**
 * Large architectural/mandala halo rendered subtly behind the Hero centerpiece or Envelope.
 */
export function HeroBackdropMotif({
  motif: explicitMotif,
  className = '',
}: {
  motif?: DesignMotif;
  className?: string;
}) {
  const motif = useActiveMotif(explicitMotif);

  if (motif === 'lotus-mandala' || motif === 'kandyan-mural' || motif === 'emerald-royal') {
    const petalAngles = [0, 22.5, 45, 67.5, 90, 112.5, 135, 157.5, 180, 202.5, 225, 247.5, 270, 292.5, 315, 337.5];
    return (
      <svg
        viewBox="0 0 400 400"
        fill="none"
        aria-hidden="true"
        className={`pointer-events-none animate-halo-spin ${className}`}
      >
        <circle cx="200" cy="200" r="184" stroke="currentColor" strokeWidth="0.8" strokeDasharray="3 5" />
        <circle cx="200" cy="200" r="162" stroke="currentColor" strokeWidth="0.7" opacity="0.7" />
        <circle cx="200" cy="200" r="118" stroke="currentColor" strokeWidth="0.6" strokeDasharray="2 4" opacity="0.6" />
        {petalAngles.map((deg) => (
          <path
            key={deg}
            d="M200 22 C214 66, 214 102, 200 132 C186 102, 186 66, 200 22 Z"
            stroke="currentColor"
            strokeWidth="0.75"
            opacity="0.5"
            transform={`rotate(${deg} 200 200)`}
          />
        ))}
      </svg>
    );
  }

  if (motif === 'muhurtham-temple') {
    const kolams = [0, 30, 60, 90, 120, 150];
    return (
      <svg
        viewBox="0 0 400 400"
        fill="none"
        aria-hidden="true"
        className={`pointer-events-none animate-halo-spin ${className}`}
      >
        <circle cx="200" cy="200" r="178" stroke="currentColor" strokeWidth="0.9" />
        <circle cx="200" cy="200" r="168" stroke="currentColor" strokeWidth="0.6" strokeDasharray="4 4" />
        {kolams.map((deg) => (
          <rect
            key={deg}
            x="92"
            y="92"
            width="216"
            height="216"
            rx="16"
            stroke="currentColor"
            strokeWidth="0.65"
            opacity="0.45"
            transform={`rotate(${deg} 200 200)`}
          />
        ))}
      </svg>
    );
  }

  if (motif === 'beeralu-lace') {
    const laceAngles = [0, 45, 90, 135, 180, 225, 270, 315];
    return (
      <svg
        viewBox="0 0 400 400"
        fill="none"
        aria-hidden="true"
        className={`pointer-events-none animate-halo-spin ${className}`}
      >
        <circle cx="200" cy="200" r="180" stroke="currentColor" strokeWidth="0.9" strokeDasharray="2 4" />
        <circle cx="200" cy="200" r="154" stroke="currentColor" strokeWidth="0.8" />
        {laceAngles.map((deg) => (
          <path
            key={deg}
            d="M200 26 L216 58 L200 90 L184 58 Z"
            stroke="currentColor"
            strokeWidth="0.8"
            opacity="0.55"
            transform={`rotate(${deg} 200 200)`}
          />
        ))}
      </svg>
    );
  }

  return null;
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
        <path d="M100 4C97.5 9 97 13 100 17C103 13 102.5 9 100 4Z" fill="currentColor" opacity="0.8" />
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
 * Motif-aware Corner Filigree Brackets
 */
export function CornerFlourish({ position }: { position: 'tl' | 'tr' | 'bl' | 'br' }) {
  const motif = useActiveMotif();
  const rotation =
    position === 'tl'
      ? 'top-3 left-3 rotate-0'
      : position === 'tr'
        ? 'top-3 right-3 rotate-90'
        : position === 'br'
          ? 'bottom-3 right-3 rotate-180'
          : 'bottom-3 left-3 -rotate-90';

  if (motif === 'minimalist-modern') {
    return (
      <svg
        viewBox="0 0 36 36"
        fill="none"
        aria-hidden="true"
        className={`pointer-events-none absolute h-7 w-7 text-[#ebd4b0]/75 ${rotation}`}
      >
        <path d="M1 24V1H24" stroke="currentColor" strokeWidth="1.25" />
      </svg>
    );
  }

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
