import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Volume2, VolumeX } from 'lucide-react';
import floralCorner from '../assets/botanical-roses-corner.svg';
import { THEME_PALETTES } from '../config/presets';
import { resolveThemeArtwork, THEME_CARD_TEXTURES, WAX_SEAL_URLS } from '../config/themeArtworks';
import type { EventConfig, IntroStyle } from '../types/event';
import { AnimeAirForceCrest } from './AnimePrimitives';
import { EnvelopePetalBurst } from './FlowerPetals';
import { BotanicalDivider } from './Ornament';

interface EnvelopeIntroProps {
  config: EventConfig;
  guestName: string;
  isOpen: boolean;
  contained?: boolean;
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
  contained = false,
  onStartOpening,
  onOpen,
}: EnvelopeIntroProps) {
  const [stage, setStage] = useState<'idle' | 'flap' | 'rising'>('idle');
  const [enableSound, setEnableSound] = useState(true);

  const recipient = guestName || config.envelope.recipientDefault;
  const palette = THEME_PALETTES[config.themeId] ?? THEME_PALETTES['ivory-gold'];
  const artwork = resolveThemeArtwork(config);
  const introStyle: IntroStyle = config.introStyle ?? palette.introStyle ?? 'envelope';

  const texturedSurfaceStyle = {
    backgroundImage: `url(${artwork.cardTextureUrl})`,
    backgroundSize: artwork.isDarkSurface ? 'cover' : '280px 280px',
    backgroundPosition: 'center',
  } as const;

  const handleTriggerOpen = () => {
    if (stage !== 'idle') return;
    setStage('flap');
    // Immediately trigger petal shower across the whole screen on click
    onStartOpening?.();

    const riseMs = introStyle === 'envelope' ? 480 : 180;
    const doneMs = introStyle === 'envelope' ? 1650 : 1250;

    window.setTimeout(() => {
      setStage('rising');
    }, riseMs);
    window.setTimeout(() => {
      onOpen(enableSound && config.music.enabled);
      window.setTimeout(() => setStage('idle'), 600);
    }, doneMs);
  };

  const haloAuraAndBurst = (
    <>
      {/* Ambient Rotating Filigree Golden Halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[125%] aspect-square flex items-center justify-center -z-10"
      >
        <div
          className="absolute inset-[14%] rounded-full animate-halo-pulse blur-2xl"
          style={{
            background:
              'radial-gradient(circle, color-mix(in srgb, var(--color-accent) 34%, transparent) 0%, transparent 70%)',
          }}
        />
        <svg
          viewBox="0 0 400 400"
          fill="none"
          className="w-full h-full text-[var(--color-accent)]/35 animate-halo-spin"
        >
          <circle
            cx="200"
            cy="200"
            r="186"
            stroke="currentColor"
            strokeWidth="0.9"
            strokeDasharray="3 6"
          />
          <circle
            cx="200"
            cy="200"
            r="172"
            stroke="currentColor"
            strokeWidth="0.6"
            opacity="0.7"
          />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <g key={deg} transform={`rotate(${deg} 200 200)`}>
              <path
                d="M200 8 L203 18 L200 23 L197 18 Z"
                fill="currentColor"
                opacity="0.75"
              />
            </g>
          ))}
        </svg>
      </div>

      {/* Expanding Radiant Golden Halo Shockwaves on Click */}
      <AnimatePresence>
        {stage !== 'idle' && (
          <>
            <motion.div
              key="halo-burst-1"
              initial={{ scale: 0.35, opacity: 0.9 }}
              animate={{ scale: 2.15, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.25, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full border-2 border-[var(--color-accent)]/70 z-40"
              style={{
                boxShadow:
                  '0 0 55px 12px color-mix(in srgb, var(--color-accent) 40%, transparent)',
              }}
            />
            <motion.div
              key="halo-burst-2"
              initial={{ scale: 0.2, opacity: 0.75 }}
              animate={{ scale: 1.75, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.05, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full z-40"
              style={{
                background:
                  'radial-gradient(circle, rgba(255,244,210,0.65) 0%, color-mix(in srgb, var(--color-accent) 28%, transparent) 45%, transparent 72%)',
              }}
            />
          </>
        )}
      </AnimatePresence>

      <EnvelopePetalBurst
        active={stage !== 'idle'}
        eventType={config.eventType}
        particleStyle={config.particleStyle}
      />
    </>
  );

  const isGoldWax = artwork.waxSealUrl === WAX_SEAL_URLS.gold;

  const waxSealButton = (
    <motion.button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        handleTriggerOpen();
      }}
      whileHover={{ scale: 1.07 }}
      whileTap={{ scale: 0.94 }}
      animate={{
        opacity: stage !== 'idle' ? 0 : 1,
        scale: stage !== 'idle' ? 0.72 : 1,
      }}
      transition={{ duration: 0.32 }}
      className="relative flex h-24 w-24 @sm:h-28 @sm:w-28 items-center justify-center rounded-full cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[var(--color-accent)]"
      aria-label={config.envelope.buttonLabel}
    >
      <motion.span
        animate={{ scale: [1, 1.38], opacity: [0.6, 0] }}
        transition={{ duration: 2.3, repeat: Infinity, ease: 'easeOut' }}
        className="pointer-events-none absolute inset-2 rounded-full border border-[#edd29b]"
      />
      <motion.span
        animate={{ scale: [1, 1.56], opacity: [0.38, 0] }}
        transition={{ duration: 2.3, delay: 0.65, repeat: Infinity, ease: 'easeOut' }}
        className="pointer-events-none absolute inset-2 rounded-full border border-[#edd29b]/70"
      />
      <img
        src={artwork.waxSealUrl}
        alt=""
        aria-hidden="true"
        draggable={false}
        className="h-full w-full object-contain pointer-events-none select-none"
        style={{ filter: 'drop-shadow(0 14px 24px rgba(18, 12, 8, 0.42))' }}
      />
      {config.envelope.sealMonogram && (
        <span
          className="pointer-events-none absolute inset-0 flex items-center justify-center font-serif-display font-semibold text-[13px] @sm:text-[15px] tracking-[0.14em] select-none"
          style={
            isGoldWax
              ? {
                  color: '#4e330b',
                  textShadow:
                    '0 1px 0 rgba(255, 245, 212, 0.72), 0 -1px 1px rgba(45, 26, 4, 0.45)',
                }
              : {
                  color: '#f8e4b0',
                  textShadow:
                    '0 1.5px 2px rgba(0, 0, 0, 0.72), 0 -0.5px 0 rgba(255, 248, 224, 0.48)',
                }
          }
        >
          {config.envelope.sealMonogram}
        </span>
      )}
    </motion.button>
  );

  return (
    <AnimatePresence>
      {!isOpen && (
        <motion.div
          key="envelope-overlay"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            scale: 1.04,
            filter: 'blur(6px)',
            transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] },
          }}
          className={`${contained ? 'absolute inset-0 z-30' : 'fixed inset-0 z-40'
            } flex items-center justify-center bg-[var(--color-bg)] paper-grain p-4 sm:p-6 overflow-hidden select-none`}
          role="dialog"
          aria-modal="true"
          aria-label="Personal Invitation Envelope"
        >
          {/* Warm ambient theme backdrop wash */}
          <div
            className="pointer-events-none absolute inset-0 opacity-80"
            style={{
              background:
                'radial-gradient(circle at 50% 48%, var(--color-accent-soft) 0%, transparent 65%)',
            }}
          />

          {/* Theme-matched subtle radial atmospheric texture (without vertical side seams) */}
          {artwork.heroTextureUrl ? (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 select-none"
              style={{
                background: artwork.isDarkSurface
                  ? 'radial-gradient(ellipse at 50% 45%, color-mix(in srgb, var(--color-accent) 16%, transparent) 0%, rgba(0,0,0,0.45) 100%)'
                  : `radial-gradient(circle at 50% 48%, rgba(255,252,246,0.68) 0%, color-mix(in srgb, var(--color-bg) 94%, transparent) 100%)`,
              }}
            />
          ) : (
            <>
              <img
                src={floralCorner}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 -left-12 w-56 sm:w-80 opacity-[0.12] -rotate-12 grayscale-[30%]"
              />
              <img
                src={floralCorner}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-14 -right-14 w-60 sm:w-80 opacity-[0.12] rotate-165 grayscale-[30%]"
              />
              <motion.img
                src={floralCorner}
                alt=""
                aria-hidden="true"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: stage !== 'idle' ? 0.35 : 0.94, scale: 1 }}
                transition={{ duration: 0.9 }}
                className="pointer-events-none absolute -top-6 -right-6 sm:-top-4 sm:-right-4 w-44 sm:w-64 md:w-76 rotate-180 select-none"
              />
              <motion.img
                src={floralCorner}
                alt=""
                aria-hidden="true"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: stage !== 'idle' ? 0.35 : 0.94, scale: 1 }}
                transition={{ duration: 0.9 }}
                className="pointer-events-none absolute -bottom-6 -left-6 sm:-bottom-4 sm:-left-4 w-44 sm:w-64 md:w-76 select-none"
              />
            </>
          )}

          {/* Subtle floating light motes */}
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

          {/* Outer Stationery Frame */}
          <div className="pointer-events-none absolute inset-4 sm:inset-7 border border-[var(--color-border)] rounded-sm" />

          {/* ==================== VELVET CURTAIN REVEAL (WHEN EXPLICITLY CHOSEN) ==================== */}
          {introStyle === 'velvet-curtain' && (
            <>
              <motion.div
                animate={{ x: stage !== 'idle' ? '-100%' : '0%' }}
                transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-y-0 left-0 w-1/2 envelope-emboss border-r border-[var(--color-accent)]/30 shadow-2xl z-10"
              />
              <motion.div
                animate={{ x: stage !== 'idle' ? '100%' : '0%' }}
                transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-y-0 right-0 w-1/2 envelope-emboss border-l border-[var(--color-accent)]/30 shadow-2xl z-10"
              />
              <div className="relative z-20 w-full max-w-lg flex flex-col items-center text-center px-6">
                <motion.div
                  animate={{ opacity: stage !== 'idle' ? 0 : 1, y: stage !== 'idle' ? -12 : 0 }}
                  transition={{ duration: 0.45 }}
                  className="mb-8"
                >
                  <p className="text-[10px] tracking-[0.34em] uppercase text-[var(--color-muted)]">
                    Exclusively Prepared For
                  </p>
                  <p className="mt-1.5 font-serif-display italic text-2xl sm:text-3xl text-[var(--color-ink)]">
                    {recipient}
                  </p>
                </motion.div>

                <div className="relative flex items-center justify-center w-64 h-64">
                  {haloAuraAndBurst}
                  {waxSealButton}
                </div>

                <motion.div
                  animate={{ opacity: stage !== 'idle' ? 0 : 1 }}
                  className="mt-8 flex flex-col items-center gap-3"
                >
                  <button
                    type="button"
                    onClick={handleTriggerOpen}
                    className="text-[11px] font-medium tracking-[0.28em] uppercase text-[var(--color-ink)] hover:text-[var(--color-accent)] transition-colors cursor-pointer"
                  >
                    Tap Crest to {config.envelope.buttonLabel}
                  </button>
                  {config.music.enabled && (
                    <button
                      type="button"
                      onClick={() => setEnableSound((s) => !s)}
                      className="inline-flex items-center gap-1.5 text-[11px] text-[var(--color-muted)] hover:text-[var(--color-ink)] transition-colors cursor-pointer"
                    >
                      {enableSound ? (
                        <Volume2 className="h-3.5 w-3.5 text-[var(--color-accent)]" />
                      ) : (
                        <VolumeX className="h-3.5 w-3.5" />
                      )}
                      <span>{enableSound ? 'With musical accompaniment' : 'Muted'}</span>
                    </button>
                  )}
                </motion.div>
              </div>
            </>
          )}

          {/* ==================== MONOGRAM GATE (ARCHITECTURAL MINIMAL) ==================== */}
          {introStyle === 'monogram-gate' && (
            <div className="relative z-10 w-full max-w-md flex flex-col items-center text-center">
              <div className="relative w-full stationery-card p-8 sm:p-12 space-y-5 shadow-2xl">
                {haloAuraAndBurst}
                <p className="text-[10px] tracking-[0.34em] uppercase text-[var(--color-muted)]">
                  Exclusively Prepared For
                </p>
                <p className="font-serif-display italic text-2xl sm:text-3xl text-[var(--color-ink)]">
                  {recipient}
                </p>
                <BotanicalDivider />
                <div className="py-3 flex justify-center">{waxSealButton}</div>
                <p className="text-xs text-[var(--color-muted)] max-w-xs mx-auto leading-relaxed">
                  {config.envelope.subline}
                </p>
                {config.music.enabled && (
                  <button
                    type="button"
                    onClick={() => setEnableSound((s) => !s)}
                    className="inline-flex items-center gap-1.5 text-[11px] text-[var(--color-muted)] hover:text-[var(--color-ink)] cursor-pointer"
                  >
                    {enableSound ? (
                      <Volume2 className="h-3.5 w-3.5 text-[var(--color-accent)]" />
                    ) : (
                      <VolumeX className="h-3.5 w-3.5" />
                    )}
                    <span>{enableSound ? 'With musical accompaniment' : 'Muted'}</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* ==================== SILK RIBBON & SEAL UNWRAP (GOLDEN PEONY / MIDNIGHT SILK) ==================== */}
          {introStyle === 'silk-ribbon' && (
            <div className="relative z-10 w-full max-w-lg flex flex-col items-center text-center">
              <motion.div
                animate={{ opacity: stage !== 'idle' ? 0 : 1, y: stage !== 'idle' ? -10 : 0 }}
                className="mb-6"
              >
                <p className="text-[10px] tracking-[0.34em] uppercase text-[var(--color-muted)]">
                  Exclusively Prepared For
                </p>
                <p className="mt-1.5 font-serif-display italic text-2xl sm:text-3xl text-[var(--color-ink)]">
                  {recipient}
                </p>
              </motion.div>

              <div
                className="relative w-full max-w-[460px] stationery-card rounded-2xl shadow-2xl overflow-hidden"
                style={{
                  backgroundImage: `url(${artwork.heroTextureUrl ?? artwork.cardTextureUrl})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background: artwork.isDarkSurface
                      ? 'radial-gradient(circle at 50% 50%, rgba(7, 14, 28, 0.58), rgba(7, 12, 22, 0.72))'
                      : 'radial-gradient(circle at 50% 50%, rgba(255, 252, 246, 0.88), rgba(255, 252, 246, 0.72))',
                  }}
                />
                {haloAuraAndBurst}

                <div className="relative z-10 flex flex-col justify-between px-5 @sm:px-10 pt-9 pb-8 min-h-[370px] @sm:min-h-[420px]">
                  {/* Top Envelope Panel */}
                  <div className="space-y-2.5 text-center min-w-0">
                    {artwork.isAirforce && (
                      <AnimeAirForceCrest className="mx-auto w-44 @sm:w-52 h-16 @sm:h-20" />
                    )}
                    <p className="text-[9px] @sm:text-[10px] tracking-[0.28em] uppercase text-[var(--color-accent)] font-semibold">
                      {config.envelope.headline}
                    </p>
                    <h1
                      className="font-serif-display font-light text-[var(--color-ink)] leading-snug break-words px-2"
                      style={{ fontSize: 'clamp(1.45rem, 5.2cqi, 2.25rem)' }}
                    >
                      {config.hero.primaryName}
                      {config.hero.secondaryName && (
                        <>
                          <span className="font-script mx-2 text-[1.05em] text-[var(--color-accent)]">
                            {config.hero.connector || '&'}
                          </span>
                          {config.hero.secondaryName}
                        </>
                      )}
                    </h1>
                  </div>

                  {/* Center Silk Satin Band + Tied Gold Bow BEHIND 3D Wax Seal */}
                  <div className="relative -mx-5 @sm:-mx-10 my-4 py-3 flex items-center justify-center">
                    {/* Left satin strap parting left */}
                    <motion.div
                      animate={{
                        x: stage !== 'idle' ? '-115%' : '0%',
                        opacity: stage === 'rising' ? 0 : 1,
                      }}
                      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                      className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 w-[51%] h-7 z-10 shadow-sm"
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(246,228,178,0.92) 0%, color-mix(in srgb, var(--color-accent) 90%, #b3842d) 46%, color-mix(in srgb, var(--color-accent) 68%, #6d4f16) 100%)',
                        borderTop: '1px solid rgba(255,250,235,0.65)',
                        borderBottom: '1px solid rgba(110,78,24,0.45)',
                      }}
                    />
                    {/* Right satin strap parting right */}
                    <motion.div
                      animate={{
                        x: stage !== 'idle' ? '115%' : '0%',
                        opacity: stage === 'rising' ? 0 : 1,
                      }}
                      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                      className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 w-[51%] h-7 z-10 shadow-sm"
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(246,228,178,0.92) 0%, color-mix(in srgb, var(--color-accent) 90%, #b3842d) 46%, color-mix(in srgb, var(--color-accent) 68%, #6d4f16) 100%)',
                        borderTop: '1px solid rgba(255,250,235,0.65)',
                        borderBottom: '1px solid rgba(110,78,24,0.45)',
                      }}
                    />
                    {/* Sculpted Silk Bow Knot tucked cleanly behind Wax Seal */}
                    <motion.img
                      src={THEME_CARD_TEXTURES.silkRibbonBow}
                      alt=""
                      aria-hidden="true"
                      animate={{
                        scale: stage !== 'idle' ? 0.82 : 1,
                        opacity: stage !== 'idle' ? 0 : 0.96,
                      }}
                      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                      className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-[44%] w-52 sm:w-60 h-auto z-20 select-none"
                    />
                    {/* Foreground Interactive 3D PNG Wax Seal ALWAYS on top */}
                    <div className="relative z-30 flex justify-center">{waxSealButton}</div>
                  </div>

                  {/* Bottom Envelope Note */}
                  <p className="text-xs text-[var(--color-muted)] max-w-xs mx-auto text-center leading-relaxed">
                    {config.envelope.subline}
                  </p>
                </div>
              </div>

              <motion.div
                animate={{ opacity: stage !== 'idle' ? 0 : 1 }}
                className="mt-7 flex flex-col items-center gap-2.5"
              >
                <button
                  type="button"
                  onClick={handleTriggerOpen}
                  className="text-[11px] font-medium tracking-[0.28em] uppercase text-[var(--color-ink)] hover:text-[var(--color-accent)] cursor-pointer"
                >
                  Tap Seal to Unwrap Ribbon
                </button>
                {config.music.enabled && (
                  <button
                    type="button"
                    onClick={() => setEnableSound((s) => !s)}
                    className="inline-flex items-center gap-1.5 text-[11px] text-[var(--color-muted)] cursor-pointer"
                  >
                    {enableSound ? (
                      <Volume2 className="h-3.5 w-3.5 text-[var(--color-accent)]" />
                    ) : (
                      <VolumeX className="h-3.5 w-3.5" />
                    )}
                    <span>{enableSound ? 'With musical accompaniment' : 'Muted'}</span>
                  </button>
                )}
              </motion.div>
            </div>
          )}

          {/* ==================== LOTUS SUNBURST GATE (SACRED LOTUS MANDALA / MUHURTHAM) ==================== */}
          {introStyle === 'lotus-sunburst' && (
            <div className="relative z-10 w-full max-w-md flex flex-col items-center text-center">
              <div
                className={`relative w-full stationery-card rounded-t-[13rem] rounded-b-3xl px-8 pb-10 border border-[var(--color-accent)]/40 shadow-2xl overflow-hidden ${
                  artwork.isMuhurtham ? 'pt-32 sm:pt-36' : 'pt-20 sm:pt-24'
                }`}
                style={{
                  backgroundImage: `url(${artwork.heroTextureUrl ?? THEME_CARD_TEXTURES.lotusMandala})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'top center',
                }}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background: artwork.isDarkSurface
                      ? 'radial-gradient(circle at 50% 60%, rgba(12,12,16,0.52), rgba(12,12,16,0.72))'
                      : artwork.isMuhurtham
                        ? 'linear-gradient(to top, rgba(255,250,242,0.96) 28%, rgba(255,250,242,0.78) 58%, rgba(255,250,242,0.12) 86%)'
                        : 'radial-gradient(circle at 50% 58%, rgba(255,252,246,0.88), rgba(255,250,240,0.55))',
                  }}
                />
                {artwork.showFlankingLamps && (
                  <>
                    <img
                      src={THEME_CARD_TEXTURES.muhurthamVilakku}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-1.5 left-2 w-12 sm:w-14 opacity-95 drop-shadow-md select-none z-20"
                    />
                    <img
                      src={THEME_CARD_TEXTURES.muhurthamVilakku}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-1.5 right-2 w-12 sm:w-14 opacity-95 -scale-x-100 drop-shadow-md select-none z-20"
                    />
                  </>
                )}
                <div className="relative z-10 space-y-4">
                  {haloAuraAndBurst}
                  <p className="text-[10px] tracking-[0.34em] uppercase text-[var(--color-accent)] font-semibold">
                    {config.envelope.headline}
                  </p>
                  <p className="font-serif-display italic text-2xl sm:text-3xl text-[var(--color-ink)]">
                    {recipient}
                  </p>
                  <BotanicalDivider />
                  <div className="py-3 flex justify-center">{waxSealButton}</div>
                  <p className="font-serif-display text-lg text-[var(--color-ink)] font-medium">
                    {config.hero.primaryName}
                    {config.hero.secondaryName && (
                      <>
                        <span className="font-script mx-2 text-2xl text-[var(--color-accent)]">
                          {config.hero.connector || '&'}
                        </span>
                        {config.hero.secondaryName}
                      </>
                    )}
                  </p>
                  <p className="text-[11px] tracking-[0.26em] uppercase text-[var(--color-ink)] hover:text-[var(--color-accent)]">
                    Tap Seal to Open Invitation
                  </p>
                  {config.music.enabled && (
                    <button
                      type="button"
                      onClick={() => setEnableSound((s) => !s)}
                      className="inline-flex items-center gap-1.5 text-[11px] text-[var(--color-muted)] cursor-pointer"
                    >
                      {enableSound ? (
                        <Volume2 className="h-3.5 w-3.5 text-[var(--color-accent)]" />
                      ) : (
                        <VolumeX className="h-3.5 w-3.5" />
                      )}
                      <span>{enableSound ? 'With musical accompaniment' : 'Muted'}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ==================== SIGNATURE 3D WAX-SEAL ENVELOPE + HALO ==================== */}
          {(introStyle === 'envelope' || introStyle === 'scroll-herald') && (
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
                <p className="text-[10px] tracking-[0.34em] uppercase text-[var(--color-muted)]">
                  Exclusively Prepared For
                </p>
                <p className="mt-1.5 font-serif-display italic text-2xl sm:text-3xl text-[var(--color-ink)]">
                  {recipient}
                </p>
              </motion.div>

              <div className="relative w-full max-w-[490px]" style={{ perspective: '1400px' }}>
                {haloAuraAndBurst}

                <motion.div
                  initial={{ opacity: 0, y: 24, rotateX: 4 }}
                  animate={{
                    opacity: 1,
                    y: stage === 'rising' ? 44 : 0,
                    scale: stage === 'rising' ? 1.02 : 1,
                    rotateX: 0,
                  }}
                  transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                  onClick={handleTriggerOpen}
                  className="relative w-full aspect-[16/11] rounded-xl shadow-[0_35px_90px_-20px_rgba(18,14,10,0.32)] border border-[var(--color-border)] envelope-emboss cursor-pointer"
                >
                  {/* Envelope Back Interior Liner */}
                  <div
                    className="absolute inset-0 rounded-xl opacity-55"
                    style={{
                      background:
                        'radial-gradient(circle at 50% 25%, var(--color-accent-soft), transparent 75%)',
                    }}
                  />

                  {/* Top 3D Hinged Flap */}
                  <motion.div
                    initial={{ rotateX: 0 }}
                    animate={{
                      rotateX: stage !== 'idle' ? 176 : 0,
                    }}
                    transition={{ duration: 0.72, ease: [0.32, 0.72, 0, 1] }}
                    style={{
                      transformOrigin: 'top center',
                      transformStyle: 'preserve-3d',
                      zIndex: stage === 'rising' ? 5 : 30,
                    }}
                    className="pointer-events-none absolute inset-0"
                  >
                    <div
                      className="absolute inset-0 rounded-t-xl shadow-md envelope-flap-emboss"
                      style={{
                        clipPath: 'polygon(0 0, 100% 0, 50% 58%)',
                        ...texturedSurfaceStyle,
                        backgroundBlendMode: 'soft-light',
                      }}
                    />
                  </motion.div>

                  {/* Pocket Mask: clips left, right & bottom while letting letter rise smoothly out the top */}
                  <div
                    className="absolute inset-0 z-15"
                    style={{
                      clipPath: 'inset(-140% 0px 0px 0px round 0px 0px 12px 12px)',
                    }}
                  >
                    {/* Rising Letterpress Invitation Card */}
                    <motion.div
                      initial={false}
                      animate={{
                        y: stage === 'rising' ? '-50%' : '0%',
                        scale: stage === 'rising' ? 1 : 0.96,
                        opacity: stage === 'idle' ? 0 : 1,
                      }}
                      transition={{
                        y: { duration: 0.95, ease: [0.22, 1, 0.36, 1] },
                        scale: { duration: 0.95, ease: [0.22, 1, 0.36, 1] },
                        opacity: { duration: 0.2 },
                      }}
                      style={{ position: 'absolute' }}
                      className="stationery-card left-5 right-5 sm:left-7 sm:right-7 top-4 bottom-4 rounded-lg flex flex-col items-center justify-center px-6 text-center z-10 shadow-xl"
                    >
                      <span className="text-[9px] sm:text-[10px] tracking-[0.32em] uppercase text-[var(--color-accent)]">
                        {config.envelope.headline}
                      </span>
                      <h1 className="mt-2 font-serif-display text-2xl sm:text-4xl font-light text-[var(--color-ink)] leading-tight">
                        {config.hero.secondaryName.trim() ? (
                          <>
                            {config.hero.primaryName}
                            <span className="font-script mx-2 text-2xl sm:text-3xl text-[var(--color-accent)]">
                              {config.hero.connector || '&'}
                            </span>
                            {config.hero.secondaryName}
                          </>
                        ) : (
                          config.hero.primaryName
                        )}
                      </h1>
                      <p className="mt-2 text-[11px] sm:text-xs text-[var(--color-muted)] max-w-xs leading-relaxed">
                        {config.envelope.subline}
                      </p>
                      <BotanicalDivider className="mt-3 scale-75" />
                      <p className="mt-2 text-[10px] tracking-[0.24em] uppercase text-[var(--color-ink)]/80">
                        {config.hero.displayDate}
                      </p>
                    </motion.div>

                    {/* Left & Right Envelope Side Folds */}
                    <div
                      className="pointer-events-none absolute inset-0 z-20 rounded-xl envelope-emboss"
                      style={{
                        clipPath: 'polygon(0 0, 52% 54%, 0 100%)',
                        filter: 'brightness(0.97)',
                        ...texturedSurfaceStyle,
                        backgroundBlendMode: 'soft-light',
                      }}
                    />
                    <div
                      className="pointer-events-none absolute inset-0 z-20 rounded-xl envelope-emboss"
                      style={{
                        clipPath: 'polygon(100% 0, 48% 54%, 100% 100%)',
                        filter: 'brightness(0.95)',
                        ...texturedSurfaceStyle,
                        backgroundBlendMode: 'soft-light',
                      }}
                    />

                    {/* Bottom Pocket Fold */}
                    <div
                      className="pointer-events-none absolute inset-0 z-20 rounded-xl envelope-emboss"
                      style={{
                        clipPath: 'polygon(0 100%, 50% 48%, 100% 100%)',
                        boxShadow: 'inset 0 2px 12px rgba(0,0,0,0.08)',
                        ...texturedSurfaceStyle,
                        backgroundBlendMode: 'soft-light',
                      }}
                    />
                    {/* Fine gold edge crease along bottom pocket */}
                    <div
                      className="pointer-events-none absolute inset-0 z-20 opacity-30"
                      style={{
                        clipPath:
                          'polygon(0 100%, 50% 47.5%, 100% 100%, 99% 100%, 50% 49%, 1% 100%)',
                        backgroundColor: 'var(--color-accent)',
                      }}
                    />
                  </div>

                  {/* Embossed Wax Seal Medallion positioned cleanly on flap tip */}
                  <div className="absolute left-1/2 top-[55%] -translate-x-1/2 -translate-y-1/2 z-40">
                    {waxSealButton}
                  </div>
                </motion.div>
              </div>

              {/* Subtle Tap Prompt & Sound Toggle */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: stage !== 'idle' ? 0 : 1 }}
                transition={{ delay: 0.25, duration: 0.6 }}
                className="mt-8 flex flex-col items-center gap-3"
              >
                <button
                  type="button"
                  onClick={handleTriggerOpen}
                  className="text-[11px] font-medium tracking-[0.28em] uppercase text-[var(--color-ink)] hover:text-[var(--color-accent)] transition-colors cursor-pointer"
                >
                  Tap Wax Seal to {config.envelope.buttonLabel}
                </button>

                {config.music.enabled && (
                  <button
                    type="button"
                    onClick={() => setEnableSound((s) => !s)}
                    className="inline-flex items-center gap-1.5 text-[11px] text-[var(--color-muted)] hover:text-[var(--color-ink)] transition-colors cursor-pointer"
                  >
                    {enableSound ? (
                      <Volume2 className="h-3.5 w-3.5 text-[var(--color-accent)]" />
                    ) : (
                      <VolumeX className="h-3.5 w-3.5" />
                    )}
                    <span>{enableSound ? 'With musical accompaniment' : 'Muted'}</span>
                  </button>
                )}
              </motion.div>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
