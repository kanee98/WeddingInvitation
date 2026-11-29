import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles, Volume2, VolumeX } from 'lucide-react';
import floralCorner from '../assets/botanical-roses-corner.svg';
import { THEME_PALETTES } from '../config/presets';
import type { EventConfig, IntroStyle } from '../types/event';
import { EnvelopePetalBurst } from './FlowerPetals';
import { BotanicalDivider, HeroBackdropMotif } from './Ornament';

interface EnvelopeIntroProps {
  config: EventConfig;
  guestName: string;
  isOpen: boolean;
  onStartOpening?: () => void;
  onOpen: (withMusic: boolean) => void;
}

const DUST_MOTES = [
  { left: '16%', top: '22%', delay: '0s', size: 4 },
  { left: '82%', top: '18%', delay: '1.1s', size: 3 },
  { left: '24%', top: '76%', delay: '2.2s', size: 5 },
  { left: '76%', top: '72%', delay: '0.7s', size: 4 },
  { left: '52%', top: '14%', delay: '1.8s', size: 3 },
];

export function EnvelopeIntro({
  config,
  guestName,
  isOpen,
  onStartOpening,
  onOpen,
}: EnvelopeIntroProps) {
  const [stage, setStage] = useState<'idle' | 'flap' | 'rising'>('idle');
  const [enableSound, setEnableSound] = useState(true);

  const recipient = guestName || config.envelope.recipientDefault;
  const palette = THEME_PALETTES[config.themeId] ?? THEME_PALETTES['ivory-gold'];
  const introStyle: IntroStyle = config.introStyle ?? palette.introStyle ?? 'envelope';

  const handleTriggerOpen = () => {
    if (stage !== 'idle') return;
    setStage('flap');
    onStartOpening?.();

    const riseDelay = introStyle === 'envelope' ? 480 : 120;
    const finishDelay = introStyle === 'envelope' ? 1650 : 1100;

    window.setTimeout(() => {
      setStage('rising');
    }, riseDelay);
    window.setTimeout(() => {
      onOpen(enableSound && config.music.enabled);
      window.setTimeout(() => setStage('idle'), 500);
    }, finishDelay);
  };

  const soundToggleButton = config.music.enabled ? (
    <button
      type="button"
      onClick={() => setEnableSound((s) => !s)}
      className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)]/80 backdrop-blur-sm px-4 py-1.5 text-[11px] tracking-[0.16em] uppercase text-[var(--color-muted)] hover:text-[var(--color-ink)] transition-colors cursor-pointer"
    >
      {enableSound ? (
        <>
          <Volume2 className="h-3.5 w-3.5 text-[var(--color-accent)]" />
          Music With Reveal
        </>
      ) : (
        <>
          <VolumeX className="h-3.5 w-3.5" />
          Silent Reveal
        </>
      )}
    </button>
  ) : null;

  return (
    <AnimatePresence>
      {!isOpen && (
        <motion.div
          key="envelope-overlay"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            scale: 1.03,
            filter: 'blur(5px)',
            transition: { duration: 0.85, ease: [0.22, 1, 0.36, 1] },
          }}
          className="fixed inset-0 z-40 flex items-center justify-center bg-[var(--color-bg)] paper-grain p-4 sm:p-6 overflow-hidden select-none"
          role="dialog"
          aria-modal="true"
          aria-label="Personal Invitation Opening"
        >
          {/* Ambient background accents */}
          <div
            className="pointer-events-none absolute inset-0 opacity-80"
            style={{
              background:
                'radial-gradient(circle at 50% 48%, var(--color-accent-soft) 0%, transparent 68%)',
            }}
          />

          <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
            <HeroBackdropMotif className="w-[420px] h-[420px] sm:w-[620px] sm:h-[620px] text-[var(--color-accent)]/16" />
          </div>

          {introStyle !== 'monogram-gate' && (
            <>
              <motion.img
                src={floralCorner}
                alt=""
                aria-hidden="true"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: stage !== 'idle' ? 0.3 : 0.88, scale: 1 }}
                transition={{ duration: 0.9 }}
                className="pointer-events-none absolute -top-6 -right-6 sm:-top-4 sm:-right-4 w-40 sm:w-64 rotate-180 select-none"
              />
              <motion.img
                src={floralCorner}
                alt=""
                aria-hidden="true"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: stage !== 'idle' ? 0.3 : 0.88, scale: 1 }}
                transition={{ duration: 0.9 }}
                className="pointer-events-none absolute -bottom-6 -left-6 sm:-bottom-4 sm:-left-4 w-40 sm:w-64 select-none"
              />
            </>
          )}

          {DUST_MOTES.map((mote, idx) => (
            <span
              key={idx}
              style={{
                left: mote.left,
                top: mote.top,
                width: mote.size,
                height: mote.size,
                animationDelay: mote.delay,
              }}
              className="pointer-events-none absolute rounded-full bg-[var(--color-accent)]/40 animate-float-slow"
            />
          ))}

          {/* ==================== VARIANT 1: VELVET CURTAIN UNVEIL ==================== */}
          {introStyle === 'velvet-curtain' && (
            <>
              <motion.div
                animate={{ x: stage !== 'idle' ? '-100%' : '0%' }}
                transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
                className="fixed inset-y-0 left-0 w-1/2 bg-[var(--color-envelope)] border-r border-[var(--color-accent)]/35 shadow-2xl z-10"
              />
              <motion.div
                animate={{ x: stage !== 'idle' ? '100%' : '0%' }}
                transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
                className="fixed inset-y-0 right-0 w-1/2 bg-[var(--color-envelope)] border-l border-[var(--color-accent)]/35 shadow-2xl z-10"
              />

              <div className="relative z-20 max-w-lg w-full text-center px-6 space-y-6">
                <p className="text-[11px] uppercase tracking-[0.34em] text-[var(--color-accent)]">
                  {config.envelope.headline}
                </p>
                <div className="font-script text-4xl sm:text-5xl text-[var(--color-ink)]">
                  {recipient}
                </div>
                <div className="relative flex justify-center py-4">
                  <EnvelopePetalBurst active={stage !== 'idle'} eventType={config.eventType} />
                  <motion.button
                    type="button"
                    onClick={handleTriggerOpen}
                    whileHover={{ scale: 1.06 }}
                    whileTap={{ scale: 0.96 }}
                    className="relative flex h-28 w-28 flex-col items-center justify-center rounded-full border-2 border-[var(--color-accent)] bg-[var(--color-seal)] text-white shadow-2xl cursor-pointer"
                  >
                    <span className="font-serif-display text-2xl tracking-[0.16em]">
                      {config.envelope.sealMonogram}
                    </span>
                    <span className="mt-1 text-[8px] uppercase tracking-[0.26em] text-white/85">
                      Unveil
                    </span>
                  </motion.button>
                </div>
                <p className="font-serif-display italic text-lg text-[var(--color-muted)]">
                  {config.envelope.subline}
                </p>
                {soundToggleButton}
              </div>
            </>
          )}

          {/* ==================== VARIANT 2: MINIMAL ARCHITECTURAL GATE ==================== */}
          {introStyle === 'monogram-gate' && (
            <motion.div
              animate={{
                opacity: stage !== 'idle' ? 0 : 1,
                scale: stage !== 'idle' ? 1.06 : 1,
              }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-20 max-w-lg w-full stationery-card p-8 sm:p-12 text-center space-y-6"
            >
              <EnvelopePetalBurst active={stage !== 'idle'} eventType={config.eventType} />
              <div className="text-[10px] tracking-[0.36em] uppercase text-[var(--color-muted)]">
                Personal Invitation For
              </div>
              <h2 className="font-serif-display text-3xl sm:text-4xl font-light text-[var(--color-ink)]">
                {recipient}
              </h2>
              <BotanicalDivider />
              <div className="py-2">
                <span className="inline-flex h-24 w-24 items-center justify-center border border-[var(--color-ink)] font-serif-display text-2xl tracking-[0.2em] text-[var(--color-ink)]">
                  {config.envelope.sealMonogram}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[var(--color-muted)] max-w-xs mx-auto">
                {config.envelope.subline}
              </p>
              <div className="flex flex-col items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleTriggerOpen}
                  className="inline-flex items-center gap-2 border border-[var(--color-ink)] bg-[var(--color-ink)] px-8 py-3.5 text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--color-bg)] hover:bg-[var(--color-accent)] hover:border-[var(--color-accent)] transition-all cursor-pointer"
                >
                  {config.envelope.buttonLabel || 'Tap to Open Invitation'}
                </button>
                {soundToggleButton}
              </div>
            </motion.div>
          )}

          {/* ==================== VARIANT 3: SACRED PARCHMENT HERALD SCROLL ==================== */}
          {introStyle === 'scroll-herald' && (
            <motion.div
              animate={{
                y: stage === 'rising' ? -60 : 0,
                opacity: stage === 'rising' ? 0 : 1,
              }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-20 max-w-md w-full text-center"
            >
              <EnvelopePetalBurst active={stage !== 'idle'} eventType={config.eventType} />
              <div className="stationery-card rounded-t-full rounded-b-3xl px-8 pt-14 pb-10 border-2 border-[var(--color-accent)]/40 space-y-5 shadow-2xl">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[var(--color-accent)]/50 bg-[var(--color-accent-soft)]/60 text-[var(--color-accent)]">
                  <Sparkles className="h-6 w-6" />
                </div>
                <p className="text-[10px] tracking-[0.34em] uppercase text-[var(--color-accent)] font-semibold">
                  {config.hero.eyebrow}
                </p>
                <div className="font-script text-4xl sm:text-5xl text-[var(--color-ink)]">
                  {recipient}
                </div>
                <BotanicalDivider />
                <p className="font-serif-display text-lg text-[var(--color-muted)]">
                  {config.hero.primaryName}{' '}
                  {config.hero.secondaryName && (
                    <>
                      <span className="font-script text-[var(--color-accent)] text-2xl mx-1">
                        {config.hero.connector || '&'}
                      </span>{' '}
                      {config.hero.secondaryName}
                    </>
                  )}
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleTriggerOpen}
                    className="rounded-full bg-[var(--color-seal)] px-9 py-3.5 text-[11px] font-semibold uppercase tracking-[0.24em] text-white shadow-lg hover:brightness-110 transition-all cursor-pointer"
                  >
                    {config.envelope.buttonLabel || 'Open Invitation'}
                  </button>
                </div>
                <div className="pt-1 flex justify-center">{soundToggleButton}</div>
              </div>
            </motion.div>
          )}

          {/* ==================== VARIANT 4: 3D WAX-SEAL ENVELOPE ==================== */}
          {introStyle === 'envelope' && (
            <>
              <div className="pointer-events-none absolute inset-4 sm:inset-7 border border-[var(--color-border)] rounded-sm" />
              <div className="relative z-10 w-full max-w-xl flex flex-col items-center">
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{
                    opacity: stage !== 'idle' ? 0 : 1,
                    y: stage !== 'idle' ? -12 : 0,
                  }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="mb-7 text-center"
                >
                  <p className="text-[10px] sm:text-[11px] tracking-[0.36em] uppercase text-[var(--color-muted)] mb-2">
                    Especially For
                  </p>
                  <h2 className="font-script text-4xl sm:text-5xl text-[var(--color-ink)] px-2">
                    {recipient}
                  </h2>
                </motion.div>

                <div
                  className="relative w-full max-w-[490px] aspect-[1.46/1] mx-auto"
                  style={{ perspective: '1400px' }}
                >
                  <motion.div
                    initial={{ opacity: 0, y: 18, scale: 0.96 }}
                    animate={
                      stage === 'rising'
                        ? { y: -120, scale: 1.03, opacity: 1 }
                        : stage === 'flap'
                          ? { y: -18, scale: 0.99, opacity: 1 }
                          : { y: 0, scale: 0.96, opacity: 0.95 }
                    }
                    transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-x-4 top-3 bottom-3 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] shadow-xl flex flex-col items-center justify-center px-6 py-5 text-center z-10"
                  >
                    <div className="w-full h-full border border-[var(--color-accent)]/25 rounded-lg flex flex-col items-center justify-center px-4">
                      <p className="text-[9px] sm:text-[10px] tracking-[0.3em] uppercase text-[var(--color-accent)]">
                        {config.envelope.headline}
                      </p>
                      <BotanicalDivider className="my-2.5" />
                      <h3 className="font-serif-display text-2xl sm:text-4xl font-light text-[var(--color-ink)] tracking-wide">
                        {config.hero.primaryName}
                        {config.hero.secondaryName && (
                          <>
                            <span className="font-script text-[var(--color-accent)] mx-2 text-3xl sm:text-4xl">
                              {config.hero.connector || '&'}
                            </span>
                            {config.hero.secondaryName}
                          </>
                        )}
                      </h3>
                      <p className="mt-2 text-[11px] sm:text-xs text-[var(--color-muted)] tracking-wider uppercase">
                        {config.hero.displayDate} · {config.hero.locationShort}
                      </p>
                    </div>
                  </motion.div>

                  <motion.div
                    animate={
                      stage === 'rising'
                        ? { y: 80, opacity: 0, transition: { duration: 0.7 } }
                        : { y: 0, opacity: 1 }
                    }
                    className="absolute inset-0 z-20 rounded-xl envelope-emboss border border-[var(--color-border)] shadow-[0_28px_70px_-24px_rgba(25,18,10,0.28)] overflow-hidden"
                  >
                    <svg
                      viewBox="0 0 100 100"
                      preserveAspectRatio="none"
                      className="absolute inset-0 h-full w-full pointer-events-none opacity-45"
                      aria-hidden="true"
                    >
                      <line
                        x1="0"
                        y1="100"
                        x2="50"
                        y2="52"
                        stroke="var(--color-accent)"
                        strokeWidth="0.35"
                      />
                      <line
                        x1="100"
                        y1="100"
                        x2="50"
                        y2="52"
                        stroke="var(--color-accent)"
                        strokeWidth="0.35"
                      />
                    </svg>
                  </motion.div>

                  <motion.div
                    animate={
                      stage === 'flap' || stage === 'rising'
                        ? {
                            rotateX: 175,
                            zIndex: 5,
                            opacity: stage === 'rising' ? 0 : 1,
                          }
                        : { rotateX: 0, zIndex: 30, opacity: 1 }
                    }
                    transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
                    style={{
                      transformOrigin: 'top center',
                      transformStyle: 'preserve-3d',
                      clipPath: 'polygon(0 0, 100% 0, 50% 60%)',
                    }}
                    className="absolute inset-x-0 top-0 h-full rounded-t-xl envelope-flap-emboss border-t border-[var(--color-border)] shadow-md pointer-events-none"
                  />

                  <div
                    className="absolute left-1/2 top-[53%] -translate-x-1/2 -translate-y-1/2 z-40"
                    style={{ pointerEvents: stage === 'idle' ? 'auto' : 'none' }}
                  >
                    {stage === 'idle' && (
                      <>
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute -inset-7 rounded-full animate-halo-pulse"
                          style={{
                            background:
                              'radial-gradient(circle, rgba(218,176,96,0.45) 0%, rgba(218,176,96,0.12) 52%, transparent 74%)',
                          }}
                        />
                        <svg
                          viewBox="0 0 120 120"
                          aria-hidden="true"
                          className="pointer-events-none absolute -inset-5 h-[calc(100%+2.5rem)] w-[calc(100%+2.5rem)] text-[#d8b46a]/75 animate-halo-spin"
                        >
                          <circle
                            cx="60"
                            cy="60"
                            r="55"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="0.8"
                            strokeDasharray="2.5 3.5"
                          />
                          <circle
                            cx="60"
                            cy="60"
                            r="49"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="0.55"
                            opacity="0.7"
                          />
                        </svg>
                      </>
                    )}

                    <EnvelopePetalBurst active={stage !== 'idle'} eventType={config.eventType} />

                    <motion.button
                      type="button"
                      onClick={handleTriggerOpen}
                      whileHover={{ scale: 1.07 }}
                      whileTap={{ scale: 0.94 }}
                      animate={
                        stage === 'idle'
                          ? { opacity: 1, scale: 1 }
                          : { opacity: 0, scale: 0.65, transition: { duration: 0.3 } }
                      }
                      aria-label={config.envelope.buttonLabel}
                      className="group relative flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center rounded-full shadow-[0_12px_30px_rgba(35,20,10,0.35),inset_0_2px_6px_rgba(255,255,255,0.4)] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)]"
                      style={{
                        background:
                          'radial-gradient(circle at 32% 30%, color-mix(in srgb, var(--color-seal) 75%, white) 0%, var(--color-seal) 58%, color-mix(in srgb, var(--color-seal) 75%, black) 100%)',
                      }}
                    >
                      <span className="absolute inset-1.5 rounded-full border border-white/30" />
                      <span className="font-serif-display text-lg sm:text-xl font-medium tracking-[0.14em] text-[#fbf6ee] drop-shadow-sm">
                        {config.envelope.sealMonogram}
                      </span>
                    </motion.button>
                  </div>
                </div>

                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{
                    opacity: stage !== 'idle' ? 0 : 1,
                    y: stage !== 'idle' ? 8 : 0,
                  }}
                  transition={{ duration: 0.45 }}
                  className="mt-7 flex flex-col items-center gap-3 text-center"
                >
                  <button
                    type="button"
                    onClick={handleTriggerOpen}
                    className="inline-flex items-center gap-2 rounded-full bg-[var(--color-ink)] px-7 py-3 text-[11px] font-medium tracking-[0.22em] uppercase text-[var(--color-bg)] hover:bg-[var(--color-accent)] hover:text-white transition-all shadow-md cursor-pointer"
                  >
                    {config.envelope.buttonLabel}
                  </button>
                  <p className="max-w-sm text-xs text-[var(--color-muted)] leading-relaxed">
                    {config.envelope.subline}
                  </p>
                  {soundToggleButton}
                </motion.div>
              </div>
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
