import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimatePresence, motion } from 'motion/react';
import { ExternalLink, LockOpen, MapPin, Navigation, Volume2, VolumeX, X } from 'lucide-react';
import type {
  GuestContext,
  InvitationContent,
  InvitationEventItem,
  InvitationTemplateConfig,
} from '../types/invitation';
import { buildTemplateCssVars } from '../utils/themeVars';
import { CoverGate } from './gates/CoverGate';
import { CountdownSection } from './sections/CountdownSection';
import { DressCodeSection } from './sections/DressCodeSection';
import { EventsTimeline } from './sections/EventsTimeline';
import { GallerySection } from './sections/GallerySection';
import { HeroCouple } from './sections/HeroCouple';
import { RsvpSection } from './sections/RsvpSection';
import { SeatFinderSection } from './sections/SeatFinderSection';
import { StoryTimeline } from './sections/StoryTimeline';

gsap.registerPlugin(ScrollTrigger);

interface InvitationEngineProps {
  template: InvitationTemplateConfig;
  content: InvitationContent;
  guest: GuestContext;
  slug?: string;
  gateOpen: boolean;
  onUnlockGate: (playAudio: boolean) => void;
  onReplayGate?: () => void;
  musicPlaying: boolean;
  musicEnabled: boolean;
  onToggleMusic: () => void;
  contained?: boolean;
}

