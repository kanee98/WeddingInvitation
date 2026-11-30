import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Heart, LockOpen, MailOpen, Plane, Sparkles, Volume2, VolumeX } from 'lucide-react';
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

  // Sky-to-Shangri-La animated flight progress bar (0% -> 100%)
  useEffect(() => {
    if (isOpen || template.layout !== 'sky-journey') return;
    setFlightProgress(0);
    const start = performance.now();
    const duration = 2200;
    let raf = 0;
    const tick = (now: number) => {
      const pct = Math.min(100, Math.round(((now - start) / duration) * 100));
      setFlightProgress(pct);
      if (pct < 100) {
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isOpen, template.id, template.layout]);

  if (template.gate === 'direct-scroll' && isOpen) {
    return null;
  }

  const darkEnv = isDarkHex(template.palette.envelope);
  const gateInk = darkEnv ? '#FAF2E4' : template.palette.ink;
  const gateAccent = darkEnv ? template.palette.foilLight : template.palette.accent;
  const monogram = `${content.brideName.charAt(0)} & ${content.groomName.charAt(0)}`;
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
      transition={{ type: 'spring', stiffness: 260, damping: 28, delay: 0.12 }}
      className="text-xl leading-snug"
      style={{ color: gateAccent, fontFamily: template.typography.script }}
    >
      Dear {guest.name}
    </motion.p>
  );

  const waxSealMedal = (sizeCls = 'h-34 w-34') => (
    <motion.div
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.94 }}
      animate={
        unlocking
          ? { rotate: 185, scale: 0.35, opacity: 0 }
          : { rotate: 0, scale: [1, 1.025, 1], opacity: 1 }
      }
      transition={
        unlocking
          ? { duration: 0.52, ease: [0.4, 0, 0.2, 1] }
          : { duration: 3.6, repeat: Infinity, ease: 'easeInOut' }
      }
      className={`relative ${sizeCls} mx-auto flex items-center justify-center select-none`}
    >
      {/* Warm Golden Halo Aura */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -inset-3 rounded-full opacity-45 blur-xl"
        style={{ backgroundColor: template.palette.foilLight }}
      />
      <img
        src={template.ornaments.waxSeal}
        alt="Embossed Wax Seal"
        className="relative h-full w-full object-contain drop-shadow-[0_14px_24px_rgba(0,0,0,0.38)]"
        style={
          template.ornaments.sealFilter
            ? { filter: template.ornaments.sealFilter }
            : undefined
        }
      />
      {!template.ornaments.waxSeal.includes('heart') && (
        <span
          className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm font-semibold tracking-[0.12em]"
          style={{
            fontFamily: template.typography.display,
            color: isDarkHex(template.palette.seal) ? '#F9E7BE' : '#584428',
            textShadow: '0 1px 2px rgba(0,0,0,0.35)',
          }}
        >
          {monogram}
        </span>
      )}
    </motion.div>
  );

  return (
    <AnimatePresence>
      {!isOpen && (
        <motion.div
          key={`gate-${template.id}`}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.48, ease: 'easeOut' } }}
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
              perspective: '1400px',
              backgroundColor: template.palette.envelope,
            }}
            className={`relative w-full ${
              contained ? 'h-full' : 'h-[100dvh] min-[480px]:max-w-[430px]'
            } cursor-pointer overflow-hidden shadow-[0_25px_70px_-15px_rgba(0,0,0,0.55)] select-none`}
          >
            {/* Audio Toggle Pill */}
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

            {/* ==================== SIGNATURE GATE A: MANDALA LOTUS (Matches 07-mandalaa-lotus!) ==================== */}
            {template.layout === 'mandala-lotus' ? (
              <div
                className="relative flex h-full w-full flex-col items-center justify-center px-6 text-center overflow-hidden"
                style={{ backgroundColor: '#F8F1E3' }}
              >
                {/* Giant Rotating Golden Half-Mandala on Right Edge */}
                <motion.img
                  src="/assets/themes/mandala-wheel.png"
                  alt=""
                  aria-hidden="true"
                  animate={{
                    rotate: unlocking ? 48 : 360,
                    scale: unlocking ? 1.18 : 1,
                    opacity: unlocking ? 0 : 0.34,
                  }}
                  transition={
                    unlocking
                      ? { duration: 0.85, ease: 'easeOut' }
                      : { duration: 95, repeat: Infinity, ease: 'linear' }
                  }
                  className="pointer-events-none absolute top-1/2 -right-[44%] h-[680px] w-[680px] -translate-y-1/2 object-contain"
                />

                <motion.div
                  animate={{ opacity: unlocking ? 0 : 1, y: unlocking ? -18 : 0 }}
                  transition={{ duration: 0.6 }}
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
                    {vernacular === 'sinhala' ? 'සාදර ඇරයුමයි !' : 'Warmest Invitation!'}
                  </p>

                  <h1
                    className="mt-4 text-2xl font-normal tracking-wide"
                    style={{
                      color: '#6C5023',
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

                  {guest.hasExplicitGuest && (
                    <p
                      className="mt-3 text-base"
                      style={{ color: template.palette.accent, fontFamily: 'var(--font-serif)' }}
                    >
                      {guest.name}
                    </p>
                  )}

                  {/* Golden Pill Open Button (`විවෘත කරන්න` / `Open Invitation`) */}
                  <span
                    className="mt-7 inline-flex items-center justify-center rounded-full px-9 py-3 text-sm font-medium text-white shadow-md transition hover:brightness-105"
                    style={{ backgroundColor: template.palette.accent }}
                  >
                    {vernacular === 'sinhala' ? 'විවෘත කරන්න' : 'Open Invitation'}
                  </span>

                  {/* Bilingual `[ සිං | EN ]` Pill Toggle */}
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
            ) : template.layout === 'sky-journey' ? (
              /* ==================== SIGNATURE GATE B: SKY TO SHANGRI-LA FLIGHT GATE ==================== */
              <div
                className="relative flex h-full w-full flex-col items-center justify-center px-8 text-center"
                style={{
                  background: 'radial-gradient(circle at 50% 42%, #102348 0%, #071126 72%, #040A18 100%)',
                  color: '#F4F7FC',
                }}
              >
                <motion.div
                  animate={{ opacity: unlocking ? 0 : 1, scale: unlocking ? 1.08 : 1 }}
                  transition={{ duration: 0.7 }}
                  className="w-full max-w-[310px]"
                >
                  <p className="text-[10px] font-medium uppercase tracking-[0.34em] text-[#9EB4D8]">
                    Flight To Forever · Colombo
                  </p>

                  <div className="mt-5 space-y-1">
                    <h1
                      className="text-4xl font-normal tracking-wide text-white"
                      style={{ fontFamily: 'var(--font-serif)' }}
                    >
                      {content.brideName}
                    </h1>
                    <p
                      className="text-2xl text-[#D8A95B]"
                      style={{ fontFamily: 'var(--font-script)' }}
                    >
                      {content.connector}
                    </p>
                    <h2
                      className="text-4xl font-normal tracking-wide text-white"
                      style={{ fontFamily: 'var(--font-serif)' }}
                    >
                      {content.groomName}
                    </h2>
                  </div>

                  <p className="mt-4 text-xs tracking-[0.32em] text-[#9EB4D8]">{dotDate}</p>

                  {guest.hasExplicitGuest && (
                    <p className="mt-3 text-sm text-[#F5D99B]" style={{ fontFamily: 'var(--font-serif)' }}>
                      Passenger: {guest.name}
                    </p>
                  )}

                  {/* Animated Flight Route CMB ✈ -------- ♥ */}
                  <div className="mt-9">
                    <div className="relative flex items-center gap-2.5">
                      <span className="text-[10px] font-semibold tracking-[0.22em] text-[#D8A95B]">
                        CMB
                      </span>
                      <div className="relative h-px flex-1 bg-white/20">
                        <div
                          className="absolute inset-y-0 left-0 bg-[#D8A95B]"
                          style={{ width: `${flightProgress}%` }}
                        />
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
                        : 'Ready For Boarding · Tap Anywhere'}
                    </p>
                  </div>
                </motion.div>
              </div>
            ) : template.layout === 'rose-postcard' ? (
              /* ==================== SIGNATURE GATE C: ROSE GETAWAY SATIN RIBBON ENVELOPE ==================== */
              <div
                className="relative flex h-full w-full flex-col items-center justify-between py-10 px-6 text-center"
                style={{ backgroundColor: '#EDD1C9' }}
              >
                {/* Paper Texture + Embossed Rose Borders */}
                <div
                  className="pointer-events-none absolute inset-0 bg-repeat opacity-50 mix-blend-multiply"
                  style={{
                    backgroundImage: 'url(/assets/themes/paper-texture.webp)',
                    backgroundSize: '300px 300px',
                  }}
                />
                <img
                  src="/images/envelopes/emboss-peony-sides.png"
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-45 mix-blend-multiply"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-3 border"
                  style={{ borderColor: 'rgba(138, 76, 84, 0.25)' }}
                />

                {/* Top Triangular Envelope Flap with Satin Ribbon Clasp */}
                <motion.div
                  style={{
                    transformOrigin: '50% 0%',
                    clipPath: 'polygon(0% 0%, 100% 0%, 100% 14%, 50% 38%, 0% 14%)',
                    backgroundColor: '#E5C3BA',
                    filter: 'drop-shadow(0 10px 16px rgba(90, 42, 50, 0.18))',
                  }}
                  animate={{ rotateX: unlocking ? 180 : 0, opacity: unlocking ? 0 : 1 }}
                  transition={{ duration: 0.85, ease: [0.4, 0, 0.2, 1] }}
                  className="pointer-events-none absolute inset-0 z-20"
                />

                <div className="relative z-30 pt-4">{guestSalutation}</div>

                {/* Satin Silk Ribbon Bow at Flap Tip */}
                <motion.div
                  animate={
                    unlocking
                      ? { scale: 1.18, opacity: 0, y: -24 }
                      : { scale: [1, 1.03, 1], opacity: 1, y: 0 }
                  }
                  transition={
                    unlocking
                      ? { duration: 0.5 }
                      : { duration: 3.2, repeat: Infinity, ease: 'easeInOut' }
                  }
                  className="relative z-30 -mt-12 flex flex-col items-center"
                >
                  <img
                    src="/images/themes/silk-ribbon-bow.png"
                    alt="Satin Ribbon"
                    className="h-28 w-44 object-contain drop-shadow-md"
                  />
                </motion.div>

                {/* Bottom Flowing Script Couple Names & CTA */}
                <motion.div
                  animate={{ opacity: unlocking ? 0 : 1, y: unlocking ? 16 : 0 }}
                  className="relative z-30 pb-6 text-center"
                >
                  <h1
                    className="text-4xl leading-tight text-[#5E2D36]"
                    style={{ fontFamily: 'var(--font-script)' }}
                  >
                    {content.brideName} &amp; {content.groomName}
                  </h1>
                  <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.32em] text-[#6E3B44]">
                    Tap The Ribbon To Open
                  </p>
                </motion.div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onUnlock(false);
                  }}
                  className="absolute bottom-4 left-4 z-40 rounded-full bg-white/65 px-4 py-1.5 text-[9px] font-semibold uppercase tracking-[0.22em] text-[#5E2D36] backdrop-blur-xs cursor-pointer"
                >
                  Skip Intro
                </button>
              </div>
            ) : template.gate === 'tactical-briefing' ? (
              /* ==================== SIGNATURE GATE D: WINGS OF HONOUR DECLASSIFIED DOSSIER ==================== */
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
                    scale: unlocking ? 1.04 : 1,
                    opacity: unlocking ? 0 : 1,
                  }}
                  transition={{ duration: 0.75 }}
                  className="relative w-full max-w-[355px] overflow-hidden rounded-xl border-2 border-[#B3955E] bg-[#D4BC8B] text-[#231B10] shadow-2xl"
                >
                  <div className="bg-[#8D1B1B] py-2 text-center text-[10px] font-bold uppercase tracking-[0.3em] text-[#F8EBD2]">
                    Top Secret // Eyes Only
                  </div>

                  {/* Angled DECLASSIFIED Rubber Stamp */}
                  <div className="pointer-events-none absolute top-20 right-4 -rotate-20 border-[3px] border-[#8D1B1B] px-3 py-1 text-xs font-extrabold uppercase tracking-[0.24em] text-[#8D1B1B] opacity-90">
                    Declassified
                  </div>

                  <div className="p-6 text-left" style={{ fontFamily: template.typography.mono }}>
                    <p className="text-[9px] uppercase tracking-[0.24em] text-[#5E4D31]">
                      Classification
                    </p>
                    <p className="mt-0.5 text-xs font-bold tracking-[0.16em]">
                      SLAF // MATRIMONIAL OPS
                    </p>

                    <p className="mt-4 text-[9px] uppercase tracking-[0.24em] text-[#5E4D31]">
                      Operation Codename
                    </p>
                    <h1
                      className="mt-0.5 text-3xl font-bold tracking-wide text-[#1D160D]"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      BLUE WINGS
                    </h1>

                    <div className="mt-5 grid grid-cols-2 gap-3 text-[11px]">
                      <div>
                        <span className="block text-[9px] tracking-[0.2em] text-[#5E4D31]">
                          FILE NO.
                        </span>
                        <strong>SLAF-2027-01</strong>
                      </div>
                      <div>
                        <span className="block text-[9px] tracking-[0.2em] text-[#5E4D31]">
                          CLEARANCE
                        </span>
                        <strong>LEVEL ∞</strong>
                      </div>
                      <div>
                        <span className="block text-[9px] tracking-[0.2em] text-[#5E4D31]">
                          OPERATIVES
                        </span>
                        <strong>{guest.hasExplicitGuest ? guest.name : '2 PRIMARY'}</strong>
                      </div>
                      <div>
                        <span className="block text-[9px] tracking-[0.2em] text-[#5E4D31]">
                          STATUS
                        </span>
                        <strong className="text-[#8D1B1B]">
                          {unlocking ? 'CLEARED' : 'INBOUND'}
                        </strong>
                      </div>
                    </div>

                    <div className="my-5 border-t border-dashed border-[#5E4D31]/40" />

                    <p className="text-[9px] uppercase tracking-[0.24em] text-[#5E4D31]">
                      Mission Briefing Enclosed
                    </p>
                    <p
                      className="mt-1.5 text-sm italic leading-relaxed text-[#2B2114]"
                      style={{ fontFamily: 'var(--font-serif)' }}
                    >
                      Contents pertain to the ceremonial union of{' '}
                      <strong>
                        {content.brideName} {content.connector} {content.groomName}
                      </strong>
                      . Classification clearance granted upon receipt.
                    </p>

                    <div className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-[#231A0F] py-3.5 text-[11px] font-bold uppercase tracking-[0.28em] text-[#E8CA88]">
                      <LockOpen className="h-3.5 w-3.5" /> ◆ Open Briefing ◆
                    </div>
                  </div>
                </motion.div>
              </div>
            ) : template.gate === 'royal-doors' ? (
              /* ==================== MECHANIC: ROYAL DOORS ==================== */
              <div className="relative h-full w-full overflow-hidden">
                <div
                  className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center"
                  style={{
                    background: `radial-gradient(circle at 50% 45%, ${template.palette.surface} 0%, ${template.palette.foilLight} 55%, ${template.palette.canvas} 100%)`,
                    color: template.palette.ink,
                  }}
                >
                  <p className="text-xs uppercase tracking-[0.3em]" style={{ color: template.palette.accent }}>
                    {content.eyebrow}
                  </p>
                  <p className="mt-3 text-3xl" style={{ fontFamily: template.typography.display }}>
                    {content.brideName} {content.connector} {content.groomName}
                  </p>
                </div>

                <motion.div
                  style={{
                    transformOrigin: '0% 50%',
                    backgroundColor: template.palette.envelope,
                  }}
                  animate={{ rotateY: unlocking ? -105 : 0 }}
                  transition={{ duration: 1.0, ease: [0.32, 0.72, 0, 1] }}
                  className="absolute inset-y-0 left-0 z-20 w-1/2 overflow-hidden border-r p-3.5 shadow-2xl"
                >
                  <div
                    className={`pointer-events-none absolute inset-0 bg-repeat ${
                      darkEnv ? 'opacity-22 mix-blend-soft-light' : 'opacity-45 mix-blend-multiply'
                    }`}
                    style={{
                      backgroundImage: `url(${template.ornaments.paperTexture})`,
                      backgroundSize: '280px 280px',
                    }}
                  />
                  <div
                    className="relative h-full w-full rounded-tl-[72px] border-2"
                    style={{ borderColor: `${gateAccent}66` }}
                  />
                </motion.div>

                <motion.div
                  style={{
                    transformOrigin: '100% 50%',
                    backgroundColor: template.palette.envelope,
                  }}
                  animate={{ rotateY: unlocking ? 105 : 0 }}
                  transition={{ duration: 1.0, ease: [0.32, 0.72, 0, 1] }}
                  className="absolute inset-y-0 right-0 z-20 w-1/2 overflow-hidden border-l p-3.5 shadow-2xl"
                >
                  <div
                    className={`pointer-events-none absolute inset-0 bg-repeat ${
                      darkEnv ? 'opacity-22 mix-blend-soft-light' : 'opacity-45 mix-blend-multiply'
                    }`}
                    style={{
                      backgroundImage: `url(${template.ornaments.paperTexture})`,
                      backgroundSize: '280px 280px',
                    }}
                  />
                  <div
                    className="relative h-full w-full rounded-tr-[72px] border-2"
                    style={{ borderColor: `${gateAccent}66` }}
                  />
                </motion.div>

                <motion.div
                  animate={{ opacity: unlocking ? 0 : 1, scale: unlocking ? 0.9 : 1 }}
                  transition={{ duration: 0.4 }}
                  className="relative z-30 flex h-full w-full flex-col items-center justify-between py-12 px-6 text-center"
                >
                  <div>
                    {content.blessingTop && (
                      <p
                        className="mb-2 text-sm font-semibold"
                        style={{ color: gateAccent, fontFamily: template.typography.serif }}
                      >
                        {content.blessingTop}
                      </p>
                    )}
                    <p className="text-[10px] uppercase tracking-[0.3em]" style={{ color: gateInk }}>
                      {content.eyebrow}
                    </p>
                    <h2
                      className="mt-2.5 text-3xl leading-tight"
                      style={{ fontFamily: template.typography.display, color: gateInk }}
                    >
                      {content.brideName}
                      <span
                        className="my-0.5 block text-2xl"
                        style={{ fontFamily: template.typography.script, color: gateAccent }}
                      >
                        {content.connector}
                      </span>
                      {content.groomName}
                    </h2>
                    <p className="mt-1.5 text-xs opacity-85" style={{ color: gateInk }}>
                      {content.displayDate}
                    </p>
                  </div>

                  {waxSealMedal('h-28 w-28')}

                  <div className="space-y-2">
                    {guestSalutation}
                    <p
                      className="text-[10px] font-semibold uppercase tracking-[0.3em]"
                      style={{ color: gateInk }}
                    >
                      Tap to Part Royal Doors
                    </p>
                  </div>
                </motion.div>
              </div>
            ) : template.gate === 'envelope-flap' ? (
              /* ==================== MECHANIC: 3D ENVELOPE FLAP ==================== */
              <div
                className="relative flex h-full w-full flex-col items-center justify-between py-10 px-5"
                style={{ backgroundColor: template.palette.envelope }}
              >
                <motion.div
                  initial={{ y: '28%', opacity: 0 }}
                  animate={{
                    y: unlocking ? '-14%' : '26%',
                    scale: unlocking ? 1.02 : 0.94,
                    opacity: unlocking ? 1 : 0,
                  }}
                  transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                  className="pointer-events-none absolute inset-x-6 top-[14%] z-15 flex h-[54%] flex-col items-center justify-center rounded-2xl border p-6 text-center shadow-2xl"
                  style={{
                    backgroundColor: template.palette.surface,
                    borderColor: 'rgba(160, 130, 80, 0.3)',
                    color: template.palette.ink,
                  }}
                >
                  <img
                    src={template.ornaments.dividerCrest}
                    alt=""
                    className="mb-2 h-5 w-auto object-contain opacity-85"
                  />
                  <p className="text-[9px] uppercase tracking-[0.28em]" style={{ color: template.palette.accent }}>
                    {content.eyebrow}
                  </p>
                  <p className="mt-2 text-2xl leading-tight" style={{ fontFamily: template.typography.display }}>
                    {content.brideName} {content.connector} {content.groomName}
                  </p>
                </motion.div>

                <div
                  className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[58%] overflow-hidden shadow-[0_-12px_28px_rgba(0,0,0,0.2)]"
                  style={{
                    clipPath: 'polygon(0% 10%, 50% 30%, 100% 10%, 100% 100%, 0% 100%)',
                    backgroundColor: template.palette.envelope,
                  }}
                >
                  <div
                    className={`absolute inset-0 bg-repeat ${
                      darkEnv ? 'opacity-22 mix-blend-soft-light' : 'opacity-45 mix-blend-multiply'
                    }`}
                    style={{
                      backgroundImage: `url(${template.ornaments.paperTexture})`,
                      backgroundSize: '300px 300px',
                    }}
                  />
                </div>

                <motion.div
                  style={{
                    transformOrigin: '50% 0%',
                    clipPath: 'polygon(0% 0%, 100% 0%, 100% 34%, 50% 56%, 0% 34%)',
                    backgroundColor: template.palette.envelopeFlap,
                    filter: 'drop-shadow(0 12px 18px rgba(0,0,0,0.24))',
                  }}
                  animate={{ rotateX: unlocking ? 180 : 0, opacity: unlocking ? 0.15 : 1 }}
                  transition={{ duration: 0.82, ease: [0.4, 0, 0.2, 1] }}
                  className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center pt-10 px-6 text-center"
                >
                  <p
                    className="text-[9px] uppercase tracking-[0.26em]"
                    style={{ color: gateAccent }}
                  >
                    {content.eyebrow}
                  </p>
                  <div
                    className="mt-2 leading-[1.1] uppercase tracking-[0.06em]"
                    style={{
                      fontFamily: template.typography.display,
                      color: gateInk,
                      fontSize: 'clamp(1.25rem, 5.6vw, 1.65rem)',
                    }}
                  >
                    <span className="block">{content.brideName}</span>
                    <span
                      className="my-0.5 block text-lg normal-case"
                      style={{ fontFamily: template.typography.script, color: gateAccent }}
                    >
                      {content.connector}
                    </span>
                    <span className="block">{content.groomName}</span>
                  </div>
                  <p className="mt-1.5 text-[10px] tracking-[0.26em]" style={{ color: gateInk }}>
                    {dotDate}
                  </p>
                </motion.div>

                <div className="relative z-40 my-auto pt-12">
                  {waxSealMedal('h-38 w-38')}
                </div>

                <div className="relative z-40 space-y-2 text-center">
                  {guestSalutation}
                  <p
                    className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.32em]"
                    style={{ color: gateInk }}
                  >
                    <MailOpen className="h-3.5 w-3.5" /> Tap The Seal To Open
                  </p>
                </div>
              </div>
            ) : (
              /* ==================== MECHANIC: EMBOSSED 4-FLAP WAX SEAL & ARCH RELIEF ==================== */
              <div className="relative flex h-full w-full flex-col justify-between">
                {/* Underlying Preview */}
                <div
                  className="absolute inset-4 flex flex-col items-center justify-center rounded-2xl p-6 text-center"
                  style={{
                    backgroundColor: template.palette.surface,
                    color: template.palette.ink,
                  }}
                >
                  <p className="text-[10px] uppercase tracking-[0.28em]" style={{ color: template.palette.accent }}>
                    {content.eyebrow}
                  </p>
                  <p className="mt-2 text-2xl" style={{ fontFamily: template.typography.display }}>
                    {content.brideName} {content.connector} {content.groomName}
                  </p>
                </div>

                {/* Left & Right 3D Embossed Botanical / Arabesque Relief Flaps (Matches ivory-seal & emerald-nikah!) */}
                <motion.div
                  animate={{ x: unlocking ? '-104%' : '0%' }}
                  transition={{ duration: 0.85, ease: [0.4, 0, 0.2, 1] }}
                  className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
                  style={{
                    clipPath: 'polygon(0% 0%, 53% 50%, 0% 100%)',
                    backgroundColor: template.palette.envelope,
                  }}
                >
                  <img
                    src={
                      template.layout === 'nikah-arabesque'
                        ? '/images/envelopes/emboss-arabesque-sides.png'
                        : '/images/envelopes/emboss-peony-sides.png'
                    }
                    alt=""
                    className={`h-full w-full object-cover ${
                      darkEnv ? 'opacity-55 mix-blend-screen' : 'opacity-65 mix-blend-multiply'
                    }`}
                  />
                </motion.div>

                <motion.div
                  animate={{ x: unlocking ? '104%' : '0%' }}
                  transition={{ duration: 0.85, ease: [0.4, 0, 0.2, 1] }}
                  className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
                  style={{
                    clipPath: 'polygon(100% 0%, 47% 50%, 100% 100%)',
                    backgroundColor: template.palette.envelope,
                  }}
                >
                  <img
                    src={
                      template.layout === 'nikah-arabesque'
                        ? '/images/envelopes/emboss-arabesque-sides.png'
                        : '/images/envelopes/emboss-peony-sides.png'
                    }
                    alt=""
                    className={`h-full w-full object-cover ${
                      darkEnv ? 'opacity-55 mix-blend-screen' : 'opacity-65 mix-blend-multiply'
                    }`}
                  />
                </motion.div>

                {/* Top Flap */}
                <motion.div
                  style={{
                    transformOrigin: '50% 0%',
                    clipPath: 'polygon(0% 0%, 100% 0%, 50% 54%)',
                    backgroundColor: template.palette.envelopeFlap,
                    backgroundImage: darkEnv
                      ? 'linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(0,0,0,0.28) 100%)'
                      : 'linear-gradient(180deg, rgba(255,255,255,0.48) 0%, rgba(0,0,0,0.05) 100%)',
                  }}
                  animate={{ rotateX: unlocking ? 115 : 0, opacity: unlocking ? 0 : 1 }}
                  transition={{ duration: 0.88, ease: [0.4, 0, 0.2, 1] }}
                  className="absolute inset-0 z-20 flex flex-col items-center pt-10 px-6 text-center"
                >
                  {content.blessingTop && (
                    <p
                      className="mb-1.5 text-sm font-medium tracking-wide"
                      style={{ color: gateAccent, fontFamily: template.typography.serif }}
                    >
                      {content.blessingTop}
                    </p>
                  )}
                  <p
                    className="text-[9px] uppercase tracking-[0.28em]"
                    style={{ color: gateAccent }}
                  >
                    {content.eyebrow}
                  </p>
                  <div
                    className="mt-2.5 leading-[1.12] uppercase tracking-[0.06em]"
                    style={{
                      fontFamily: template.typography.display,
                      color: gateInk,
                      fontSize: 'clamp(1.35rem, 6.2vw, 1.85rem)',
                    }}
                  >
                    <span className="block">{content.brideName}</span>
                    <span
                      className="my-0.5 block text-xl normal-case"
                      style={{ fontFamily: template.typography.script, color: gateAccent }}
                    >
                      {content.connector}
                    </span>
                    <span className="block">{content.groomName}</span>
                  </div>
                  <p className="mt-2 text-[10px] tracking-[0.28em]" style={{ color: gateInk }}>
                    {dotDate}
                  </p>
                </motion.div>

                {/* Bottom Flap */}
                <motion.div
                  style={{
                    transformOrigin: '50% 100%',
                    clipPath: 'polygon(0% 100%, 50% 46%, 100% 100%)',
                    backgroundColor: template.palette.envelope,
                  }}
                  animate={{ rotateX: unlocking ? -115 : 0, opacity: unlocking ? 0 : 1 }}
                  transition={{ duration: 0.88, ease: [0.4, 0, 0.2, 1] }}
                  className="absolute inset-0 z-20 flex flex-col items-center justify-end pb-10 px-5 text-center space-y-2"
                >
                  {guestSalutation}
                  <p
                    className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.32em] opacity-85"
                    style={{ color: gateInk }}
                  >
                    <Sparkles className="h-3 w-3" /> Tap The Seal To Open
                  </p>
                </motion.div>

                {/* Center Glowing Wax Seal */}
                <div className="pointer-events-none absolute top-1/2 left-1/2 z-30 -translate-x-1/2 -translate-y-1/2">
                  {waxSealMedal('h-36 w-36')}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
