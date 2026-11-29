import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Camera, Heart } from 'lucide-react';
import type { InvitationContent, InvitationTemplateConfig } from '../../types/invitation';

interface StoryTimelineProps {
  template: InvitationTemplateConfig;
  content: InvitationContent;
}

export function StoryTimeline({ template, content }: StoryTimelineProps) {
  const [stripPrinted, setStripPrinted] = useState(true);

  if (content.storyMilestones.length === 0) return null;

  return (
    <section data-reveal="section" className="relative px-5 py-8">
      <div className="text-center">
        <p
          className="text-[10px] font-semibold uppercase tracking-[0.3em]"
          style={{ color: 'var(--inv-accent)' }}
        >
          Our Journey
        </p>
        <h3
          className="mt-1.5 text-2xl font-normal"
          style={{ color: 'var(--inv-ink)', fontFamily: 'var(--font-display)' }}
        >
          Chapters of Love
        </h3>
        <p
          className="mx-auto mt-2 max-w-[325px] text-sm leading-relaxed"
          style={{ color: 'var(--inv-muted)', fontFamily: 'var(--font-serif)' }}
        >
          {content.storyLead}
        </p>
      </div>

      {/* Noir Photobooth Interactive 3-Frame Strip (`noir-photobooth`) */}
      {template.features.photoboothStrip && (
        <div
          className="mx-auto mt-6 max-w-[330px] rounded-2xl border p-4 text-center"
          style={{
            borderColor: 'var(--inv-border)',
            backgroundColor: 'var(--inv-surface)',
          }}
        >
          <div className="flex items-center justify-between">
            <span
              className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.22em]"
              style={{ color: 'var(--inv-accent)' }}
            >
              <Camera className="h-3.5 w-3.5" /> Analog Booth Strip
            </span>
            <button
              type="button"
              onClick={() => {
                setStripPrinted(false);
                window.setTimeout(() => setStripPrinted(true), 120);
              }}
              className="rounded-full border px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.18em]"
              style={{ borderColor: 'var(--inv-border)', color: 'var(--inv-ink)' }}
            >
              Re-Print Strip
            </button>
          </div>

          {/* Darkroom Slot */}
          <div className="mx-auto mt-3 h-2 w-48 rounded-full bg-black/80 shadow-inner" />

          <AnimatePresence mode="wait">
            {stripPrinted && (
              <motion.div
                key="strip"
                initial={{ y: -90, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 20, opacity: 0 }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                className="mx-auto mt-1 w-48 space-y-2 rounded-b-md bg-[#FAF8F5] p-2.5 text-[#141414] shadow-xl"
              >
                {content.storyMilestones.slice(0, 3).map((m, idx) => (
                  <div key={m.id} className="overflow-hidden border border-black/15 bg-black">
                    <img
                      src={m.image}
                      alt={m.title}
                      className="h-28 w-full object-cover grayscale contrast-125"
                    />
                    <p className="bg-[#FAF8F5] py-1 text-[9px] font-semibold tracking-[0.18em] uppercase">
                      0{idx + 1} · {m.year}
                    </p>
                  </div>
                ))}
                <p
                  className="pt-0.5 text-sm"
                  style={{ fontFamily: 'var(--font-script)' }}
                >
                  {content.brideName} &amp; {content.groomName}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Editorial Vertical Milestone Timeline */}
      <div className="relative mx-auto mt-6 max-w-[345px] space-y-4">
        <div
          aria-hidden="true"
          className="absolute top-4 bottom-4 left-4 w-px"
          style={{ backgroundColor: 'var(--inv-border)' }}
        />

        {content.storyMilestones.map((milestone) => (
          <article
            key={milestone.id}
            className="relative pl-10"
          >
            <span
              className="absolute top-4 left-2 flex h-4 w-4 items-center justify-center rounded-full border"
              style={{
                borderColor: template.palette.accent,
                backgroundColor: 'var(--inv-canvas)',
              }}
            >
              <Heart className="h-2 w-2" style={{ color: template.palette.accent }} />
            </span>

            <div
              className="overflow-hidden rounded-2xl border shadow-2xs"
              style={{
                borderColor: 'var(--inv-border)',
                backgroundColor: 'var(--inv-surface)',
              }}
            >
              <div className="aspect-[16/10] w-full overflow-hidden">
                <img
                  src={milestone.image}
                  alt={milestone.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                />
              </div>
              <div className="p-4">
                <span
                  className="inline-block rounded-full px-2.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.22em]"
                  style={{
                    backgroundColor: 'var(--inv-surface-alt)',
                    color: 'var(--inv-accent)',
                  }}
                >
                  {milestone.year}
                </span>
                <h4
                  className="mt-1.5 text-base font-medium"
                  style={{ color: 'var(--inv-ink)', fontFamily: 'var(--font-display)' }}
                >
                  {milestone.title}
                </h4>
                <p
                  className="mt-1 text-xs leading-relaxed"
                  style={{ color: 'var(--inv-muted)', fontFamily: 'var(--font-serif)' }}
                >
                  {milestone.caption}
                </p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
