import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { LockOpen, MailOpen, Sparkles, Users, Volume2, VolumeX } from 'lucide-react';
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
  contained?: boolean;
  onUnlock: (playAudio: boolean) => void;
}

export function CoverGate({
  template,
  content,
  guest,
  isOpen,
  musicEnabled,
  contained = false,
  onUnlock,
}: CoverGateProps) {
  const [unlocking, setUnlocking] = useState(false);
  const [wantMusic, setWantMusic] = useState(true);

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
      window.setTimeout(() => setUnlocking(false), 350);
    }, 1180);
  };

  /* Spring-physics embossed guest personalization plaque */
  const guestPlaque = (
    <motion.div
      initial={{ scale: 0.88, y: 16, opacity: 0 }}
      animate={{ scale: 1, y: 0, opacity: unlocking ? 0 : 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 28, delay: 0.12 }}
      className="mx-auto w-full max-w-[290px] rounded-2xl border px-4 py-2.5 text-center shadow-sm backdrop-blur-xs"
      style={{
        borderColor: darkEnv ? 'rgba(246, 224, 170, 0.32)' : 'rgba(90, 68, 42, 0.2)',
        backgroundColor: darkEnv ? 'rgba(10, 14, 24, 0.48)' : 'rgba(255, 253, 249, 0.84)',
      }}
    >
      <p
        className="text-[9px] uppercase tracking-[0.28em] opacity-75"
        style={{ color: gateInk, fontFamily: template.typography.sans }}
      >
        Exclusively Prepared For
      </p>
      <p
        className="mt-0.5 text-xl leading-snug break-words"
        style={{ color: gateAccent, fontFamily: template.typography.script }}
      >
        {guest.name}
      </p>
      {guest.hasExplicitGuest && (
        <span
          className="mt-1 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.18em]"
          style={{
            backgroundColor: darkEnv ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.06)',
            color: gateInk,
          }}
        >
          <Users className="h-2.5 w-2.5" /> {guest.seats}{' '}
          {guest.seats === 1 ? 'Seat Reserved' : 'Seats Reserved'}
        </span>
      )}
    </motion.div>
  );

  const waxSealMedal = (sizeCls = 'h-32 w-32') => (
    <motion.div
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.94 }}
      animate={
        unlocking
          ? { rotate: 195, scale: 0.35, opacity: 0 }
          : { rotate: 0, scale: [1, 1.025, 1], opacity: 1 }
      }
      transition={
        unlocking
          ? { duration: 0.58, ease: [0.32, 0, 0.2, 1] }
          : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
      }
      className={`relative ${sizeCls} flex items-center justify-center select-none`}
    >
      <img
        src={template.ornaments.waxSeal}
        alt=""
        draggable={false}
        className="h-full w-full object-contain drop-shadow-[0_16px_24px_rgba(0,0,0,0.38)]"
        style={template.ornaments.sealFilter ? { filter: template.ornaments.sealFilter } : undefined}
      />
      {!template.ornaments.waxSeal.includes('heart') && (
        <span
          className="pointer-events-none absolute inset-0 flex items-center justify-center text-[13px] font-semibold tracking-[0.12em]"
          style={{
            fontFamily: template.typography.display,
            color: template.ornaments.waxSeal.includes('pearl') ? '#4A3A28' : '#FBF0D4',
            textShadow: '0 1px 2px rgba(0,0,0,0.55)',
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
          key={`gate-${template.id}-${template.gate}`}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } }}
          className={`${
            contained ? 'absolute' : 'fixed'
          } inset-0 z-50 flex items-center justify-center overflow-hidden select-none`}
          style={{ backgroundColor: template.palette.backdrop }}
        >
          {/* Ambient Blurred Stage Behind Mobile Card on Desktop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-45 blur-3xl"
            style={{
              background: `radial-gradient(circle at 50% 35%, ${template.palette.accent}, ${template.palette.envelope} 65%, ${template.palette.backdrop})`,
            }}
          />

          {/* Centered Mobile-First Luxury Gate Frame (100vw <480px, max-w-[430px] >=480px) */}
          <div
            onClick={triggerOpen}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && triggerOpen()}
            aria-label={`Open ${template.name} invitation`}
            className="relative h-full w-full min-[480px]:max-w-[430px] mx-auto overflow-hidden cursor-pointer shadow-[0_25px_70px_-15px_rgba(0,0,0,0.55)]"
            style={{
              perspective: '1300px',
              backgroundColor: template.palette.envelope,
              backgroundImage: `url(${template.ornaments.paperTexture})`,
              backgroundSize: darkEnv ? 'cover' : '320px 320px',
            }}
          >
            {/* Audio Preference Pill */}
            {musicEnabled && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setWantMusic((v) => !v);
                }}
                aria-label={wantMusic ? 'Mute ambient music' : 'Enable ambient music'}
                className="absolute right-3.5 top-3.5 z-50 grid h-9 w-9 place-items-center rounded-full border border-white/25 bg-black/30 text-white backdrop-blur-md hover:bg-black/45 cursor-pointer"
              >
                {wantMusic ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 opacity-65" />}
              </button>
            )}

            {/* ==================== MECHANIC 1: WAX-SEAL (4-Flap Embossed Unfold) ==================== */}
            {(template.gate === 'wax-seal' || template.gate === 'direct-scroll') && (
              <div className="relative h-full w-full flex flex-col justify-between">
                {/* Underlying Couple Card Preview Revealed as Flaps Unfold */}
                <div
                  className="absolute inset-4 rounded-2xl flex flex-col items-center justify-center p-6 text-center"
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

                {/* Left & Right Embossed Flaps */}
                <motion.div
                  animate={{ x: unlocking ? '-104%' : '0%' }}
                  transition={{ duration: 0.85, ease: [0.4, 0, 0.2, 1] }}
                  className="pointer-events-none absolute inset-0 z-10"
                  style={{
                    clipPath: 'polygon(0% 0%, 53% 50%, 0% 100%)',
                    backgroundColor: template.palette.envelope,
                    boxShadow: 'inset -6px 0 18px rgba(0,0,0,0.2)',
                  }}
                >
                  {template.ornaments.embossOverlay && (
                    <img
                      src={template.ornaments.embossOverlay}
                      alt=""
                      className="h-full w-full object-cover opacity-85"
                    />
                  )}
                </motion.div>

                <motion.div
                  animate={{ x: unlocking ? '104%' : '0%' }}
                  transition={{ duration: 0.85, ease: [0.4, 0, 0.2, 1] }}
                  className="pointer-events-none absolute inset-0 z-10"
                  style={{
                    clipPath: 'polygon(100% 0%, 47% 50%, 100% 100%)',
                    backgroundColor: template.palette.envelope,
                  }}
                >
                  {template.ornaments.embossOverlay && (
                    <img
                      src={template.ornaments.embossOverlay}
                      alt=""
                      className="h-full w-full object-cover opacity-85"
                    />
                  )}
                </motion.div>

                {/* Top Card Flap Unfolding Upward (rotateX) */}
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
                      className="block text-xl my-0.5 normal-case"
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

                {/* Bottom Card Flap Unfolding Downward (rotateX) */}
                <motion.div
                  style={{
                    transformOrigin: '50% 100%',
                    clipPath: 'polygon(0% 100%, 50% 46%, 100% 100%)',
                    backgroundColor: template.palette.envelope,
                  }}
                  animate={{ rotateX: unlocking ? -115 : 0, opacity: unlocking ? 0 : 1 }}
                  transition={{ duration: 0.88, ease: [0.4, 0, 0.2, 1] }}
                  className="absolute inset-0 z-20 flex flex-col items-center justify-end pb-8 px-5 text-center"
                >
                  {guestPlaque}
                  <p
                    className="mt-3 text-[10px] font-semibold uppercase tracking-[0.32em] opacity-85"
                    style={{ color: gateInk }}
                  >
                    Tap Wax Seal to Unseal
                  </p>
                </motion.div>

                {/* Center Wax Seal */}
                <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-30">
                  {waxSealMedal('h-34 w-34')}
                </div>
              </div>
            )}

            {/* ==================== MECHANIC 2: ENVELOPE-FLAP (180deg Flap + Rising Card) ==================== */}
            {template.gate === 'envelope-flap' && (
              <div
                className="relative h-full w-full flex flex-col items-center justify-between py-10 px-5"
                style={{ backgroundColor: template.palette.envelope }}
              >
                {/* Inner Letterpress Card Sliding Vertically Out of Pocket on Unlock */}
                <motion.div
                  initial={{ y: '28%', opacity: 0 }}
                  animate={{
                    y: unlocking ? '-14%' : '26%',
                    scale: unlocking ? 1.02 : 0.94,
                    opacity: unlocking ? 1 : 0,
                  }}
                  transition={{ duration: 0.92, ease: [0.22, 1, 0.36, 1] }}
                  className="pointer-events-none absolute inset-x-6 top-[14%] h-[54%] rounded-2xl border p-6 text-center shadow-2xl flex flex-col items-center justify-center z-15"
                  style={{
                    backgroundColor: template.palette.surface,
                    borderColor: 'rgba(160, 130, 80, 0.3)',
                    color: template.palette.ink,
                  }}
                >
                  <img
                    src={template.ornaments.dividerCrest}
                    alt=""
                    className="h-5 w-auto object-contain mb-2 opacity-85"
                  />
                  <p className="text-[9px] uppercase tracking-[0.28em]" style={{ color: template.palette.accent }}>
                    {content.eyebrow}
                  </p>
                  <p className="mt-2 text-2xl leading-tight" style={{ fontFamily: template.typography.display }}>
                    {content.brideName} {content.connector} {content.groomName}
                  </p>
                  <p className="mt-1.5 text-xs" style={{ color: template.palette.muted }}>
                    {content.displayDate}
                  </p>
                </motion.div>

                {/* Lower Pocket Body */}
                <div
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-[58%] z-20 overflow-hidden shadow-[0_-12px_28px_rgba(0,0,0,0.2)]"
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

                {/* Top Triangular Flap Opening Upward (rotateX(180deg)) */}
                <motion.div
                  style={{
                    transformOrigin: '50% 0%',
                    clipPath: 'polygon(0% 0%, 100% 0%, 100% 34%, 50% 56%, 0% 34%)',
                    backgroundColor: template.palette.envelopeFlap,
                    filter: 'drop-shadow(0 12px 18px rgba(0,0,0,0.24))',
                  }}
                  animate={{ rotateX: unlocking ? 180 : 0, opacity: unlocking ? 0.15 : 1 }}
                  transition={{ duration: 0.82, ease: [0.4, 0, 0.2, 1] }}
                  className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center pt-9 px-6 text-center"
                >
                  {content.blessingTop && (
                    <p
                      className="text-xs font-medium mb-1"
                      style={{ color: gateAccent, fontFamily: template.typography.serif }}
                    >
                      {content.blessingTop}
                    </p>
                  )}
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
                      className="block text-lg my-0.5 normal-case"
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

                {/* Center Wax / Pearl-Heart Seal */}
                <div className="relative z-40 my-auto pt-12">
                  {waxSealMedal('h-36 w-36')}
                </div>

                {/* Guest Plaque & CTA at Foot */}
                <div className="relative z-40 w-full space-y-2.5 text-center">
                  {guestPlaque}
                  <p
                    className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.32em]"
                    style={{ color: gateInk }}
                  >
                    <MailOpen className="h-3.5 w-3.5" /> Tap Seal to Open Envelope
                  </p>
                </div>
              </div>
            )}

            {/* ==================== MECHANIC 3: ROYAL-DOORS (Left/Right Swing Open) ==================== */}
            {template.gate === 'royal-doors' && (
              <div className="relative h-full w-full overflow-hidden">
                {/* Warm Sanctuary / Poruwa Light Behind Doors */}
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

                {/* Left Ornate Door */}
                <motion.div
                  style={{
                    transformOrigin: '0% 50%',
                    backgroundColor: template.palette.envelope,
                  }}
                  animate={{ rotateY: unlocking ? -105 : 0 }}
                  transition={{ duration: 1.05, ease: [0.32, 0.72, 0, 1] }}
                  className="absolute inset-y-0 left-0 w-1/2 z-20 overflow-hidden border-r p-3.5 shadow-2xl"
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

                {/* Right Ornate Door */}
                <motion.div
                  style={{
                    transformOrigin: '100% 50%',
                    backgroundColor: template.palette.envelope,
                  }}
                  animate={{ rotateY: unlocking ? 105 : 0 }}
                  transition={{ duration: 1.05, ease: [0.32, 0.72, 0, 1] }}
                  className="absolute inset-y-0 right-0 w-1/2 z-20 overflow-hidden border-l p-3.5 shadow-2xl"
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

                {/* Center Plaque & Clasp Over Doors */}
                <motion.div
                  animate={{ opacity: unlocking ? 0 : 1, scale: unlocking ? 0.9 : 1 }}
                  transition={{ duration: 0.42 }}
                  className="relative z-30 h-full w-full flex flex-col items-center justify-between py-12 px-6 text-center"
                >
                  <div>
                    {content.blessingTop && (
                      <p
                        className="text-sm font-semibold mb-2"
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
                        className="block text-2xl my-0.5"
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

                  <div className="w-full space-y-2.5">
                    {guestPlaque}
                    <p
                      className="text-[10px] font-semibold uppercase tracking-[0.3em]"
                      style={{ color: gateInk }}
                    >
                      Tap to Part Royal Doors
                    </p>
                  </div>
                </motion.div>
              </div>
            )}

            {/* ==================== MECHANIC 4: ARCH-VEIL (Parting Silk Veil & Arch) ==================== */}
            {template.gate === 'arch-veil' && (
              <div className="relative h-full w-full flex flex-col items-center justify-between py-11 px-6 text-center overflow-hidden">
                {/* Softly Blurred Hero Glimpse Behind Silk Veil */}
                <img
                  src={content.heroImage}
                  alt=""
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover scale-105 blur-md opacity-30"
                />

                {/* Left & Right Translucent Silk Veils */}
                <motion.div
                  animate={{ x: unlocking ? '-105%' : '0%', opacity: unlocking ? 0 : 0.92 }}
                  transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
                  className="pointer-events-none absolute inset-y-0 left-0 w-1/2 z-10 backdrop-blur-md"
                  style={{
                    background: `linear-gradient(90deg, ${template.palette.canvas}, ${template.palette.envelope}dd)`,
                  }}
                />
                <motion.div
                  animate={{ x: unlocking ? '105%' : '0%', opacity: unlocking ? 0 : 0.92 }}
                  transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
                  className="pointer-events-none absolute inset-y-0 right-0 w-1/2 z-10 backdrop-blur-md"
                  style={{
                    background: `linear-gradient(270deg, ${template.palette.canvas}, ${template.palette.envelope}dd)`,
                  }}
                />

                {/* Raster Header Garland or Floral Corners */}
                {template.ornaments.headerBanner ? (
                  <img
                    src={template.ornaments.headerBanner}
                    alt=""
                    className="pointer-events-none absolute inset-x-0 top-0 w-full h-14 object-cover z-20"
                  />
                ) : (
                  template.ornaments.floralCorner && (
                    <img
                      src={template.ornaments.floralCorner}
                      alt=""
                      className="pointer-events-none absolute -left-6 -top-6 h-44 w-44 object-contain z-20 opacity-90"
                      style={
                        template.ornaments.cornerFilter
                          ? { filter: template.ornaments.cornerFilter }
                          : undefined
                      }
                    />
                  )
                )}

                {/* Metallic Arch Frame Overlay */}
                {template.ornaments.archFrame && (
                  <motion.img
                    animate={{ scale: unlocking ? 1.14 : 1, opacity: unlocking ? 0 : 0.85 }}
                    transition={{ duration: 0.85 }}
                    src={template.ornaments.archFrame}
                    alt=""
                    className="pointer-events-none absolute inset-4 h-[calc(100%-2rem)] w-[calc(100%-2rem)] object-fill z-20"
                  />
                )}

                <motion.div
                  animate={{ opacity: unlocking ? 0 : 1, y: unlocking ? -16 : 0 }}
                  className="relative z-30 pt-8 space-y-2"
                >
                  {content.blessingTop && (
                    <p
                      className="text-sm font-medium"
                      style={{ color: gateAccent, fontFamily: template.typography.serif }}
                    >
                      {content.blessingTop}
                    </p>
                  )}
                  <p className="text-[10px] uppercase tracking-[0.3em]" style={{ color: gateInk }}>
                    {content.eyebrow}
                  </p>
                  <h2
                    className="pt-2 text-3xl leading-tight"
                    style={{ fontFamily: template.typography.display, color: gateInk }}
                  >
                    {content.brideName}
                    <span
                      className="block text-2xl my-1"
                      style={{ fontFamily: template.typography.script, color: gateAccent }}
                    >
                      {content.connector}
                    </span>
                    {content.groomName}
                  </h2>
                  <p className="text-xs opacity-80" style={{ color: gateInk }}>
                    {content.displayDate}
                  </p>
                </motion.div>

                <motion.div
                  animate={{ opacity: unlocking ? 0 : 1, scale: unlocking ? 0.85 : 1 }}
                  className="relative z-30"
                >
                  <span
                    className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-[10px] font-semibold uppercase tracking-[0.26em] text-white shadow-lg"
                    style={{ backgroundColor: template.palette.accent }}
                  >
                    <Sparkles className="h-3.5 w-3.5" /> Enter Celebration
                  </span>
                </motion.div>

                <div className="relative z-30 w-full">{guestPlaque}</div>
              </div>
            )}

            {/* ==================== MECHANIC 5: TACTICAL-BRIEFING (Wings of Honour) ==================== */}
            {template.gate === 'tactical-briefing' && (
              <div
                className="relative h-full w-full flex flex-col items-center justify-center p-6"
                style={{
                  backgroundColor: '#08152B',
                  backgroundImage: `url(${template.ornaments.paperTexture})`,
                  backgroundSize: 'cover',
                }}
              >
                <motion.div
                  animate={{
                    y: unlocking ? -70 : 0,
                    scale: unlocking ? 1.04 : 1,
                    opacity: unlocking ? 0 : 1,
                  }}
                  transition={{ duration: 0.75 }}
                  className="relative w-full rounded-xl border-2 border-[#8C7048] bg-[#DFC9A3] p-5 text-[#2A1F14] shadow-2xl"
                  style={{ fontFamily: template.typography.mono }}
                >
                  <div className="flex items-center justify-between border-b border-[#2A1F14]/25 pb-2.5">
                    <span className="-rotate-1 border-2 border-[#9E1B1B] px-2 py-0.5 text-[10px] font-bold tracking-[0.2em] text-[#9E1B1B]">
                      TOP SECRET // EYES ONLY
                    </span>
                    <span className="text-[10px] tracking-[0.18em]">SLAF-2027</span>
                  </div>

                  {template.ornaments.headerBanner && (
                    <img
                      src={template.ornaments.headerBanner}
                      alt=""
                      className="mx-auto mt-4 h-14 w-auto object-contain"
                    />
                  )}

                  <div className="mt-4 grid grid-cols-2 gap-2.5 text-[11px]">
                    <div>
                      <span className="block text-[9px] tracking-[0.18em] text-[#6E563B]">
                        OPERATION
                      </span>
                      <strong>BLUE WINGS</strong>
                    </div>
                    <div>
                      <span className="block text-[9px] tracking-[0.18em] text-[#6E563B]">
                        STATUS
                      </span>
                      <strong className="text-[#185A34]">
                        {unlocking ? 'CLEARANCE GRANTED' : 'STANDBY'}
                      </strong>
                    </div>
                  </div>

                  <div className="mt-4 rounded-lg border border-[#2A1F14]/20 bg-[#EAD9BE] p-3 text-[11px] leading-relaxed">
                    Ceremonial union of{' '}
                    <strong>
                      {content.brideName} {content.connector} {content.groomName}
                    </strong>
                    <br />
                    <span className="text-[10px] text-[#5C4630]">{content.displayDate}</span>
                  </div>

                  <div className="mt-4">
                    <motion.div
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                      className="rounded-lg border border-[#2A1F14]/25 bg-white/65 px-3 py-2 text-center"
                    >
                      <span className="block text-[9px] tracking-[0.2em] text-[#6E563B]">
                        CLEARED OPERATIVE
                      </span>
                      <strong className="text-xs">{guest.name}</strong>
                    </motion.div>
                  </div>

                  <div className="mt-4 w-full flex items-center justify-center gap-2 rounded-md bg-[#1F170E] py-3 text-[11px] font-bold uppercase tracking-[0.26em] text-[#E6C77A]">
                    <LockOpen className="h-3.5 w-3.5" /> ◆ Unlock Briefing ◆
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
