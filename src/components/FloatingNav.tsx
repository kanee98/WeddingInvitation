import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { Volume2, VolumeX } from 'lucide-react';
import type { EventConfig } from '../types/event';

interface FloatingNavProps {
  config: EventConfig;
  isMusicPlaying: boolean;
  onToggleMusic: () => void;
}

/**
 * Replaces a conventional website navbar with a whisper-quiet floating stationery dock
 * and a delicate gold reading-progress hairline along the top edge.
 * Zero builder or preset buttons are ever shown to guests.
 */
export function FloatingNav({ config, isMusicPlaying, onToggleMusic }: FloatingNavProps) {
  const [visible, setVisible] = useState(false);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 28, restDelta: 0.001 });

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > window.innerHeight * 0.45);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const items = [
    config.story.enabled
      ? { href: '#story', label: config.eventType === 'birthday' ? 'Chapter' : 'Story' }
      : null,
    config.schedule.enabled ? { href: '#schedule', label: 'Itinerary' } : null,
    config.venue.enabled ? { href: '#venue', label: 'Venue' } : null,
    config.gallery.enabled ? { href: '#gallery', label: 'Moments' } : null,
  ].filter(Boolean) as Array<{ href: string; label: string }>;

  return (
    <>
      {/* Delicate gold reading thread at very top */}
      <motion.div
        style={{ scaleX, transformOrigin: '0% 50%' }}
        className="fixed top-0 left-0 right-0 z-40 h-[2px] bg-[var(--color-accent)]"
      />

      {/* Discreet top-right ambient sound pill while on hero (before floating dock appears) */}
      <AnimatePresence>
        {!visible && config.music.enabled && (
          <motion.button
            key="hero-audio-btn"
            type="button"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            onClick={onToggleMusic}
            aria-label={isMusicPlaying ? 'Pause music' : 'Play music'}
            className="fixed top-6 right-6 z-30 flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-black/25 backdrop-blur-md text-white hover:bg-white/20 transition-colors cursor-pointer"
          >
            {isMusicPlaying ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 opacity-75" />}
          </motion.button>
        )}
      </AnimatePresence>

      {/* Whisper-quiet bottom floating stationery pill */}
      <AnimatePresence>
        {visible && (
          <motion.nav
            key="floating-dock"
            aria-label="Invitation sections"
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 28 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 flex items-center gap-1 sm:gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)]/92 backdrop-blur-xl px-2.5 py-1.5 shadow-[0_18px_45px_-12px_rgba(0,0,0,0.28)] max-w-[94vw]"
          >
            <a
              href="#top"
              className="hidden sm:inline-flex items-center px-3 py-1.5 font-serif-display text-sm tracking-[0.14em] text-[var(--color-ink)] hover:text-[var(--color-accent)] transition-colors"
            >
              {config.footer.monogram}
            </a>

            <span className="hidden sm:block h-3.5 w-px bg-[var(--color-border)]" />

            <div className="flex items-center gap-0.5 sm:gap-1 overflow-x-auto no-scrollbar">
              {items.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="px-2.5 sm:px-3 py-1.5 text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-[var(--color-muted)] hover:text-[var(--color-ink)] transition-colors whitespace-nowrap"
                >
                  {item.label}
                </a>
              ))}
            </div>

            {config.rsvp.enabled && (
              <a
                href="#rsvp"
                className="ml-1 inline-flex items-center rounded-full bg-[var(--color-ink)] px-4 py-1.5 text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--color-bg)] hover:bg-[var(--color-accent)] hover:text-white transition-colors shrink-0"
              >
                RSVP
              </a>
            )}

            {config.music.enabled && (
              <button
                type="button"
                onClick={onToggleMusic}
                aria-label={isMusicPlaying ? 'Pause music' : 'Play music'}
                title={`${config.music.trackTitle} — ${config.music.artist}`}
                className="ml-0.5 flex h-8 w-8 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface-alt)] text-[var(--color-accent)] hover:border-[var(--color-accent)] transition-colors cursor-pointer shrink-0"
              >
                {isMusicPlaying ? (
                  <Volume2 className="h-3.5 w-3.5" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5 text-[var(--color-muted)]" />
                )}
              </button>
            )}
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}

