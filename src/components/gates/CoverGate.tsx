import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BookOpen, Heart, LockOpen, Plane, Sparkles, Volume2, VolumeX } from 'lucide-react';
import type {
  GuestContext,
  InvitationContent,
  InvitationTemplateConfig,
} from '../../types/invitation';
import { formatDotDate, isDarkHex } from '../../utils/themeVars';

interface CoverGateProps {
  template: InvitationTemplateConfig;
  content: InvitationContent;
  guest: GuestContext;
  isOpen: boolean;
  musicEnabled: boolean;
  vernacular?: 'sinhala' | 'tamil' | null;
  onChangeVernacular?: (next: 'sinhala' | 'tamil' | null) => void;
  contained?: boolean;
  onUnlock: (playAudio: boolean) => void;
}

export function CoverGate({
  template,
  content,
  guest,
  isOpen,
  musicEnabled,
  vernacular,
  onChangeVernacular,
  contained = false,
  onUnlock,
}: CoverGateProps) {
  const [unlocking, setUnlocking] = useState(false);
  const [wantMusic, setWantMusic] = useState(true);
  const [flightProgress, setFlightProgress] = useState(0);

  useEffect(() => {
    if (isOpen || template.gate !== 'flight-radar') return;
    setFlightProgress(0);
    const start = performance.now();
    const duration = 2100;
    let raf = 0;
    const tick = (now: number) => {
      const pct = Math.min(100, Math.round(((now - start) / duration) * 100));
      setFlightProgress(pct);
      if (pct < 100) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isOpen, template.id, template.gate]);

  if (template.gate === 'direct-scroll' && isOpen) return null;

  const darkEnv = isDarkHex(template.palette.envelope);
  const gateInk = darkEnv ? '#FAF2E4' : template.palette.ink;
  const gateAccent = darkEnv ? template.palette.foilLight : template.palette.accent;
  const monogram =
    content.envelopeOverrides?.monogram?.trim() ||
    `${content.brideName.charAt(0)} & ${content.groomName.charAt(0)}`;
  const customHeadline = content.envelopeOverrides?.headline?.trim();
  const customButton = content.envelopeOverrides?.buttonLabel?.trim();
  const dotDate = formatDotDate(content.dateISO, content.displayDate);

  const triggerOpen = () => {
    if (unlocking) return;
    setUnlocking(true);
    window.setTimeout(() => {
      onUnlock(wantMusic && musicEnabled);
      window.setTimeout(() => setUnlocking(false), 320);
    }, 980);
  };

  const guestSalutation = guest.hasExplicitGuest && (
    <motion.p
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: unlocking ? 0 : 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 28, delay: 0.1 }}
      className="text-xl leading-snug"
      style={{ color: gateAccent, fontFamily: template.typography.script }}
    >
      Dear {guest.name}
    </motion.p>
  );

  return (
    <AnimatePresence>
      {!isOpen && (
        <motion.div
          key={`gate-${template.id}`}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.5, ease: 'easeOut' } }}
          className={`${
            contained ? 'absolute' : 'fixed'
          } inset-0 z-50 flex items-center justify-center overflow-hidden`}
          style={{
            backgroundColor: contained ? template.palette.canvas : template.palette.backdrop,
          }}
        >
          <div
            onClick={triggerOpen}
            role="button"
            tabIndex={0}
            aria-label={`Open invitation for ${content.brideName} and ${content.groomName}`}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                triggerOpen();
              }
            }}
            style={{
              perspective: '1500px',
              backgroundColor: template.palette.envelope,
            }}
            className={`relative w-full ${
              contained ? 'h-full' : 'h-[100dvh] min-[480px]:max-w-[430px]'
            } cursor-pointer overflow-hidden shadow-[0_25px_70px_-15px_rgba(0,0,0,0.55)] select-none`}
          >
            {/* Audio Toggle */}
            {musicEnabled && (
              <button
                type="button"
                aria-label={wantMusic ? 'Mute opening music' : 'Enable opening music'}
                onClick={(e) => {
                  e.stopPropagation();
                  setWantMusic((v) => !v);
                }}
                className="absolute top-4 right-4 z-50 flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition hover:scale-105 cursor-pointer"
                style={{
                  borderColor: darkEnv ? 'rgba(255,255,255,0.22)' : 'rgba(60,45,30,0.18)',
                  backgroundColor: darkEnv ? 'rgba(0,0,0,0.38)' : 'rgba(255,255,255,0.78)',
                  color: gateInk,
                }}
              >
                {wantMusic ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 opacity-60" />}
              </button>
            )}

            {/* 1. MANDALA WHEEL GATE (`mandala-lotus`) */}
            {template.gate === 'mandala-wheel' && (
              <div
                className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden px-6 text-center"
                style={{ backgroundColor: template.palette.canvas }}
              >
                <motion.img
                  src="/assets/themes/mandala-wheel.png"
                  alt=""
                  aria-hidden="true"
                  animate={{
                    rotate: unlocking ? 65 : 360,
                    scale: unlocking ? 1.24 : 1,
                    opacity: unlocking ? 0 : 0.36,
                  }}
                  transition={
                    unlocking
                      ? { duration: 0.85, ease: 'easeOut' }
                      : { duration: 90, repeat: Infinity, ease: 'linear' }
                  }
                  className="pointer-events-none absolute top-1/2 -right-[44%] h-[680px] w-[680px] -translate-y-1/2 object-contain"
                />

                <motion.div
                  animate={{ opacity: unlocking ? 0 : 1, y: unlocking ? -20 : 0 }}
                  transition={{ duration: 0.55 }}
                  className="relative z-20 flex flex-col items-center"
                >
                  <p
                    className="text-3xl font-medium tracking-wide"
                    style={{
                      color: template.palette.accent,
                      fontFamily:
                        vernacular === 'sinhala'
                          ? "'Noto Serif Sinhala', Georgia, serif"
                          : 'var(--font-script)',
                    }}
                  >
                    {vernacular === 'sinhala'
                      ? 'සාදර ඇරයුමයි !'
                      : customHeadline || 'Warmest Invitation!'}
                  </p>

                  <h1
                    className="mt-4 text-2xl font-normal tracking-wide"
                    style={{
                      color: template.palette.ink,
                      fontFamily:
                        vernacular === 'sinhala'
                          ? "'Noto Serif Sinhala', Georgia, serif"
                          : 'var(--font-display)',
                    }}
                  >
                    {content.brideName}{' '}
                    <span className="mx-1 text-lg opacity-80">
                      {vernacular === 'sinhala' ? 'සහ' : content.connector}
                    </span>{' '}
                    {content.groomName}
                  </h1>

                  {guestSalutation && <div className="mt-2">{guestSalutation}</div>}

                  <motion.span
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    className="mt-7 inline-flex items-center justify-center rounded-full px-9 py-3 text-sm font-medium text-white shadow-md"
                    style={{ backgroundColor: template.palette.accent }}
                  >
                    {vernacular === 'sinhala'
                      ? 'විවෘත කරන්න'
                      : customButton || 'Open Invitation'}
                  </motion.span>

                  {template.features.bilingual === 'sinhala' && onChangeVernacular && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="mt-4 inline-flex items-center rounded-full border bg-white/90 p-1 shadow-xs"
                      style={{ borderColor: 'rgba(154, 111, 33, 0.25)' }}
                    >
                      <button
                        type="button"
                        onClick={() => onChangeVernacular('sinhala')}
                        className="rounded-full px-3.5 py-1 text-xs font-semibold transition cursor-pointer"
                        style={
                          vernacular === 'sinhala'
                            ? { backgroundColor: template.palette.accent, color: '#FFFFFF' }
                            : { color: template.palette.accent }
                        }
                      >
                        සිං
                      </button>
                      <button
                        type="button"
                        onClick={() => onChangeVernacular(null)}
                        className="rounded-full px-3.5 py-1 text-xs font-semibold transition cursor-pointer"
                        style={
                          vernacular !== 'sinhala'
                            ? { backgroundColor: template.palette.accent, color: '#FFFFFF' }
                            : { color: template.palette.accent }
                        }
                      >
                        EN
                      </button>
                    </div>
                  )}
                </motion.div>
              </div>
            )}

            {/* 2. 3D HARDCOVER WEDDING ALBUM BOOK OPEN (`nilame-storybook`) */}
            {template.gate === 'book-cover' && (
              <div
                className="relative flex h-full w-full items-center justify-center p-6"
                style={{ backgroundColor: '#EDE2D2', perspective: '1600px' }}
              >
                {/* Inner Right Page Revealed Underneath */}
                <div
                  className="absolute inset-6 rounded-r-2xl rounded-l-md border p-6 flex flex-col items-center justify-center text-center shadow-inner"
                  style={{
                    backgroundColor: template.palette.surface,
                    borderColor: `${template.palette.accent}44`,
                  }}
                >
                  <p className="text-[10px] uppercase tracking-[0.28em]" style={{ color: template.palette.accent }}>
                    Chapter One
                  </p>
                  <p className="mt-2 text-2xl" style={{ fontFamily: 'var(--font-display)', color: template.palette.ink }}>
                    {content.brideName} {content.connector} {content.groomName}
                  </p>
                </div>

                {/* Hinged Hardcover Front Leaf Opening `rotateY(-120deg)` */}
                <motion.div
                  style={{
                    transformOrigin: '0% 50%',
                    transformStyle: 'preserve-3d',
                    backgroundColor: template.palette.envelope,
                    borderColor: `${template.palette.accent}66`,
                  }}
                  animate={{ rotateY: unlocking ? -125 : 0 }}
                  transition={{ duration: 0.95, ease: [0.32, 0.72, 0, 1] }}
                  className="relative z-20 flex h-full w-full flex-col items-center justify-between rounded-r-3xl rounded-l-md border-2 border-l-[10px] px-6 py-10 text-center shadow-[18px_20px_45px_rgba(45,30,15,0.28)]"
                >
                  <img
                    src="/assets/themes/kandyan-border.png"
                    alt=""
                    className="h-9 w-full object-contain opacity-90"
                  />

                  <div className="space-y-2">
                    <p className="text-[10px] uppercase tracking-[0.3em]" style={{ color: gateAccent }}>
                      {customHeadline || 'Heirloom Wedding Storybook'}
                    </p>
                    <h1
                      className="text-3xl leading-tight"
                      style={{ fontFamily: 'var(--font-display)', color: gateInk }}
                    >
                      {content.brideName}
                      <span
                        className="my-1 block text-2xl"
                        style={{ fontFamily: 'var(--font-script)', color: gateAccent }}
                      >
                        {content.connector}
                      </span>
                      {content.groomName}
                    </h1>
                    <p className="text-xs tracking-[0.24em]" style={{ color: gateInk }}>
                      {dotDate}
                    </p>
                  </div>

                  {/* Pearl-Heart Clasp */}
                  <motion.div
                    animate={{ scale: [1, 1.04, 1] }}
                    transition={{ duration: 3, repeat: Infinity }}
                    className="relative"
                  >
                    <img
                      src={template.ornaments.waxSeal}
                      alt="Pearl Heart Seal"
                      className="h-32 w-32 object-contain drop-shadow-xl"
                    />
                  </motion.div>

                  <div className="space-y-1.5">
                    {guestSalutation}
                    <p
                      className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.3em]"
                      style={{ color: gateInk }}
                    >
                      <BookOpen className="h-3.5 w-3.5" style={{ color: gateAccent }} />
                      {customButton || 'Tap To Open Storybook'}
                    </p>
                  </div>
                </motion.div>
              </div>
            )}

            {/* 3. FLIGHT RADAR GATE (`sky-journey`) */}
            {template.gate === 'flight-radar' && (
              <div
                className="relative flex h-full w-full flex-col items-center justify-center px-8 text-center"
                style={{
                  background: 'radial-gradient(circle at 50% 42%, #102348 0%, #071126 72%, #040A18 100%)',
                  color: '#F4F7FC',
                }}
              >
                <motion.div
                  animate={{ opacity: unlocking ? 0 : 1, scale: unlocking ? 1.12 : 1 }}
                  transition={{ duration: 0.7 }}
                  className="w-full max-w-[310px]"
                >
                  <p className="text-[10px] font-medium uppercase tracking-[0.34em] text-[#9EB4D8]">
                    {customHeadline || 'Flight To Forever · Colombo'}
                  </p>

                  <div className="mt-5 space-y-1">
                    <h1 className="text-4xl font-normal tracking-wide text-white" style={{ fontFamily: 'var(--font-serif)' }}>
                      {content.brideName}
                    </h1>
                    <p className="text-2xl text-[#D8A95B]" style={{ fontFamily: 'var(--font-script)' }}>
                      {content.connector}
                    </p>
                    <h2 className="text-4xl font-normal tracking-wide text-white" style={{ fontFamily: 'var(--font-serif)' }}>
                      {content.groomName}
                    </h2>
                  </div>

                  <p className="mt-4 text-xs tracking-[0.32em] text-[#9EB4D8]">{dotDate}</p>

                  {guest.hasExplicitGuest && (
                    <p className="mt-3 text-sm text-[#F5D99B]" style={{ fontFamily: 'var(--font-serif)' }}>
                      Passenger: {guest.name}
                    </p>
                  )}

                  <div className="mt-9">
                    <div className="relative flex items-center gap-2.5">
                      <span className="text-[10px] font-semibold tracking-[0.22em] text-[#D8A95B]">CMB</span>
                      <div className="relative h-px flex-1 bg-white/20">
                        <div className="absolute inset-y-0 left-0 bg-[#D8A95B]" style={{ width: `${flightProgress}%` }} />
                        <Plane
                          className="absolute -top-2 h-4 w-4 rotate-45 text-[#F5D99B] transition-all duration-75"
                          style={{ left: `calc(${flightProgress}% - 8px)` }}
                        />
                      </div>
                      <Heart className="h-3.5 w-3.5 fill-[#D8A95B] text-[#D8A95B]" />
                    </div>

                    <p className="mt-4 text-[10px] uppercase tracking-[0.28em] text-[#B8CAE8]">
                      {flightProgress < 100
                        ? `Preparing Your Journey · ${flightProgress}%`
                        : customButton || 'Ready For Boarding · Tap To Board'}
                    </p>
                  </div>
                </motion.div>
              </div>
            )}

            {/* 4. UNTYING SATIN RIBBON ENVELOPE (`rose-postcard`) */}
            {template.gate === 'satin-ribbon' && (
              <div
                className="relative flex h-full w-full flex-col items-center justify-between py-10 px-6 text-center"
                style={{ backgroundColor: template.palette.envelope }}
              >
                <img
                  src="/images/envelopes/emboss-peony-sides.png"
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-45 mix-blend-multiply"
                />

                {/* Top Envelope Flap */}
                <motion.div
                  style={{
                    transformOrigin: '50% 0%',
                    clipPath: 'polygon(0% 0%, 100% 0%, 100% 16%, 50% 42%, 0% 16%)',
                    backgroundColor: template.palette.envelopeFlap,
                    filter: 'drop-shadow(0 12px 18px rgba(90, 42, 50, 0.18))',
                  }}
                  animate={{ rotateX: unlocking ? 180 : 0, opacity: unlocking ? 0 : 1 }}
                  transition={{ duration: 0.85, ease: [0.4, 0, 0.2, 1] }}
                  className="pointer-events-none absolute inset-0 z-20"
                />

                <div className="relative z-30 pt-4">{guestSalutation}</div>

                {/* Horizontal Satin Ribbon Band + Bow Untying */}
                <div className="relative z-30 -mt-10 flex w-full items-center justify-center">
                  <motion.div
                    animate={{ scaleX: unlocking ? 0 : 1, opacity: unlocking ? 0 : 0.85 }}
                    transition={{ duration: 0.55 }}
                    className="absolute inset-x-0 h-5 shadow-xs"
                    style={{
                      background: `linear-gradient(90deg, ${template.palette.accent}55, ${template.palette.foilLight}, ${template.palette.accent}55)`,
                    }}
                  />
                  <motion.img
                    src="/images/themes/silk-ribbon-bow.png"
                    alt="Satin Ribbon"
                    animate={
                      unlocking
                        ? { scale: 1.3, rotate: 14, opacity: 0 }
                        : { scale: [1, 1.04, 1], opacity: 1 }
                    }
                    transition={unlocking ? { duration: 0.5 } : { duration: 3, repeat: Infinity }}
                    className="relative h-28 w-44 object-contain drop-shadow-md"
                  />
                </div>

                <motion.div
                  animate={{ opacity: unlocking ? 0 : 1, y: unlocking ? 16 : 0 }}
                  className="relative z-30 pb-6 text-center"
                >
                  <h1 className="text-4xl leading-tight" style={{ fontFamily: 'var(--font-script)', color: gateInk }}>
                    {content.brideName} &amp; {content.groomName}
                  </h1>
                  <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.32em]" style={{ color: gateInk }}>
                    {customButton || 'Tap The Ribbon To Untie'}
                  </p>
                </motion.div>
              </div>
            )}

            {/* 5 & 7. SWINGING TEMPLE DOORS / GOTHIC SUNBEAM DOORS (`temple-doors` | `chapel-sunbeam`) */}
            {(template.gate === 'temple-doors' || template.gate === 'chapel-sunbeam') && (
              <div className="relative h-full w-full overflow-hidden">
                {/* Inner Sunbeam / Sacred Lamp Glow Revealed as Doors Part */}
                <motion.div
                  animate={{ scale: unlocking ? 1.15 : 0.92, opacity: unlocking ? 1 : 0.7 }}
                  transition={{ duration: 0.9 }}
                  className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center"
                  style={{
                    background:
                      template.gate === 'chapel-sunbeam'
                        ? 'radial-gradient(circle at 50% 30%, #FFFDF7 0%, #F7E3AC 42%, #EFE6D2 100%)'
                        : 'radial-gradient(circle at 50% 45%, #FFE7A8 0%, #D88B28 55%, #3C170D 100%)',
                  }}
                >
                  <Sparkles className="h-8 w-8 text-amber-700" />
                </motion.div>

                {/* Left Door */}
                <motion.div
                  style={{
                    transformOrigin: '0% 50%',
                    backgroundColor: template.palette.envelope,
                  }}
                  animate={{ rotateY: unlocking ? -112 : 0 }}
                  transition={{ duration: 0.95, ease: [0.32, 0.72, 0, 1] }}
                  className="absolute inset-y-0 left-0 z-20 w-1/2 border-r p-3.5 shadow-2xl"
                >
                  <div
                    className="h-full w-full rounded-tl-[90px] border-2"
                    style={{ borderColor: `${gateAccent}77` }}
                  />
                </motion.div>

                {/* Right Door */}
                <motion.div
                  style={{
                    transformOrigin: '100% 50%',
                    backgroundColor: template.palette.envelope,
                  }}
                  animate={{ rotateY: unlocking ? 112 : 0 }}
                  transition={{ duration: 0.95, ease: [0.32, 0.72, 0, 1] }}
                  className="absolute inset-y-0 right-0 z-20 w-1/2 border-l p-3.5 shadow-2xl"
                >
                  <div
                    className="h-full w-full rounded-tr-[90px] border-2"
                    style={{ borderColor: `${gateAccent}77` }}
                  />
                </motion.div>

                {template.gate === 'temple-doors' && (
                  <img
                    src="/assets/themes/kovil-toran.png"
                    alt=""
                    className="pointer-events-none absolute inset-x-0 top-0 z-30 h-14 w-full object-cover"
                  />
                )}

                <motion.div
                  animate={{ opacity: unlocking ? 0 : 1, scale: unlocking ? 0.92 : 1 }}
                  transition={{ duration: 0.4 }}
                  className="relative z-30 flex h-full w-full flex-col items-center justify-between py-14 px-6 text-center"
                >
                  <div>
                    {content.blessingTop && (
                      <p className="mb-2 text-sm font-semibold" style={{ color: gateAccent }}>
                        {content.blessingTop}
                      </p>
                    )}
                    <p className="text-[10px] uppercase tracking-[0.3em]" style={{ color: gateInk }}>
                      {customHeadline || content.eyebrow}
                    </p>
                    <h1
                      className="mt-3 text-3xl leading-tight"
                      style={{ fontFamily: 'var(--font-display)', color: gateInk }}
                    >
                      {content.brideName}
                      <span
                        className="my-1 block text-2xl"
                        style={{ fontFamily: 'var(--font-script)', color: gateAccent }}
                      >
                        {content.connector}
                      </span>
                      {content.groomName}
                    </h1>
                    <p className="mt-1.5 text-xs opacity-85" style={{ color: gateInk }}>
                      {content.displayDate}
                    </p>
                  </div>

                  <div className="relative flex h-28 w-28 items-center justify-center">
                    <span
                      className="absolute inset-0 animate-pulse rounded-full opacity-35 blur-lg"
                      style={{ backgroundColor: gateAccent }}
                    />
                    <img
                      src={template.ornaments.waxSeal}
                      alt=""
                      className="relative h-full w-full object-contain drop-shadow-xl"
                    />
                  </div>

                  <div className="space-y-2">
                    {guestSalutation}
                    <p className="text-[10px] font-semibold uppercase tracking-[0.3em]" style={{ color: gateInk }}>
                      {customButton ||
                        (template.gate === 'temple-doors'
                          ? 'Tap To Open Mandapam Doors'
                          : 'Tap To Enter Sanctuary')}
                    </p>
                  </div>
                </motion.div>
              </div>
            )}

            {/* 6. ARABESQUE 8-POINT STAR SILK ENVELOPE (`arabesque-seal`) */}
            {template.gate === 'arabesque-seal' && (
              <div className="relative flex h-full w-full flex-col justify-between">
                <motion.div
                  animate={{ x: unlocking ? '-105%' : '0%' }}
                  transition={{ duration: 0.85 }}
                  className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
                  style={{
                    clipPath: 'polygon(0% 0%, 53% 50%, 0% 100%)',
                    backgroundColor: template.palette.envelope,
                  }}
                >
                  <img
                    src="/images/envelopes/emboss-arabesque-sides.png"
                    alt=""
                    className="h-full w-full object-cover opacity-60 mix-blend-screen"
                  />
                </motion.div>

                <motion.div
                  animate={{ x: unlocking ? '105%' : '0%' }}
                  transition={{ duration: 0.85 }}
                  className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
                  style={{
                    clipPath: 'polygon(100% 0%, 47% 50%, 100% 100%)',
                    backgroundColor: template.palette.envelope,
                  }}
                >
                  <img
                    src="/images/envelopes/emboss-arabesque-sides.png"
                    alt=""
                    className="h-full w-full object-cover opacity-60 mix-blend-screen"
                  />
                </motion.div>

                <motion.div
                  style={{
                    transformOrigin: '50% 0%',
                    clipPath: 'polygon(0% 0%, 100% 0%, 50% 54%)',
                    backgroundColor: template.palette.envelopeFlap,
                  }}
                  animate={{ rotateX: unlocking ? 115 : 0, opacity: unlocking ? 0 : 1 }}
                  transition={{ duration: 0.85 }}
                  className="absolute inset-0 z-20 flex flex-col items-center pt-10 px-6 text-center"
                >
                  {content.blessingTop && (
                    <p className="mb-1.5 text-base" style={{ color: gateAccent, fontFamily: "'Amiri', serif" }}>
                      {content.blessingTop}
                    </p>
                  )}
                  <p className="text-[9px] uppercase tracking-[0.28em]" style={{ color: gateAccent }}>
                    {customHeadline || content.eyebrow}
                  </p>
                  <h1 className="mt-2.5 text-2xl tracking-wider uppercase" style={{ fontFamily: 'var(--font-display)', color: gateInk }}>
                    {content.brideName} &amp; {content.groomName}
                  </h1>
                </motion.div>

                <motion.div
                  style={{
                    transformOrigin: '50% 100%',
                    clipPath: 'polygon(0% 100%, 50% 46%, 100% 100%)',
                    backgroundColor: template.palette.envelope,
                  }}
                  animate={{ rotateX: unlocking ? -115 : 0, opacity: unlocking ? 0 : 1 }}
                  transition={{ duration: 0.85 }}
                  className="absolute inset-0 z-20 flex flex-col items-center justify-end pb-10 px-5 text-center space-y-2"
                >
                  {guestSalutation}
                  <p className="text-[10px] font-semibold uppercase tracking-[0.32em]" style={{ color: gateInk }}>
                    {customButton || 'Tap Star Seal To Unseal'}
                  </p>
                </motion.div>

                <motion.div
                  animate={unlocking ? { rotate: 180, scale: 0.3, opacity: 0 } : { scale: [1, 1.04, 1] }}
                  transition={unlocking ? { duration: 0.5 } : { duration: 3.2, repeat: Infinity }}
                  className="pointer-events-none absolute top-1/2 left-1/2 z-30 flex h-36 w-36 -translate-x-1/2 -translate-y-1/2 items-center justify-center"
                >
                  <span className="absolute inset-0 rounded-full bg-amber-300/30 blur-xl" />
                  <img src={template.ornaments.waxSeal} alt="" className="relative h-full w-full object-contain drop-shadow-2xl" />
                  <span className="absolute text-xs font-bold tracking-widest text-[#F6DD92]" style={{ fontFamily: 'var(--font-display)' }}>
                    {monogram}
                  </span>
                </motion.div>
              </div>
            )}

            {/* 8. TACTICAL BRIEFING DOSSIER (`tactical-briefing`) */}
            {template.gate === 'tactical-briefing' && (
              <div
                className="relative flex h-full w-full flex-col items-center justify-center p-6"
                style={{
                  backgroundColor: '#12110E',
                  backgroundImage:
                    'repeating-linear-gradient(0deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 4px)',
                }}
              >
                <motion.div
                  animate={{
                    y: unlocking ? -70 : 0,
                    scale: unlocking ? 1.05 : 1,
                    opacity: unlocking ? 0 : 1,
                  }}
                  transition={{ duration: 0.7 }}
                  className="relative w-full max-w-[355px] overflow-hidden rounded-xl border-2 border-[#B3955E] bg-[#D4BC8B] text-[#231B10] shadow-2xl"
                >
                  <div className="bg-[#8D1B1B] py-2 text-center text-[10px] font-bold uppercase tracking-[0.3em] text-[#F8EBD2]">
                    Top Secret // Eyes Only
                  </div>

                  {/* Slam-Animated DECLASSIFIED Stamp */}
                  <motion.div
                    initial={{ scale: 2.2, opacity: 0, rotate: -28 }}
                    animate={{ scale: 1, opacity: 0.92, rotate: -18 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 18, delay: 0.25 }}
                    className="pointer-events-none absolute top-20 right-4 border-[3px] border-[#8D1B1B] px-3 py-1 text-xs font-extrabold uppercase tracking-[0.24em] text-[#8D1B1B]"
                  >
                    Declassified
                  </motion.div>

                  <div className="p-6 text-left" style={{ fontFamily: template.typography.mono }}>
                    <p className="text-[9px] uppercase tracking-[0.24em] text-[#5E4D31]">Classification</p>
                    <p className="mt-0.5 text-xs font-bold tracking-[0.16em]">SLAF // MATRIMONIAL OPS</p>

                    <p className="mt-4 text-[9px] uppercase tracking-[0.24em] text-[#5E4D31]">Operation Codename</p>
                    <h1 className="mt-0.5 text-3xl font-bold tracking-wide text-[#1D160D]" style={{ fontFamily: 'var(--font-display)' }}>
                      {customHeadline || 'BLUE WINGS'}
                    </h1>

                    <div className="mt-5 grid grid-cols-2 gap-3 text-[11px]">
                      <div>
                        <span className="block text-[9px] tracking-[0.2em] text-[#5E4D31]">FILE NO.</span>
                        <strong>SLAF-2027-01</strong>
                      </div>
                      <div>
                        <span className="block text-[9px] tracking-[0.2em] text-[#5E4D31]">CLEARANCE</span>
                        <strong>LEVEL ∞</strong>
                      </div>
                      <div>
                        <span className="block text-[9px] tracking-[0.2em] text-[#5E4D31]">OPERATIVES</span>
                        <strong>{guest.hasExplicitGuest ? guest.name : '2 PRIMARY'}</strong>
                      </div>
                      <div>
                        <span className="block text-[9px] tracking-[0.2em] text-[#5E4D31]">STATUS</span>
                        <strong className="text-[#8D1B1B]">{unlocking ? 'CLEARED' : 'INBOUND'}</strong>
                      </div>
                    </div>

                    <div className="my-5 border-t border-dashed border-[#5E4D31]/40" />

                    <p className="mt-1.5 text-sm italic leading-relaxed text-[#2B2114]" style={{ fontFamily: 'var(--font-serif)' }}>
                      Ceremonial union of{' '}
                      <strong>
                        {content.brideName} {content.connector} {content.groomName}
                      </strong>
                      . Attendance requested.
                    </p>

                    <div className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-[#231A0F] py-3.5 text-[11px] font-bold uppercase tracking-[0.28em] text-[#E8CA88]">
                      <LockOpen className="h-3.5 w-3.5" /> ◆ {customButton || 'Open Briefing'} ◆
                    </div>
                  </div>
                </motion.div>
              </div>
            )}

            {/* 9. PARTING VELVET STAGE CURTAINS (`velvet-curtain` -> `vogue-noir`) */}
            {template.gate === 'velvet-curtain' && (
              <div className="relative h-full w-full overflow-hidden bg-black text-white">
                <img
                  src={content.heroImage}
                  alt=""
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-40 grayscale"
                />
                {/* Left & Right Pleated Velvet Curtains */}
                <motion.div
                  animate={{ x: unlocking ? '-105%' : '0%' }}
                  transition={{ duration: 0.9, ease: [0.32, 0.72, 0, 1] }}
                  className="absolute inset-y-0 left-0 z-20 w-1/2 shadow-2xl"
                  style={{
                    background:
                      'repeating-linear-gradient(90deg, #120F16 0px, #211B28 18px, #0D0A10 36px)',
                  }}
                />
                <motion.div
                  animate={{ x: unlocking ? '105%' : '0%' }}
                  transition={{ duration: 0.9, ease: [0.32, 0.72, 0, 1] }}
                  className="absolute inset-y-0 right-0 z-20 w-1/2 shadow-2xl"
                  style={{
                    background:
                      'repeating-linear-gradient(90deg, #0D0A10 0px, #211B28 18px, #120F16 36px)',
                  }}
                />

                <motion.div
                  animate={{ opacity: unlocking ? 0 : 1, scale: unlocking ? 1.08 : 1 }}
                  className="relative z-30 flex h-full flex-col items-center justify-center px-6 text-center"
                >
                  <p className="text-[10px] uppercase tracking-[0.42em] text-[#DFC99B]">
                    {customHeadline || 'The Wedding Issue · Vol. I'}
                  </p>
                  <h1
                    className="mt-4 text-5xl font-normal tracking-tight text-white"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {content.brideName}
                    <span className="block text-3xl italic text-[#DFC99B]" style={{ fontFamily: 'var(--font-serif)' }}>
                      &amp;
                    </span>
                    {content.groomName}
                  </h1>
                  <p className="mt-3 text-xs tracking-[0.3em] text-white/70">{dotDate}</p>
                  {guestSalutation && <div className="mt-3">{guestSalutation}</div>}
                  <span className="mt-8 rounded-full border border-[#DFC99B]/50 bg-white/10 px-7 py-2.5 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#DFC99B] backdrop-blur-md">
                    {customButton || 'Part Curtains'}
                  </span>
                </motion.div>
              </div>
            )}

            {/* 10. SLIDING ARCHITECTURAL SLIPCASE (`architectural-slipcase` -> `colombo-diorama`) */}
            {template.gate === 'architectural-slipcase' && (
              <div className="relative flex h-full w-full items-center justify-center bg-[#EAE5DC] p-6">
                <motion.div
                  animate={{ y: unlocking ? '-110%' : '0%' }}
                  transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                  className="relative z-20 flex h-full w-full flex-col items-center justify-between rounded-3xl border border-white/15 bg-[#161616] px-7 py-12 text-center text-white shadow-2xl"
                >
                  <p className="text-[10px] uppercase tracking-[0.36em] text-[#DFC79C]">
                    {customHeadline || 'Architectural Pop-Up Edition'}
                  </p>

                  <div>
                    <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-2xl border border-[#DFC79C]/40 bg-white/5 text-xl font-semibold tracking-widest text-[#DFC79C]" style={{ fontFamily: 'var(--font-display)' }}>
                      {monogram}
                    </div>
                    <h1 className="text-3xl tracking-wider uppercase" style={{ fontFamily: 'var(--font-display)' }}>
                      {content.brideName} &amp; {content.groomName}
                    </h1>
                    <p className="mt-2 text-xs tracking-[0.28em] text-white/65">{dotDate}</p>
                  </div>

                  <div className="space-y-2">
                    {guestSalutation}
                    <p className="text-[10px] font-semibold uppercase tracking-[0.32em] text-[#DFC79C]">
                      ↑ {customButton || 'Slide Slipcase To Unfold 3D Card'}
                    </p>
                  </div>
                </motion.div>
              </div>
            )}

            {/* 11. CHAMPAGNE SHIMMER CURTAIN (`champagne-shimmer` -> `lucky-jackpot`) */}
            {template.gate === 'champagne-shimmer' && (
              <div
                className="relative flex h-full w-full flex-col items-center justify-center px-6 text-center"
                style={{
                  background: `radial-gradient(circle at 50% 40%, #FFFFFF 0%, ${template.palette.canvas} 60%, ${template.palette.envelope} 100%)`,
                }}
              >
                <motion.div
                  animate={{ scale: unlocking ? 1.16 : 1, opacity: unlocking ? 0 : 1 }}
                  transition={{ duration: 0.6 }}
                  className="space-y-4"
                >
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.26em] text-white"
                    style={{ backgroundColor: template.palette.accent }}
                  >
                    <Sparkles className="h-3 w-3" /> {customHeadline || 'Interactive Save The Date'}
                  </span>

                  <h1 className="text-4xl" style={{ fontFamily: 'var(--font-display)', color: template.palette.ink }}>
                    {content.brideName}
                    <span className="block text-3xl" style={{ fontFamily: 'var(--font-script)', color: template.palette.accent }}>
                      {content.connector}
                    </span>
                    {content.groomName}
                  </h1>

                  {guestSalutation}

                  <div className="pt-4">
                    <span
                      className="inline-flex items-center gap-2 rounded-full border-2 px-8 py-3 text-xs font-bold uppercase tracking-[0.24em] shadow-md"
                      style={{
                        borderColor: template.palette.accent,
                        backgroundColor: template.palette.surface,
                        color: template.palette.accent,
                      }}
                    >
                      {customButton || 'Play & Spin Our Date →'}
                    </span>
                  </div>
                </motion.div>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