export function InvitationEngine({
  template,
  content,
  guest,
  slug = 'main',
  gateOpen,
  onUnlockGate,
  onReplayGate,
  musicPlaying,
  musicEnabled,
  onToggleMusic,
  contained = false,
}: InvitationEngineProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [rsvpSheetOpen, setRsvpSheetOpen] = useState(false);
  const [activeMapEvent, setActiveMapEvent] = useState<InvitationEventItem | null>(null);

  const cssVars = buildTemplateCssVars(template);
  const isDark = template.palette.mode === 'dark';

  // Reset drawers when switching templates
  useEffect(() => {
    setRsvpSheetOpen(false);
    setActiveMapEvent(null);
  }, [template.id]);

  // GSAP + ScrollTrigger storytelling & multi-plane parallax inside gsap.context()
  useLayoutEffect(() => {
    const root = cardRef.current;
    if (!root || contained || !gateOpen) return;

    const ctx = gsap.context(() => {
      // Multi-layer scrub: 1.2 parallax
      gsap.utils.toArray<HTMLElement>('[data-parallax="bg"]').forEach((el) => {
        gsap.fromTo(
          el,
          { yPercent: -6 },
          {
            yPercent: 12,
            ease: 'none',
            scrollTrigger: {
              trigger: el.parentElement ?? el,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1.2,
            },
          }
        );
      });

      gsap.utils.toArray<HTMLElement>('[data-parallax="mid"]').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 14 },
          {
            y: -14,
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1.2,
            },
          }
        );
      });

      gsap.utils.toArray<HTMLElement>('[data-parallax="fg"]').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 0 },
          {
            y: -34,
            ease: 'none',
            scrollTrigger: {
              trigger: el.parentElement ?? el,
              start: 'top top',
              end: 'bottom top',
              scrub: 1.2,
            },
          }
        );
      });

      // Staggered section reveals
      gsap.utils.toArray<HTMLElement>('[data-reveal="section"]').forEach((section) => {
        gsap.fromTo(
          section,
          { autoAlpha: 0, y: 26 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.82,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: section,
              start: 'top 91%',
              toggleActions: 'play none none none',
            },
          }
        );
      });
    }, root);

    const refreshTimer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 180);

    return () => {
      window.clearTimeout(refreshTimer);
      ctx.revert();
    };
  }, [template.id, gateOpen, contained]);

  const openPrimaryVenueMap = () => {
    const primary = content.events[0] ?? {
      id: 'primary-venue',
      label: content.eyebrow,
      time: content.displayTime,
      date: content.displayDate,
      venueName: content.venueSummary,
      address: content.venueAddress,
      description: content.invitationProse,
      mapQuery: content.mapQuery,
    };
    setActiveMapEvent(primary);
  };

  const isCompanion = template.archetype === 'companion';
  const isSaveTheDate = template.archetype === 'save-the-date';

  return (
    <div
      style={cssVars}
      className={
        contained
          ? 'relative min-h-full w-full overflow-x-hidden'
          : 'relative min-h-screen w-full overflow-x-hidden'
      }
    >
      {/* Desktop Ambient Blurred Stage Backdrop (>= 480px) */}
      {!contained && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-10 hidden min-[480px]:block"
          style={{
            backgroundColor: template.palette.backdrop,
            backgroundImage: `
              radial-gradient(circle at 20% 18%, ${template.palette.accent}33 0%, transparent 48%),
              radial-gradient(circle at 82% 80%, ${template.palette.canvas}26 0%, transparent 52%)
            `,
          }}
        >
          <div
            className="absolute inset-0 scale-110 bg-cover bg-center opacity-20 blur-3xl"
            style={{ backgroundImage: `url(${content.heroImage})` }}
          />
        </div>
      )}

      {/* Mobile-First Luxury Card Shell: 100vw on <480px, 430px centered luxury card on >=480px */}
      <main
        ref={cardRef}
        style={{
          backgroundColor: 'var(--inv-canvas)',
          color: 'var(--inv-ink)',
          fontFamily: 'var(--font-sans)',
        }}
        className={
          contained
            ? 'relative mx-auto min-h-full w-full overflow-x-hidden pb-16'
            : 'relative mx-auto min-h-screen w-full overflow-x-hidden pb-24 min-[480px]:max-w-[430px] min-[480px]:shadow-[0_25px_70px_-15px_rgba(0,0,0,0.45)]'
        }
      >
        {/* Layered Paper / Silk / Velvet Texture */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-0 bg-repeat ${
            isDark ? 'opacity-30 mix-blend-soft-light' : 'opacity-45 mix-blend-multiply'
          }`}
          style={{
            backgroundImage: `url(${template.ornaments.paperTexture})`,
            backgroundSize: '360px 360px',
          }}
        />

        {/* Hairline Luxury Inner Stationery Frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2.5 z-20 rounded-xl border"
          style={{ borderColor: 'var(--inv-border)' }}
        />

        {/* Top Floating Controls Inside Card (Audio Pill + Replay Gate) */}
        {gateOpen && (
          <div className="sticky top-3 z-30 flex items-center justify-between px-5 pt-1 pointer-events-none">
            {template.gate !== 'direct-scroll' && onReplayGate ? (
              <button
                type="button"
                onClick={onReplayGate}
                className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.2em] shadow-xs backdrop-blur-md transition hover:opacity-90"
                style={{
                  borderColor: 'var(--inv-border)',
                  backgroundColor: isDark ? 'rgba(15, 18, 26, 0.76)' : 'rgba(255, 253, 249, 0.85)',
                  color: 'var(--inv-ink)',
                }}
              >
                <LockOpen className="h-3 w-3" style={{ color: 'var(--inv-accent)' }} />
                Cover
              </button>
            ) : (
              <span />
            )}

            {musicEnabled && template.features.music && (
              <button
                type="button"
                onClick={onToggleMusic}
                aria-label={musicPlaying ? 'Pause background music' : 'Play background music'}
                className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.2em] shadow-xs backdrop-blur-md transition hover:opacity-90"
                style={{
                  borderColor: 'var(--inv-border)',
                  backgroundColor: isDark ? 'rgba(15, 18, 26, 0.76)' : 'rgba(255, 253, 249, 0.85)',
                  color: 'var(--inv-ink)',
                }}
              >
                {musicPlaying ? (
                  <>
                    <Volume2 className="h-3.5 w-3.5" style={{ color: 'var(--inv-accent)' }} />
                    <span>Sound On</span>
                  </>
                ) : (
                  <>
                    <VolumeX className="h-3.5 w-3.5 opacity-70" />
                    <span>Muted</span>
                  </>
                )}
              </button>
            )}
          </div>
        )}

        {/* 3D Opening Gate Overlay */}
        <CoverGate
          template={template}
          content={content}
          guest={guest}
          isOpen={gateOpen}
          musicEnabled={musicEnabled && template.features.music}
          contained={contained}
          onUnlock={onUnlockGate}
        />

        {/* Invitation Storytelling Sections */}
        <div className="relative z-10">
          <HeroCouple
            template={template}
            content={content}
            guest={guest}
            onOpenRsvp={() => setRsvpSheetOpen(true)}
            onOpenMap={openPrimaryVenueMap}
          />

          {isCompanion ? (
            <>
              <SeatFinderSection template={template} content={content} guest={guest} />
              <EventsTimeline
                template={template}
                content={content}
                onSelectEventMap={(ev) => setActiveMapEvent(ev)}
              />
              <DressCodeSection template={template} content={content} />
              <RsvpSection template={template} content={content} guest={guest} slug={slug} />
            </>
          ) : isSaveTheDate ? (
            <>
              <CountdownSection template={template} content={content} />
              <EventsTimeline
                template={template}
                content={content}
                onSelectEventMap={(ev) => setActiveMapEvent(ev)}
              />
              <GallerySection template={template} content={content} />
              <RsvpSection template={template} content={content} guest={guest} slug={slug} />
            </>
          ) : (
            <>
              <CountdownSection template={template} content={content} />
              <StoryTimeline template={template} content={content} />
              <EventsTimeline
                template={template}
                content={content}
                onSelectEventMap={(ev) => setActiveMapEvent(ev)}
              />
              <DressCodeSection template={template} content={content} />
              {template.features.seatFinder && (
                <SeatFinderSection template={template} content={content} guest={guest} />
              )}
              <GallerySection template={template} content={content} />
              <RsvpSection template={template} content={content} guest={guest} slug={slug} />
            </>
          )}

          {/* Luxury Stationery Colophon Footer */}
          <footer className="relative overflow-hidden px-6 pt-6 pb-12 text-center">
            {template.ornaments.floralCorner && (
              <>
                <img
                  src={template.ornaments.floralCorner}
                  alt=""
                  aria-hidden="true"
                  className={`pointer-events-none absolute -bottom-3 -left-3 w-24 -scale-y-100 select-none object-contain ${
                    isDark ? 'opacity-60' : 'opacity-80 mix-blend-multiply'
                  }`}
                  style={{ filter: template.ornaments.cornerFilter }}
                />
                <img
                  src={template.ornaments.floralCorner}
                  alt=""
                  aria-hidden="true"
                  className={`pointer-events-none absolute -right-3 -bottom-3 w-24 -scale-x-100 -scale-y-100 select-none object-contain ${
                    isDark ? 'opacity-60' : 'opacity-80 mix-blend-multiply'
                  }`}
                  style={{ filter: template.ornaments.cornerFilter }}
                />
              </>
            )}

            <div className="mx-auto mb-3 flex justify-center">
              <img
                src={template.ornaments.dividerCrest}
                alt=""
                aria-hidden="true"
                className="h-5 w-36 object-contain opacity-85"
              />
            </div>

            <p
              className="text-2xl"
              style={{ color: 'var(--inv-accent)', fontFamily: 'var(--font-script)' }}
            >
              {content.brideName} {content.connector} {content.groomName}
            </p>

            <p
              className="mx-auto mt-2 max-w-[290px] text-xs leading-relaxed"
              style={{ color: 'var(--inv-muted)', fontFamily: 'var(--font-serif)' }}
            >
              {content.closingBlessing}
            </p>

            {content.hashtag && (
              <p
                className="mt-3 text-[10px] font-semibold tracking-[0.22em] uppercase"
                style={{ color: 'var(--inv-accent)' }}
              >
                {content.hashtag}
              </p>
            )}

            <p
              className="mt-6 text-[9px] uppercase tracking-[0.28em] opacity-60"
              style={{ color: 'var(--inv-muted)' }}
            >
              Crafted by Fusion Labz · Bespoke Digital Suites
            </p>
          </footer>
        </div>
      </main>

      {/* Interactive RSVP Slide-Up Drawer */}
      <AnimatePresence>
        {rsvpSheetOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setRsvpSheetOpen(false)}
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 p-0 backdrop-blur-xs min-[480px]:items-center min-[480px]:p-4"
          >
            <motion.div
              initial={{ y: 64, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 64, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 290, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                ...cssVars,
                backgroundColor: 'var(--inv-canvas)',
                borderColor: 'var(--inv-border)',
              }}
              className="relative max-h-[88vh] w-full max-w-[420px] overflow-y-auto rounded-t-3xl border p-4 shadow-2xl min-[480px]:rounded-3xl"
            >
              <div className="flex items-center justify-between px-2 pt-1 pb-2">
                <span
                  className="text-[10px] font-semibold uppercase tracking-[0.24em]"
                  style={{ color: 'var(--inv-accent)' }}
                >
                  {content.brideName} &amp; {content.groomName} · RSVP
                </span>
                <button
                  type="button"
                  onClick={() => setRsvpSheetOpen(false)}
                  aria-label="Close RSVP drawer"
                  className="rounded-full border p-1.5"
                  style={{ borderColor: 'var(--inv-border)', color: 'var(--inv-ink)' }}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <RsvpSection
                template={template}
                content={content}
                guest={guest}
                slug={slug}
                compact
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Interactive Venue Map Sheet */}
      <AnimatePresence>
        {activeMapEvent && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveMapEvent(null)}
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 p-0 backdrop-blur-xs min-[480px]:items-center min-[480px]:p-4"
          >
            <motion.div
              initial={{ y: 64, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 64, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 290, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                ...cssVars,
                backgroundColor: 'var(--inv-surface)',
                borderColor: 'var(--inv-border)',
                color: 'var(--inv-ink)',
              }}
              className="w-full max-w-[420px] overflow-hidden rounded-t-3xl border p-5 shadow-2xl min-[480px]:rounded-3xl"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p
                    className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.24em]"
                    style={{ color: 'var(--inv-accent)' }}
                  >
                    <MapPin className="h-3 w-3" /> Venue &amp; Navigation
                  </p>
                  <h4
                    className="mt-1 text-lg"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {activeMapEvent.venueName}
                  </h4>
                  <p className="text-xs" style={{ color: 'var(--inv-muted)' }}>
                    {activeMapEvent.address}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveMapEvent(null)}
                  aria-label="Close venue map"
                  className="rounded-full border p-1.5"
                  style={{ borderColor: 'var(--inv-border)', color: 'var(--inv-ink)' }}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div
                className="mt-4 overflow-hidden rounded-2xl border"
                style={{ borderColor: 'var(--inv-border)' }}
              >
                <iframe
                  title={`Map to ${activeMapEvent.venueName}`}
                  src={`https://www.google.com/maps?q=${encodeURIComponent(activeMapEvent.mapQuery)}&output=embed`}
                  className="h-56 w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>

              <div className="mt-4 flex gap-2.5">
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(activeMapEvent.mapQuery)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.16em]"
                  style={{
                    backgroundColor: template.palette.accent,
                    color: isDark ? '#121318' : '#FFFDF9',
                  }}
                >
                  <Navigation className="h-3.5 w-3.5" />
                  Open in Google Maps
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
