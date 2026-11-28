import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Volume2, VolumeX, Sparkles } from 'lucide-react';
import type { EventConfig } from '../types/event';

interface EnvelopeIntroProps {
  config: EventConfig;
  guestName: string;
  isOpen: boolean;
  onOpen: (withMusic: boolean) => void;
}

export function EnvelopeIntro({ config, guestName, isOpen, onOpen }: EnvelopeIntroProps) {
  const [opening, setOpening] = useState(false);
  const [enableSound, setEnableSound] = useState(true);

  const recipient = guestName || config.envelope.recipientDefault;

  const handleTriggerOpen = () => {
    if (opening) return;
    setOpening(true);
    window.setTimeout(() => {
      onOpen(enableSound && config.music.enabled);
    }, 850);
  };

  return (
    <AnimatePresence>
      {!isOpen && (
        <motion.div
          key="envelope-overlay"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-bg)] paper-grain p-4 sm:p-6 overflow-hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Event Invitation Envelope"
        >
          {/* Ambient radial glow */}
          <div
            className="pointer-events-none absolute inset-0 opacity-60"
            style={{
              background:
                'radial-gradient(circle at 50% 42%, var(--color-accent-soft) 0%, transparent 62%)',
            }}
          />

          <div className="relative z-10 w-full max-w-lg flex flex-col items-center">
            {/* Personal greeting */}
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: opening ? 0 : 1, y: opening ? -10 : 0 }}
              transition={{ duration: 0.5 }}
              className="mb-6 text-xs tracking-[0.28em] uppercase text-[var(--color-muted)] text-center"
            >
              For {recipient}
            </motion.p>

            {/* Tactile Envelope Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{
                opacity: 1,
                scale: opening ? 1.04 : 1,
                y: opening ? 24 : 0,
              }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full aspect-[4/3] max-w-[460px] rounded-xl shadow-[0_25px_70px_-15px_rgba(0,0,0,0.22)] border border-[var(--color-border)] bg-[var(--color-envelope)] overflow-hidden"
            >
              {/* Inner Invitation Card rising up on open */}
              <motion.div
                initial={{ y: '24%' }}
                animate={{ y: opening ? '-12%' : '18%' }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-x-6 top-6 bottom-6 rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] shadow-md flex flex-col items-center justify-center px-6 text-center"
              >
                <span className="text-[10px] tracking-[0.3em] uppercase text-[var(--color-accent)] mb-2">
                  {config.envelope.headline}
                </span>
                <h1 className="font-serif-display text-2xl sm:text-3xl font-medium text-[var(--color-ink)] leading-tight">
                  {config.hero.secondaryName
                    ? `${config.hero.primaryName} ${config.hero.connector || '&'} ${config.hero.secondaryName}`
                    : config.hero.primaryName}
                </h1>
                <p className="mt-2 text-xs sm:text-sm text-[var(--color-muted)] max-w-xs leading-relaxed">
                  {config.envelope.subline}
                </p>
                <div className="mt-4 h-px w-12 bg-[var(--color-accent)]/40" />
                <p className="mt-3 text-[11px] tracking-[0.2em] uppercase text-[var(--color-muted)]">
                  {config.hero.displayDate}
                </p>
              </motion.div>

              {/* Lower envelope pocket triangles */}
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  clipPath: 'polygon(0 38%, 50% 66%, 100% 38%, 100% 100%, 0 100%)',
                  backgroundColor: 'var(--color-envelope)',
                  filter: 'brightness(0.98)',
                }}
              />
              <div
                className="pointer-events-none absolute inset-0 opacity-35"
                style={{
                  clipPath: 'polygon(0 38%, 50% 66%, 100% 38%, 100% 40%, 50% 68%, 0 40%)',
                  backgroundColor: 'var(--color-ink)',
                }}
              />

              {/* Top Flap */}
              <motion.div
                initial={{ rotateX: 0 }}
                animate={{ rotateX: opening ? -160 : 0 }}
                transition={{ duration: 0.65, ease: [0.4, 0, 0.2, 1] }}
                style={{
                  transformOrigin: 'top center',
                  clipPath: 'polygon(0 0, 100% 0, 50% 56%)',
                  backgroundColor: 'var(--color-envelope-flap)',
                }}
                className="pointer-events-none absolute inset-0 shadow-sm"
              />

              {/* Wax Seal Trigger Button */}
              <motion.button
                type="button"
                onClick={handleTriggerOpen}
                whileHover={{ scale: 1.07 }}
                whileTap={{ scale: 0.96 }}
                animate={{
                  opacity: opening ? 0 : 1,
                  scale: opening ? 0.6 : 1,
                }}
                transition={{ duration: 0.3 }}
                className="absolute left-1/2 top-[53%] -translate-x-1/2 -translate-y-1/2 z-20 flex h-20 w-20 sm:h-22 sm:w-22 items-center justify-center rounded-full shadow-[0_10px_25px_rgba(0,0,0,0.28)] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[var(--color-accent)]"
                style={{
                  background:
                    'radial-gradient(circle at 32% 30%, color-mix(in srgb, var(--color-seal) 80%, white 20%), var(--color-seal) 68%, color-mix(in srgb, var(--color-seal) 75%, black 25%))',
                }}
                aria-label={config.envelope.buttonLabel}
              >
                <span className="flex h-[84%] w-[84%] items-center justify-center rounded-full border border-white/30 font-serif-display text-sm sm:text-base tracking-[0.14em] text-white/95 select-none">
                  {config.envelope.sealMonogram}
                </span>
              </motion.button>
            </motion.div>

            {/* Action controls below envelope */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: opening ? 0 : 1, y: 0 }}
              transition={{ delay: 0.15, duration: 0.5 }}
              className="mt-8 flex flex-col items-center gap-4"
            >
              <button
                type="button"
                onClick={handleTriggerOpen}
                className="group inline-flex items-center gap-2.5 rounded-full bg-[var(--color-ink)] px-7 py-3 text-xs font-medium tracking-[0.2em] uppercase text-[var(--color-bg)] transition-all hover:bg-[var(--color-accent)] hover:text-white cursor-pointer shadow-lg"
              >
                <Sparkles className="h-3.5 w-3.5 transition-transform group-hover:rotate-12" />
                {config.envelope.buttonLabel}
              </button>

              <div className="flex items-center gap-5 text-xs text-[var(--color-muted)]">
                {config.music.enabled && (
                  <button
                    type="button"
                    onClick={() => setEnableSound((s) => !s)}
                    className="inline-flex items-center gap-1.5 hover:text-[var(--color-ink)] transition-colors cursor-pointer"
                  >
                    {enableSound ? (
                      <Volume2 className="h-3.5 w-3.5 text-[var(--color-accent)]" />
                    ) : (
                      <VolumeX className="h-3.5 w-3.5" />
                    )}
                    <span>{enableSound ? 'Ambient music on' : 'Open silently'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onOpen(false)}
                  className="underline underline-offset-4 hover:text-[var(--color-ink)] transition-colors cursor-pointer"
                >
                  Skip intro
                </button>
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

