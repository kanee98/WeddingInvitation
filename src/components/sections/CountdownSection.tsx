import { useState } from 'react';
import { motion } from 'motion/react';
import { Layers, Sparkles } from 'lucide-react';
import { useCountdown } from '../../hooks/useCountdown';
import type { InvitationContent, InvitationTemplateConfig } from '../../types/invitation';

interface CountdownSectionProps {
  template: InvitationTemplateConfig;
  content: InvitationContent;
}

export function CountdownSection({ template, content }: CountdownSectionProps) {
  const countdown = useCountdown(content.dateISO);
  const [revealedBoxes, setRevealedBoxes] = useState<Record<number, boolean>>({
    0: false,
    1: false,
    2: false,
  });
  const [popUpExpanded, setPopUpExpanded] = useState(true);

  const dateObj = new Date(content.dateISO);
  const luckyParts = [
    {
      label: 'Day',
      value: Number.isNaN(dateObj.getTime())
        ? '14'
        : String(dateObj.getDate()).padStart(2, '0'),
    },
    {
      label: 'Month',
      value: Number.isNaN(dateObj.getTime())
        ? 'AUG'
        : dateObj.toLocaleString('en-US', { month: 'short' }).toUpperCase(),
    },
    {
      label: 'Year',
      value: Number.isNaN(dateObj.getTime()) ? '2027' : String(dateObj.getFullYear()),
    },
  ];

  const units = [
    { label: 'Days', value: countdown.days },
    { label: 'Hours', value: countdown.hours },
    { label: 'Minutes', value: countdown.minutes },
    { label: 'Seconds', value: countdown.seconds },
  ];

  return (
    <section data-reveal="section" className="relative px-5 py-8 text-center">
      {/* Interactive Lucky Day Save-the-Date Card (`lucky-day`) */}
      {template.features.interactiveDate && (
        <div
          className="mx-auto mb-7 max-w-[350px] rounded-2xl border p-5 shadow-sm"
          style={{
            borderColor: 'var(--inv-border)',
            backgroundColor: 'var(--inv-surface)',
          }}
        >
          <p
            className="text-[10px] font-semibold uppercase tracking-[0.26em]"
            style={{ color: 'var(--inv-accent)' }}
          >
            Interactive Save The Date · Tap Cards To Reveal
          </p>
          <div className="mt-3.5 grid grid-cols-3 gap-2.5">
            {luckyParts.map((part, idx) => {
              const isOpen = revealedBoxes[idx];
              return (
                <motion.button
                  key={part.label}
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setRevealedBoxes((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                  className="relative flex h-22 flex-col items-center justify-center overflow-hidden rounded-xl border transition"
                  style={{
                    borderColor: template.palette.accent,
                    backgroundColor: isOpen
                      ? 'var(--inv-surface-alt)'
                      : template.palette.accent,
                    color: isOpen
                      ? 'var(--inv-ink)'
                      : template.palette.mode === 'dark'
                        ? '#15151A'
                        : '#FFFDF9',
                  }}
                >
                  {isOpen ? (
                    <>
                      <span
                        className="text-2xl font-semibold tracking-wider"
                        style={{ fontFamily: 'var(--font-display)' }}
                      >
                        {part.value}
                      </span>
                      <span className="mt-0.5 text-[9px] uppercase tracking-[0.22em] opacity-75">
                        {part.label}
                      </span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4 opacity-90" />
                      <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.2em]">
                        Tap {part.label}
                      </span>
                    </>
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>
      )}

      {/* 3D Layered Pop-Up Architectural Keepsake (`colombo-pop-up`) */}
      {template.features.popUpCard && (
        <div className="mx-auto mb-7 max-w-[350px] [perspective:900px]">
          <motion.div
            animate={{
              rotateX: popUpExpanded ? 8 : 0,
              rotateY: popUpExpanded ? -6 : 0,
            }}
            transition={{ type: 'spring', stiffness: 200, damping: 24 }}
            style={{
              transformStyle: 'preserve-3d',
              borderColor: template.palette.accent,
              backgroundColor: 'var(--inv-surface)',
            }}
            className="relative rounded-2xl border p-5 shadow-lg"
          >
            <div className="flex items-center justify-between">
              <span
                className="text-[10px] font-semibold uppercase tracking-[0.24em]"
                style={{ color: 'var(--inv-accent)' }}
              >
                Colombo Keepsake Pop-Up
              </span>
              <button
                type="button"
                onClick={() => setPopUpExpanded((prev) => !prev)}
                className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.16em]"
                style={{ borderColor: 'var(--inv-border)', color: 'var(--inv-ink)' }}
              >
                <Layers className="h-3 w-3" />
                {popUpExpanded ? 'Fold Flat' : 'Pop Out'}
              </button>
            </div>
            <div
              className="mt-4 rounded-xl border px-4 py-4 transition-transform duration-500"
              style={{
                borderColor: 'var(--inv-border)',
                backgroundColor: 'var(--inv-surface-alt)',
                transform: popUpExpanded ? 'translateZ(26px)' : 'translateZ(0px)',
              }}
            >
              <p
                className="text-xs uppercase tracking-[0.26em]"
                style={{ color: 'var(--inv-accent)', fontFamily: 'var(--font-display)' }}
              >
                Galle Face · Lotus Horizon
              </p>
              <p
                className="mt-1 text-lg"
                style={{ color: 'var(--inv-ink)', fontFamily: 'var(--font-serif)' }}
              >
                {content.venueSummary}
              </p>
            </div>
          </motion.div>
        </div>
      )}

      {/* Live Countdown Grid */}
      <p
        className="text-[10px] font-semibold uppercase tracking-[0.3em]"
        style={{ color: 'var(--inv-muted)' }}
      >
        Counting Every Moment
      </p>

      <div className="mx-auto mt-3.5 grid max-w-[345px] grid-cols-4 gap-2.5">
        {units.map((unit) => (
          <div
            key={unit.label}
            className="rounded-2xl border px-2 py-3.5 shadow-2xs"
            style={{
              borderColor: 'var(--inv-border)',
              backgroundColor: 'var(--inv-surface)',
            }}
          >
            <div
              className="text-2xl font-normal tracking-wider tabular-nums"
              style={{ color: 'var(--inv-accent)', fontFamily: 'var(--font-display)' }}
            >
              {String(unit.value).padStart(2, '0')}
            </div>
            <div
              className="mt-1 text-[9px] font-semibold uppercase tracking-[0.2em]"
              style={{ color: 'var(--inv-muted)' }}
            >
              {unit.label}
            </div>
          </div>
        ))}
      </div>

      {/* Editorial / Sacred Verse Quote */}
      {content.quote && (
        <blockquote
          data-parallax="mid"
          className="mx-auto mt-7 max-w-[335px] rounded-2xl border px-5 py-4"
          style={{
            borderColor: 'var(--inv-border)',
            backgroundColor: 'var(--inv-surface-alt)',
          }}
        >
          <p
            className="text-[15px] italic leading-relaxed"
            style={{ color: 'var(--inv-ink)', fontFamily: 'var(--font-serif)' }}
          >
            &ldquo;{content.quote}&rdquo;
          </p>
          {content.quoteSource && (
            <footer
              className="mt-2 text-[10px] font-semibold uppercase tracking-[0.24em]"
              style={{ color: 'var(--inv-accent)' }}
            >
              — {content.quoteSource}
            </footer>
          )}
        </blockquote>
      )}
    </section>
  );
}
