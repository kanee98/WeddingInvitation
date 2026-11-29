import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Gift, LockOpen, Mail, Volume2, VolumeX } from 'lucide-react';
import { getThemePalette, normalizeThemeId } from '../config/presets';
import { resolveThemeArtwork, THEME_CARD_TEXTURES } from '../config/themeArtworks';
import type { EventConfig, IntroStyle } from '../types/event';
import { EnvelopePetalBurst } from './FlowerPetals';

interface EnvelopeIntroProps {
  config: EventConfig;
  guestName: string;
  isOpen: boolean;
  contained?: boolean;
  onStartOpening?: () => void;
  onOpen: (withMusic: boolean) => void;
}

export function getMandalaLang(): 'si' | 'en' {
  try {
    return window.sessionStorage.getItem('inv_mandala_lang') === 'en' ? 'en' : 'si';
  } catch {
    return 'si';
  }
}

export function setMandalaLang(lang: 'si' | 'en'): void {
  try {
    window.sessionStorage.setItem('inv_mandala_lang', lang);
    window.dispatchEvent(new CustomEvent('inv-mandala-lang', { detail: lang }));
  } catch {
    // ignore storage errors
  }
}

function formatNumericDotsDate(iso: string, fallback: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return fallback;
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd} . ${mm} . ${yyyy}`;
}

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
  const [lang, setLang] = useState<'si' | 'en'>(getMandalaLang);

  useEffect(() => {
    const handler = (e: Event) => {
      const custom = e as CustomEvent<'si' | 'en'>;
      if (custom.detail === 'si' || custom.detail === 'en') setLang(custom.detail);
    };
    window.addEventListener('inv-mandala-lang', handler);
    return () => window.removeEventListener('inv-mandala-lang', handler);
  }, []);

  const themeId = normalizeThemeId(config.themeId);
  const palette = getThemePalette(themeId);
  const artwork = resolveThemeArtwork(config);
  const introStyle: IntroStyle =
    config.introStyle && config.introStyle !== 'none'
      ? config.introStyle
      : palette.introStyle !== 'none'
        ? palette.introStyle
        : 'four-flap-seal';

  const recipient = guestName?.trim() || config.envelope.recipientDefault || 'Honored Guest';
  const dotDate = formatNumericDotsDate(config.hero.dateISO, config.hero.displayDate);

  const handleTriggerOpen = () => {
    if (stage !== 'idle') return;
    setStage('flap');
    onStartOpening?.();

    window.setTimeout(() => {
      setStage('rising');
    }, 520);
    window.setTimeout(() => {
      onOpen(enableSound && config.music.enabled);
      window.setTimeout(() => setStage('idle'), 500);
    }, 1550);
  };

  // Determine high-contrast ink over envelope color
  const envHex = (palette.vars['--color-envelope'] || '#F4EFE6').replace('#', '');
  const rEnv = parseInt(envHex.slice(0, 2) || 'f4', 16);
  const gEnv = parseInt(envHex.slice(2, 4) || 'ef', 16);
  const bEnv = parseInt(envHex.slice(4, 6) || 'e6', 16);
  const envLum = (0.299 * rEnv + 0.587 * gEnv + 0.114 * bEnv) / 255;
  const darkEnvelope = envLum < 0.45;
  const envInk = darkEnvelope ? '#FBF3E4' : palette.vars['--color-ink'];
  const envGold = darkEnvelope ? '#E8C574' : palette.vars['--color-accent'];

  const soundTogglePill = config.music.enabled && (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        setEnableSound((s) => !s);
      }}
      aria-label={enableSound ? 'Mute music' : 'Unmute music'}
      className="absolute right-4 top-4 z-50 grid h-10 w-10 place-items-center rounded-full border border-black/10 bg-white/80 text-slate-700 shadow-sm backdrop-blur-xs hover:bg-white cursor-pointer"
    >
      {enableSound ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 opacity-60" />}
    </button>
  );

  // Sacred seal emblem overlay (8-point star for Nikah, Lotus/Om for Hindu, Sprig/Monogram for Seal)
  const renderSealCenterEmblem = () => {
    if (artwork.isHeartSeal) return null;
    if (palette.styleCategory === 'islamic') {
      return (
        <svg
          viewBox="0 0 100 100"
          className="pointer-events-none absolute inset-[23%] h-[54%] w-[54%]"
          fill="none"
          stroke={artwork.isLightWax ? '#5C4216' : '#E8C878'}
          strokeWidth="2.4"
        >
          <rect x="22" y="22" width="56" height="56" opacity="0.88" />
          <rect x="22" y="22" width="56" height="56" transform="rotate(45 50 50)" opacity="0.88" />
          <circle cx="50" cy="50" r="10" strokeWidth="1.6" opacity="0.75" />
        </svg>
      );
    }
    if (palette.styleCategory === 'hindu-tamil') {
      return (
        <svg
          viewBox="0 0 100 100"
          className="pointer-events-none absolute inset-[24%] h-[52%] w-[52%]"
          fill="none"
          stroke={artwork.isLightWax ? '#5A2D0C' : '#F2CF7A'}
          strokeWidth="2.2"
        >
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <path
              key={deg}
              d="M50 18 C57 30, 57 40, 50 48 C43 40, 43 30, 50 18 Z"
              transform={`rotate(${deg} 50 50)`}
              opacity="0.85"
            />
          ))}
          <circle cx="50" cy="50" r="9" fill={artwork.isLightWax ? '#5A2D0C' : '#F2CF7A'} opacity="0.35" />
        </svg>
      );
    }
    const monogram =
      config.envelope.sealMonogram ||
      `${config.hero.primaryName.charAt(0)}${config.hero.secondaryName ? ` & ${config.hero.secondaryName.charAt(0)}` : ''}`;
    return (
      <span
        className="pointer-events-none absolute inset-0 flex items-center justify-center font-serif-display font-semibold text-[14px] @sm:text-[16px] tracking-[0.12em] select-none"
        style={
          artwork.isLightWax
            ? {
                color: '#4F3918',
                textShadow: '0 1px 0 rgba(255,250,238,0.75), 0 -1px 1px rgba(42,26,6,0.35)',
              }
            : {
                color: '#F5DFAD',
                textShadow: '0 1px 2px rgba(8,4,2,0.78), 0 -1px 0 rgba(255,244,214,0.35)',
              }
        }
      >
        {monogram}
      </span>
    );
  };

  const renderSacredTopCalligraphy = () => {
    if (palette.sacredHeader === 'bismillah') {
      return (
        <p
          className="mb-2 text-xl @sm:text-2xl leading-relaxed select-none"
          style={{ fontFamily: "'Amiri', serif", color: envGold }}
        >
          بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
        </p>
      );
    }
    if (palette.sacredHeader === 'pillaiyar') {
      return (
        <p
          className="mb-2 text-base @sm:text-lg font-semibold tracking-wide select-none"
          style={{ fontFamily: "'Noto Serif Tamil', serif", color: envGold }}
        >
          பிள்ளையார் துணை
        </p>
      );
    }
    if (palette.sacredHeader === 'sinhala') {
      return (
        <p
          className="mb-1.5 text-sm @sm:text-base font-semibold tracking-wide select-none"
          style={{ fontFamily: "'Noto Serif Sinhala', serif", color: envGold }}
        >
          ආයුබෝවන් · සුබ මංගල්‍යයක්
        </p>
      );
    }
    if (palette.sacredHeader === 'cross') {
      return (
        <span className="mb-2 inline-block text-lg select-none" style={{ color: envGold }}>
          ✞
        </span>
      );
    }
    return null;
  };

  return (
    <AnimatePresence>
      {!isOpen && (
        <motion.div
          key={`intro-${themeId}-${introStyle}`}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } }}
          className={`${
            contained ? 'absolute' : 'fixed'
          } inset-0 z-50 flex items-center justify-center overflow-hidden select-none`}
          style={{ backgroundColor: palette.vars['--color-envelope'] }}
        >
          {soundTogglePill}
          <EnvelopePetalBurst
            active={stage !== 'idle'}
            eventType={config.eventType}
            particleStyle={config.particleStyle}
          />

          {/* ==================== 1. HEART-SEAL VERTICAL ENVELOPE (Ivory Nilame, Ivory Heart, Church Arrival, Ivory Noor) ==================== */}
          {introStyle === 'heart-seal-gate' && (
            <div
              onClick={handleTriggerOpen}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleTriggerOpen()}
              aria-label="Tap the seal to open the invitation"
              className="relative h-full w-full max-w-[520px] mx-auto flex flex-col items-center justify-center overflow-hidden cursor-pointer shadow-2xl"
              style={{
                backgroundColor: palette.vars['--color-envelope'],
                backgroundImage: `url(${artwork.cardTextureUrl})`,
                backgroundSize: '280px 280px',
              }}
            >
              {/* Subtle Inner Pocket & Rising Invitation Sheet */}
              <motion.div
                animate={{
                  y: stage === 'rising' ? '-8%' : '32%',
                  opacity: stage !== 'idle' ? 1 : 0,
                }}
                transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-x-[9%] top-[10%] h-[58%] rounded-t-xl border border-black/10 bg-[#FFFDF9] shadow-xl flex flex-col items-center justify-center p-6 text-center"
              >
                <p className="text-[10px] uppercase tracking-[0.28em] text-[#8E7955]">
                  {config.hero.eyebrow}
                </p>
                <p className="mt-2 font-serif-display text-2xl text-[#3E3A33]">
                  {config.hero.primaryName} &amp; {config.hero.secondaryName}
                </p>
              </motion.div>

              {/* Lower Envelope Body Fold Lines */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(255,255,255,0) 44%, rgba(92,70,44,0.06) 50%, rgba(255,255,255,0.22) 100%)',
                }}
              />

              {/* Giant Pointed Top Envelope Flap */}
              <motion.div
                style={{
                  transformOrigin: '50% 0%',
                  clipPath: 'polygon(0% 0%, 100% 0%, 100% 45%, 50% 54%, 0% 45%)',
                  backgroundColor: palette.vars['--color-envelope'],
                  backgroundImage:
                    'linear-gradient(180deg, rgba(255,255,255,0.42) 0%, rgba(214,196,170,0.28) 100%)',
                  filter: 'drop-shadow(0 12px 18px rgba(58, 42, 24, 0.18))',
                }}
                animate={{
                  rotateX: stage !== 'idle' ? 172 : 0,
                  opacity: stage === 'rising' ? 0.15 : 1,
                }}
                transition={{ duration: 0.88, ease: [0.4, 0, 0.2, 1] }}
                className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center pt-12 px-6 text-center"
              >
                {renderSacredTopCalligraphy()}
              </motion.div>

              {/* Diagonal Crease Stroke Matching 01-ivory-nilame-01-cover.png */}
              <svg
                viewBox="0 0 400 800"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 h-full w-full z-10"
              >
                <motion.path
                  animate={{ opacity: stage !== 'idle' ? 0 : 0.45 }}
                  d="M0 360 L200 432 L400 360"
                  fill="none"
                  stroke="#9C8464"
                  strokeWidth="1.6"
                />
              </svg>

              {/* Scalloped 3D Pearl-Heart or Ruby-Heart Wax Seal */}
              <motion.div
                animate={{
                  scale: stage === 'idle' ? [1, 1.025, 1] : 0.72,
                  opacity: stage === 'idle' ? 1 : 0,
                  rotate: stage === 'idle' ? 0 : 18,
                }}
                transition={
                  stage === 'idle'
                    ? { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
                    : { duration: 0.42 }
                }
                className="relative z-20 mt-4 h-48 w-48 @sm:h-56 @sm:w-56 flex items-center justify-center"
              >
                <img
                  src={artwork.waxSealUrl}
                  alt=""
                  draggable={false}
                  className="h-full w-full object-contain"
                  style={{ filter: 'drop-shadow(0 18px 26px rgba(48, 34, 20, 0.28))' }}
                />
              </motion.div>

              {/* Guest Personalization & Tap Prompt at Bottom */}
              <motion.div
                animate={{ opacity: stage !== 'idle' ? 0 : 1, y: stage !== 'idle' ? 12 : 0 }}
                className="absolute inset-x-6 bottom-12 z-20 text-center space-y-2.5"
              >
                <p
                  className="italic text-xl @sm:text-2xl leading-snug"
                  style={{
                    fontFamily: "'Cormorant Garamond', Georgia, serif",
                    color: palette.vars['--color-accent'],
                  }}
                >
                  Dear {recipient}
                </p>
                <p className="text-[10px] @sm:text-[11px] uppercase tracking-[0.34em] text-[#8E8272]">
                  TAP THE SEAL TO OPEN
                </p>
              </motion.div>
            </div>
          )}

          {/* ==================== 2. FULL-SCREEN 4-FLAP EMBOSSED STATIONERY ENVELOPE (35 Seal, Nikah & Hindu-Seal Templates!) ==================== */}
          {introStyle === 'four-flap-seal' && (
            <div
              onClick={handleTriggerOpen}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleTriggerOpen()}
              aria-label={config.envelope.buttonLabel}
              className="relative h-full w-full max-w-[520px] mx-auto overflow-hidden cursor-pointer shadow-2xl"
              style={{
                backgroundColor: palette.vars['--color-bg'],
              }}
            >
              {/* Underlying Card Preview Revealed as 4 Flaps Part */}
              <div
                className="absolute inset-4 rounded-xl flex flex-col items-center justify-center p-6 text-center"
                style={{
                  backgroundColor: palette.vars['--color-surface'],
                  color: palette.vars['--color-ink'],
                }}
              >
                <p className="text-[10px] uppercase tracking-[0.28em] text-[var(--color-accent)]">
                  {config.hero.eyebrow}
                </p>
                <p className="mt-3 font-serif-display text-3xl">
                  {config.hero.primaryName} &amp; {config.hero.secondaryName}
                </p>
                <p className="mt-2 text-xs text-[var(--color-muted)]">{config.hero.displayDate}</p>
              </div>

              {/* Left Embossed Flap */}
              <motion.div
                animate={{ x: stage !== 'idle' ? '-105%' : '0%' }}
                transition={{ duration: 0.95, ease: [0.4, 0, 0.2, 1] }}
                className="absolute inset-0 z-10"
                style={{
                  clipPath: 'polygon(0% 0%, 54% 50%, 0% 100%)',
                  backgroundColor: palette.vars['--color-envelope'],
                  boxShadow: 'inset -6px 0 18px rgba(0,0,0,0.22)',
                }}
              >
                <img
                  src={artwork.embossOverlayUrl}
                  alt=""
                  className="h-full w-full object-cover opacity-90 pointer-events-none"
                />
              </motion.div>

              {/* Right Embossed Flap */}
              <motion.div
                animate={{ x: stage !== 'idle' ? '105%' : '0%' }}
                transition={{ duration: 0.95, ease: [0.4, 0, 0.2, 1] }}
                className="absolute inset-0 z-10"
                style={{
                  clipPath: 'polygon(100% 0%, 46% 50%, 100% 100%)',
                  backgroundColor: palette.vars['--color-envelope'],
                }}
              >
                <img
                  src={artwork.embossOverlayUrl}
                  alt=""
                  className="h-full w-full object-cover opacity-90 pointer-events-none"
                />
              </motion.div>

              {/* Diagonal Fold Shadow Lines */}
              <motion.svg
                animate={{ opacity: stage !== 'idle' ? 0 : 1 }}
                viewBox="0 0 500 900"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 z-15 h-full w-full"
              >
                <line
                  x1="0"
                  y1="0"
                  x2="250"
                  y2="450"
                  stroke={darkEnvelope ? 'rgba(0,0,0,0.55)' : 'rgba(70,52,32,0.22)'}
                  strokeWidth="2.5"
                />
                <line
                  x1="500"
                  y1="0"
                  x2="250"
                  y2="450"
                  stroke={darkEnvelope ? 'rgba(0,0,0,0.55)' : 'rgba(70,52,32,0.22)'}
                  strokeWidth="2.5"
                />
                <line
                  x1="0"
                  y1="900"
                  x2="250"
                  y2="450"
                  stroke={darkEnvelope ? 'rgba(255,255,255,0.16)' : 'rgba(70,52,32,0.18)'}
                  strokeWidth="2"
                />
                <line
                  x1="500"
                  y1="900"
                  x2="250"
                  y2="450"
                  stroke={darkEnvelope ? 'rgba(0,0,0,0.45)' : 'rgba(70,52,32,0.18)'}
                  strokeWidth="2"
                />
              </motion.svg>

              {/* Bottom Triangular Flap with Guest Calligraphy & Button */}
              <motion.div
                animate={{ y: stage !== 'idle' ? '105%' : '0%' }}
                transition={{ duration: 0.95, ease: [0.4, 0, 0.2, 1] }}
                className="absolute inset-0 z-20 flex flex-col items-center justify-end pb-10 px-6 text-center"
                style={{
                  clipPath: 'polygon(0% 100%, 50% 47%, 100% 100%)',
                  backgroundColor: palette.vars['--color-envelope'],
                  backgroundImage: darkEnvelope
                    ? 'linear-gradient(0deg, rgba(0,0,0,0.22) 0%, rgba(255,255,255,0.05) 100%)'
                    : 'linear-gradient(0deg, rgba(0,0,0,0.03) 0%, rgba(255,255,255,0.42) 100%)',
                }}
              >
                <p
                  className="text-2xl @sm:text-3xl leading-tight px-2"
                  style={{
                    fontFamily: "'Great Vibes', 'Pinyon Script', cursive",
                    color: envGold,
                  }}
                >
                  Dear {recipient}
                </p>
                {!darkEnvelope && (
                  <span
                    className="mt-3 inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-[10px] font-semibold uppercase tracking-[0.24em] text-white shadow-md"
                    style={{ backgroundColor: palette.vars['--color-ink'] }}
                  >
                    <Mail className="h-3.5 w-3.5" /> OPEN INVITATION
                  </span>
                )}
                <p
                  className="mt-3 text-[10px] uppercase tracking-[0.32em] opacity-85"
                  style={{ color: envInk }}
                >
                  TAP TO BREAK THE SEAL
                </p>
              </motion.div>

              {/* Top Triangular Flap with Sacred Header, Couple Names & Date */}
              <motion.div
                animate={{ y: stage !== 'idle' ? '-105%' : '0%' }}
                transition={{ duration: 0.92, ease: [0.4, 0, 0.2, 1] }}
                className="absolute inset-0 z-20 flex flex-col items-center pt-10 @sm:pt-12 px-6 text-center"
                style={{
                  clipPath: 'polygon(0% 0%, 100% 0%, 50% 54%)',
                  backgroundColor: palette.vars['--color-envelope-flap'],
                  backgroundImage: darkEnvelope
                    ? 'linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(0,0,0,0.28) 100%)'
                    : 'linear-gradient(180deg, rgba(255,255,255,0.5) 0%, rgba(0,0,0,0.04) 100%)',
                }}
              >
                {renderSacredTopCalligraphy()}
                <p
                  className="text-[9px] @sm:text-[10px] uppercase tracking-[0.28em] font-medium max-w-[290px]"
                  style={{ color: envGold }}
                >
                  {palette.styleCategory === 'islamic'
                    ? 'YOU ARE INVITED TO THE NIKAH OF'
                    : themeId.includes('homecoming')
                      ? 'YOU ARE INVITED TO THE HOMECOMING OF'
                      : 'YOU ARE INVITED TO THE WEDDING OF'}
                </p>
                <div
                  className="mt-2.5 leading-[1.12] uppercase tracking-[0.06em]"
                  style={{
                    fontFamily: "'Cinzel Decorative', 'Cinzel', Georgia, serif",
                    color: envInk,
                    fontSize: 'clamp(1.4rem, 6.2cqi, 2rem)',
                  }}
                >
                  <span className="block break-words">{config.hero.primaryName}</span>
                  {config.hero.secondaryName && (
                    <>
                      <span
                        className="block text-lg @sm:text-xl my-0.5 normal-case"
                        style={{ fontFamily: "'Great Vibes', cursive", color: envGold }}
                      >
                        &amp;
                      </span>
                      <span className="block break-words">{config.hero.secondaryName}</span>
                    </>
                  )}
                </div>
                <p
                  className="mt-2.5 text-[11px] tracking-[0.28em] font-medium"
                  style={{ color: envInk }}
                >
                  {dotDate}
                </p>
              </motion.div>

              {/* Center Turning 3D Wax Seal */}
              <motion.div
                animate={{
                  rotate: stage !== 'idle' ? 320 : 0,
                  scale: stage !== 'idle' ? 0.45 : 1,
                  opacity: stage !== 'idle' ? 0 : 1,
                }}
                transition={{ duration: 0.65, ease: [0.34, 1.56, 0.64, 1] }}
                className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-30 h-36 w-36 @sm:h-40 @sm:w-40 flex items-center justify-center"
              >
                <motion.span
                  animate={{ scale: [1, 1.25], opacity: [0.5, 0] }}
                  transition={{ duration: 2.4, repeat: Infinity, ease: 'easeOut' }}
                  className="absolute inset-3 rounded-full border"
                  style={{ borderColor: envGold }}
                />
                <img
                  src={artwork.waxSealUrl}
                  alt=""
                  draggable={false}
                  className="h-full w-full object-contain"
                  style={{ filter: 'drop-shadow(0 16px 26px rgba(10, 6, 4, 0.45))' }}
                />
                {renderSealCenterEmblem()}
              </motion.div>
            </div>
          )}

          {/* ==================== 3. MANDALAA LOTUS BILINGUAL SIGNATURE GATE (සිං / EN) ==================== */}
          {introStyle === 'mandala-bilingual' && (
            <div className="relative h-full w-full max-w-[540px] mx-auto flex flex-col items-center justify-center overflow-hidden bg-[#FDF8EC] px-6 text-center shadow-2xl">
              {/* Giant Half-Mandala Entering From Right Edge (exact match to 07-mandalaa-lotus) */}
              <motion.div
                animate={{
                  rotate: 360,
                  scale: stage !== 'idle' ? 1.25 : 1,
                  opacity: stage !== 'idle' ? 0 : 0.34,
                }}
                transition={{
                  rotate: { duration: 90, repeat: Infinity, ease: 'linear' },
                  scale: { duration: 0.8 },
                  opacity: { duration: 0.7 },
                }}
                className="pointer-events-none absolute -right-[38%] top-1/2 -translate-y-1/2 w-[540px] h-[540px] text-[#B89246]"
              >
                <svg viewBox="0 0 400 400" className="h-full w-full" fill="none" stroke="currentColor">
                  {[192, 174, 146, 118, 88, 56, 30].map((rad, idx) => (
                    <circle
                      key={rad}
                      cx="200"
                      cy="200"
                      r={rad}
                      strokeWidth={idx % 2 === 0 ? '1.5' : '0.9'}
                      strokeDasharray={idx % 2 === 1 ? '4 5' : undefined}
                    />
                  ))}
                  {Array.from({ length: 24 }).map((_, i) => (
                    <path
                      key={i}
                      d="M200 14 C212 42, 212 68, 200 88 C188 68, 188 42, 200 14 Z"
                      strokeWidth="1.2"
                      transform={`rotate(${i * 15} 200 200)`}
                    />
                  ))}
                  {Array.from({ length: 16 }).map((_, i) => (
                    <path
                      key={`in-${i}`}
                      d="M200 92 C210 116, 210 136, 200 152 C190 136, 190 116, 200 92 Z"
                      strokeWidth="1.2"
                      transform={`rotate(${i * 22.5} 200 200)`}
                    />
                  ))}
                </svg>
              </motion.div>

              <motion.div
                animate={{ opacity: stage !== 'idle' ? 0 : 1, y: stage !== 'idle' ? -18 : 0 }}
                className="relative z-10 flex flex-col items-center"
              >
                <p
                  className="text-3xl @sm:text-4xl font-semibold text-[#7A5418]"
                  style={{ fontFamily: "'Noto Serif Sinhala', 'Abhaya Libre', serif" }}
                >
                  {lang === 'si' ? 'සාදර ඇරයුමයි !' : 'Warmest Invitation!'}
                </p>
                <p
                  className="mt-4 text-xl @sm:text-2xl font-semibold text-[#8C6420]"
                  style={{ fontFamily: "'Abhaya Libre', Georgia, serif" }}
                >
                  {config.hero.primaryName}{' '}
                  <span className="mx-1 text-base font-normal">
                    {lang === 'si' ? 'සහ' : '&'}
                  </span>{' '}
                  {config.hero.secondaryName}
                </p>

                <button
                  type="button"
                  onClick={handleTriggerOpen}
                  className="mt-8 rounded-full bg-[#8C6420] px-9 py-2.5 text-sm font-semibold text-[#FFFDF7] shadow-lg hover:bg-[#735016] transition-transform active:scale-95 cursor-pointer"
                  style={{ fontFamily: "'Noto Serif Sinhala', 'Plus Jakarta Sans', sans-serif" }}
                >
                  {lang === 'si' ? 'විවෘත කරන්න' : 'Open Invitation'}
                </button>

                {/* Exact සිං | EN Segmented Language Pill */}
                <div className="mt-5 inline-flex items-center rounded-full border border-[#D8C59C] bg-white/90 p-1 shadow-xs">
                  <button
                    type="button"
                    onClick={() => setMandalaLang('si')}
                    className={`rounded-full px-3.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                      lang === 'si' ? 'bg-[#8C6420] text-white' : 'text-[#8C6420]'
                    }`}
                  >
                    සිං
                  </button>
                  <button
                    type="button"
                    onClick={() => setMandalaLang('en')}
                    className={`rounded-full px-3.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                      lang === 'en' ? 'bg-[#8C6420] text-white' : 'text-[#8C6420]'
                    }`}
                  >
                    EN
                  </button>
                </div>
              </motion.div>
            </div>
          )}

          {/* ==================== 4. CHAPEL VOWS — SWINGING CHAPEL DOORS ON WARM LIGHT ==================== */}
          {introStyle === 'chapel-doors' && (
            <div
              onClick={handleTriggerOpen}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleTriggerOpen()}
              className="relative h-full w-full max-w-[520px] mx-auto overflow-hidden cursor-pointer"
              style={{ perspective: '1400px', backgroundColor: '#FFF7E5' }}
            >
              {/* Warm Golden Sanctuary Light Behind the Doors */}
              <div
                className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center"
                style={{
                  background:
                    'radial-gradient(circle at 50% 42%, #FFFDF7 0%, #FCE9BD 48%, #E6C78A 100%)',
                }}
              >
                <span className="text-2xl text-[#9E7E46]">✞</span>
                <p className="mt-3 font-serif-display text-3xl text-[#2B3440]">
                  {config.hero.primaryName} &amp; {config.hero.secondaryName}
                </p>
              </div>

              {/* Left Chapel Door */}
              <motion.div
                style={{ transformOrigin: '0% 50%' }}
                animate={{ rotateY: stage !== 'idle' ? -112 : 0 }}
                transition={{ duration: 1.25, ease: [0.32, 0.72, 0, 1] }}
                className="absolute inset-y-0 left-0 w-1/2 z-20 border-r border-[#8A7152]"
              >
                <div
                  className="h-full w-full p-4"
                  style={{
                    background: 'linear-gradient(90deg, #B8A082 0%, #CDB89A 85%, #A68D6F 100%)',
                  }}
                >
                  <div className="h-full w-full rounded-tl-[90px] border-2 border-[#9B8262]/60 shadow-inner" />
                </div>
              </motion.div>

              {/* Right Chapel Door */}
              <motion.div
                style={{ transformOrigin: '100% 50%' }}
                animate={{ rotateY: stage !== 'idle' ? 112 : 0 }}
                transition={{ duration: 1.25, ease: [0.32, 0.72, 0, 1] }}
                className="absolute inset-y-0 right-0 w-1/2 z-20 border-l border-[#8A7152]"
              >
                <div
                  className="h-full w-full p-4"
                  style={{
                    background: 'linear-gradient(270deg, #B8A082 0%, #CDB89A 85%, #A68D6F 100%)',
                  }}
                >
                  <div className="h-full w-full rounded-tr-[90px] border-2 border-[#9B8262]/60 shadow-inner" />
                </div>
              </motion.div>

              {/* Center Vows Plaque Over Doors */}
              <motion.div
                animate={{ opacity: stage !== 'idle' ? 0 : 1, scale: stage !== 'idle' ? 0.92 : 1 }}
                transition={{ duration: 0.38 }}
                className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center px-6 text-center text-[#2B241B]"
              >
                <div className="rounded-3xl border border-[#8E7555]/45 bg-[#F6EFE0]/92 px-8 py-9 shadow-2xl backdrop-blur-xs max-w-[330px] w-full">
                  <span className="text-lg text-[#9E7E46]">✞</span>
                  <p className="mt-2 text-[10px] uppercase tracking-[0.3em] text-[#6B5A45]">
                    THE WEDDING OF
                  </p>
                  <h2 className="mt-3 font-serif-display text-3xl @sm:text-4xl text-[#2B3440]">
                    {config.hero.primaryName}
                    <span className="block text-xl italic text-[#9E7E46] my-0.5">&amp;</span>
                    {config.hero.secondaryName}
                  </h2>
                  <p className="mt-3 text-xs text-[#5E6875]">{config.hero.displayDate}</p>
                  <span className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#2B3440] px-5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#FFFDF8]">
                    OPEN INVITATION
                  </span>
                  <p className="mt-5 text-[9px] uppercase tracking-[0.26em] text-[#7B6A55]">
                    DEAR {recipient.toUpperCase()}
                  </p>
                </div>
              </motion.div>
            </div>
          )}

          {/* ==================== 5. RUSTIC JUTE TWINE & SILK RIBBON UNTIE (Ceylon Rustic, Rose Getaway, Garnet Twine) ==================== */}
          {introStyle === 'rustic-twine' && (
            <div
              onClick={handleTriggerOpen}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleTriggerOpen()}
              className="relative h-full w-full max-w-[520px] mx-auto flex flex-col items-center justify-center overflow-hidden cursor-pointer shadow-2xl px-6 text-center"
              style={{
                backgroundColor: palette.vars['--color-envelope'],
                backgroundImage: `url(${artwork.cardTextureUrl})`,
                backgroundSize: '280px 280px',
              }}
            >
              {/* Crossed Jute Twine / Satin Ribbon Bands */}
              <motion.div
                animate={{ scaleX: stage !== 'idle' ? 0 : 1, opacity: stage !== 'idle' ? 0 : 1 }}
                transition={{ duration: 0.65 }}
                className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-3.5 z-20 shadow-md"
                style={{
                  background:
                    themeId === 'ceylon-rustic'
                      ? 'repeating-linear-gradient(45deg, #8B6336 0 4px, #A97E4B 4px 8px)'
                      : `linear-gradient(90deg, ${palette.vars['--color-accent']}, ${palette.vars['--color-seal']}, ${palette.vars['--color-accent']})`,
                }}
              />
              <motion.div
                animate={{ scaleY: stage !== 'idle' ? 0 : 1, opacity: stage !== 'idle' ? 0 : 1 }}
                transition={{ duration: 0.65 }}
                className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-3.5 z-20 shadow-md"
                style={{
                  background:
                    themeId === 'ceylon-rustic'
                      ? 'repeating-linear-gradient(-45deg, #8B6336 0 4px, #A97E4B 4px 8px)'
                      : `linear-gradient(180deg, ${palette.vars['--color-accent']}, ${palette.vars['--color-seal']}, ${palette.vars['--color-accent']})`,
                }}
              />

              {/* Top Card Label */}
              <motion.div
                animate={{ opacity: stage !== 'idle' ? 0 : 1, y: stage !== 'idle' ? -24 : 0 }}
                className="relative z-10 mb-36 rounded-2xl border border-black/10 bg-white/88 px-7 py-5 shadow-md backdrop-blur-xs"
              >
                <p className="text-[10px] uppercase tracking-[0.28em] text-[var(--color-muted)]">
                  ESPECIALLY FOR {recipient.toUpperCase()}
                </p>
                <h2 className="mt-2 font-serif-display text-2xl @sm:text-3xl text-[var(--color-ink)]">
                  {config.hero.primaryName} &amp; {config.hero.secondaryName}
                </h2>
                <p className="mt-1 text-xs text-[var(--color-muted)]">{config.hero.displayDate}</p>
              </motion.div>

              {/* Center Wax Seal Over Twine Knot */}
              <motion.div
                animate={{
                  scale: stage !== 'idle' ? 0.5 : 1,
                  rotate: stage !== 'idle' ? -45 : 0,
                  opacity: stage !== 'idle' ? 0 : 1,
                }}
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-30 h-32 w-32 flex items-center justify-center"
              >
                <img
                  src={artwork.waxSealUrl}
                  alt=""
                  className="h-full w-full object-contain drop-shadow-xl"
                />
                {renderSealCenterEmblem()}
              </motion.div>

              <p
                className="relative z-10 mt-20 text-[10px] font-semibold uppercase tracking-[0.32em]"
                style={{ color: envInk }}
              >
                {themeId === 'ceylon-rustic'
                  ? 'TAP SEAL TO UNTIE TWINE'
                  : 'TAP SEAL TO UNTIE RIBBON'}
              </p>
            </div>
          )}

          {/* ==================== 6. WINGS OF HONOUR — SLAF CLASSIFIED MISSION DOSSIER ==================== */}
          {introStyle === 'classified-dossier' && (
            <div className="relative h-full w-full flex items-center justify-center bg-[#08152B] p-4 @sm:p-6">
              <motion.div
                animate={{
                  y: stage === 'rising' ? -80 : 0,
                  scale: stage === 'rising' ? 1.04 : 1,
                  opacity: stage === 'rising' ? 0 : 1,
                }}
                transition={{ duration: 0.75 }}
                className="relative w-full max-w-[430px] rounded-md border-2 border-[#8C7048] bg-[#DFC9A3] p-6 @sm:p-7 text-[#2A1F14] shadow-2xl"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                {/* Manila File Tab */}
                <div className="absolute -top-6 left-6 rounded-t-md border-2 border-b-0 border-[#8C7048] bg-[#DFC9A3] px-4 py-1 text-[10px] font-bold tracking-[0.22em]">
                  FILE // SLAF-2027-1114
                </div>

                {/* Red Rubber Stamp */}
                <div className="flex items-center justify-between gap-2 border-b border-[#2A1F14]/25 pb-3">
                  <span className="inline-block -rotate-2 border-2 border-[#9E1B1B] px-2.5 py-0.5 text-[10px] font-bold tracking-[0.22em] text-[#9E1B1B]">
                    TOP SECRET // EYES ONLY
                  </span>
                  <span className="text-[10px] tracking-[0.18em] text-[#5C4630]">LEVEL ∞</span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 text-[11px]">
                  <div>
                    <span className="block text-[9px] tracking-[0.2em] text-[#6E563B]">
                      CLASSIFICATION
                    </span>
                    <strong className="font-semibold">SLAF // MATRIMONIAL OPS</strong>
                  </div>
                  <div>
                    <span className="block text-[9px] tracking-[0.2em] text-[#6E563B]">
                      OPERATION CODENAME
                    </span>
                    <strong className="font-semibold">BLUE WINGS</strong>
                  </div>
                  <div>
                    <span className="block text-[9px] tracking-[0.2em] text-[#6E563B]">
                      OPERATIVE
                    </span>
                    <strong className="font-semibold truncate block">{recipient}</strong>
                  </div>
                  <div>
                    <span className="block text-[9px] tracking-[0.2em] text-[#6E563B]">STATUS</span>
                    <strong className="font-semibold text-[#1E5E3A]">
                      {stage === 'idle' ? 'INBOUND' : 'CLEARANCE GRANTED'}
                    </strong>
                  </div>
                </div>

                <div className="mt-5 rounded border border-[#2A1F14]/20 bg-[#E8D7B9] p-3.5 text-[11px] leading-relaxed text-[#3B2C1E]">
                  <p className="font-bold tracking-[0.18em] text-[10px] uppercase mb-1">
                    MISSION BRIEFING ENCLOSED
                  </p>
                  Contents pertain to the ceremonial union of{' '}
                  <strong>
                    {config.hero.primaryName} &amp; {config.hero.secondaryName}
                  </strong>
                  . Attendance is requested. Classification clearance granted upon receipt.
                </div>

                <button
                  type="button"
                  onClick={handleTriggerOpen}
                  className="mt-5 w-full flex items-center justify-center gap-2 rounded-xs bg-[#2A1F14] py-3.5 text-xs font-bold uppercase tracking-[0.3em] text-[#D4B87A] hover:bg-[#3B2C1E] transition-colors cursor-pointer"
                >
                  <LockOpen className="h-3.5 w-3.5" /> ◆ OPEN BRIEFING ◆
                </button>
              </motion.div>
            </div>
          )}

          {/* ==================== 7. CONFETTI POP — BIRTHDAY SURPRISE GIFT BOX ==================== */}
          {introStyle === 'gift-box-pop' && (
            <div
              onClick={handleTriggerOpen}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleTriggerOpen()}
              className="relative h-full w-full flex flex-col items-center justify-center bg-[#FFF8E7] px-6 text-center cursor-pointer"
              style={{
                backgroundImage: 'radial-gradient(#E5DBC3 1.2px, transparent 1.2px)',
                backgroundSize: '20px 20px',
                fontFamily: "'Poppins', sans-serif",
              }}
            >
              <motion.div
                animate={{ opacity: stage !== 'idle' ? 0 : 1, y: stage !== 'idle' ? -20 : 0 }}
                className="mb-4"
              >
                <p
                  className="text-2xl text-[#FF3B7F]"
                  style={{ fontFamily: "'Great Vibes', cursive" }}
                >
                  A little surprise for
                </p>
                <p className="mt-0.5 text-xl @sm:text-2xl font-bold text-[#1B1B2F]">{recipient}</p>
              </motion.div>

              {/* Illustrated Neo-Brutalist Gift Box (matching 58-confetti-pop-01-cover.png!) */}
              <motion.div
                animate={
                  stage === 'idle'
                    ? { rotate: [-1.2, 1.2, -1.2] }
                    : { scale: 1.18, opacity: 0, y: -30 }
                }
                transition={
                  stage === 'idle'
                    ? { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
                    : { duration: 0.55 }
                }
                className="relative w-60 @sm:w-64 pt-8"
              >
                {/* Tilted Tag */}
                <div className="absolute -left-3 top-3 z-30 -rotate-6 rounded-xl border-[3px] border-[#1B1B2F] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1B1B2F] shadow-[3px_3px_0_#1B1B2F]">
                  {config.hero.primaryName} {config.hero.connector} {config.hero.secondaryName}!
                </div>

                {/* Cyan Ribbon Bow */}
                <div className="mx-auto flex items-center justify-center -mb-1">
                  <span className="h-7 w-10 -rotate-12 rounded-full border-[3px] border-[#1B1B2F] bg-[#18B8F0]" />
                  <span className="h-5 w-5 z-10 -mx-1.5 rounded-md border-[3px] border-[#1B1B2F] bg-[#18B8F0]" />
                  <span className="h-7 w-10 rotate-12 rounded-full border-[3px] border-[#1B1B2F] bg-[#18B8F0]" />
                </div>

                {/* Pink Box Lid */}
                <motion.div
                  animate={stage !== 'idle' ? { y: -70, rotate: 16 } : { y: 0, rotate: 0 }}
                  className="relative z-20 h-11 w-full rounded-xl border-[3px] border-[#1B1B2F] bg-[#FF3B7F] shadow-[4px_4px_0_#1B1B2F] flex justify-center"
                >
                  <span className="h-full w-9 border-x-[3px] border-[#1B1B2F] bg-[#18B8F0]" />
                </motion.div>

                {/* Yellow Box Body with Stars & Age Badge */}
                <div className="relative mx-auto -mt-1 h-44 w-[90%] rounded-b-2xl border-[3px] border-[#1B1B2F] bg-[#FFD23F] shadow-[6px_6px_0_#1B1B2F] flex justify-center overflow-hidden">
                  <span className="h-full w-9 border-x-[3px] border-[#1B1B2F] bg-[#18B8F0]" />
                  <span className="absolute left-6 top-6 text-xl text-[#FF3B7F]">★</span>
                  <span className="absolute left-12 bottom-9 text-lg text-[#2EC4B6]">★</span>
                  <span className="absolute right-8 top-8 text-lg text-[#FF3B7F]">★</span>
                  <div className="absolute right-4 bottom-4 grid h-14 w-14 place-items-center rounded-full border-[3px] border-[#1B1B2F] bg-[#FF3B7F] text-2xl font-extrabold text-white shadow-[3px_3px_0_#1B1B2F]">
                    {config.hero.secondaryName || '5'}
                  </div>
                </div>
              </motion.div>

              <span className="mt-9 inline-flex items-center gap-2 rounded-full border-[3px] border-[#1B1B2F] bg-[#FF3B7F] px-8 py-3 text-xs font-bold uppercase tracking-[0.2em] text-white shadow-[4px_4px_0_#1B1B2F]">
                <Gift className="h-4 w-4" /> TAP TO OPEN
              </span>
            </div>
          )}

          {/* ==================== 8. TOP-FLAP 3D FOIL / OVAL PORTRAIT ENVELOPE (Noir Photobooth & Colombo Pop-Up) ==================== */}
          {introStyle === 'top-flap-foil' && (
            <div
              onClick={handleTriggerOpen}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleTriggerOpen()}
              className="relative h-full w-full max-w-[500px] mx-auto overflow-hidden cursor-pointer shadow-2xl"
              style={{
                perspective: '1100px',
                backgroundColor: themeId === 'colombo-popup' ? '#0E0E0E' : '#D9D9DB',
              }}
            >
              {/* Open Dark Pocket + Rising White Inner Card */}
              <div className="absolute inset-0 bg-[#1B1B1E]" />
              <motion.div
                animate={{ y: stage !== 'idle' ? '6%' : '105%' }}
                transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-x-[9%] top-[8%] h-[62%] rounded-xs bg-[#F6F6F4] p-6 shadow-2xl flex flex-col items-center justify-center text-center"
              >
                <div className="inset-3 border border-black/15 w-full h-full flex flex-col items-center justify-center p-4">
                  <p className="font-script text-3xl text-[#1D1D20]">
                    {config.hero.primaryName} &amp; {config.hero.secondaryName}
                  </p>
                </div>
              </motion.div>

              {/* Top-Hinged Giant V-Flap (matching 59-noir-photobooth & 60-colombo-popup) */}
              <motion.div
                style={{
                  transformOrigin: '50% 0%',
                  clipPath: 'polygon(0% 0%, 100% 0%, 100% 48%, 50% 76%, 0% 48%)',
                  backgroundColor: themeId === 'colombo-popup' ? '#171717' : '#E5E5E7',
                  backgroundImage:
                    themeId === 'colombo-popup'
                      ? 'linear-gradient(180deg, #1E1E1E 0%, #101010 100%)'
                      : `url(${artwork.cardTextureUrl})`,
                }}
                animate={{ rotateX: stage !== 'idle' ? -175 : 0 }}
                transition={{ duration: 1.05, ease: [0.55, 0.05, 0.35, 1] }}
                className="absolute inset-0 z-20 flex flex-col items-center pt-10 px-6 text-center shadow-2xl"
              >
                {themeId === 'noir-photobooth' ? (
                  <>
                    <p className="italic text-base text-[#2A2A2D] font-serif-display">
                      Dear {recipient}
                    </p>
                    <div className="mt-4 h-64 w-48 @sm:h-72 @sm:w-52 overflow-hidden rounded-full border-4 border-white/75 shadow-inner bg-zinc-400">
                      <img
                        src={config.hero.backgroundImage}
                        alt=""
                        className="h-full w-full object-cover grayscale contrast-110"
                      />
                    </div>
                    <p
                      className="mt-5 text-4xl text-[#6A6A70]"
                      style={{
                        fontFamily: "'Pinyon Script', cursive",
                        textShadow: '0 1px 0 rgba(255,255,255,0.85)',
                      }}
                    >
                      {config.hero.primaryName.charAt(0)} &amp;{' '}
                      {config.hero.secondaryName.charAt(0)}
                    </p>
                  </>
                ) : (
                  <div className="mt-auto mb-[36%] flex flex-col items-center">
                    <p
                      className="text-5xl @sm:text-6xl px-4 py-2"
                      style={{
                        fontFamily: "'Pinyon Script', cursive",
                        background:
                          'linear-gradient(104deg, #8f8f8f 0%, #f6f6f6 28%, #a6a6a6 48%, #ededed 68%, #8b8b8b 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                      }}
                    >
                      {config.hero.primaryName.charAt(0)} &amp;{' '}
                      {config.hero.secondaryName.charAt(0)}
                    </p>
                  </div>
                )}
              </motion.div>

              {/* Bottom Caption */}
              <motion.div
                animate={{ opacity: stage !== 'idle' ? 0 : 1 }}
                className="absolute inset-x-0 bottom-12 z-30 text-center space-y-2"
              >
                {themeId === 'colombo-popup' && (
                  <p
                    className="text-2xl @sm:text-3xl text-zinc-200"
                    style={{ fontFamily: "'Pinyon Script', cursive" }}
                  >
                    {config.hero.displayDate}
                  </p>
                )}
                <p
                  className={`text-[10px] font-semibold uppercase tracking-[0.42em] ${
                    themeId === 'colombo-popup' ? 'text-zinc-300' : 'text-[#2A2A2D]'
                  }`}
                >
                  TAP TO OPEN
                </p>
              </motion.div>
            </div>
          )}

          {/* ==================== 9. PARTING CRIMSON VELVET CURTAINS (Velvet Homecoming) ==================== */}
          {introStyle === 'velvet-curtain' && (
            <div
              onClick={handleTriggerOpen}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleTriggerOpen()}
              className="relative h-full w-full flex items-center justify-center overflow-hidden cursor-pointer bg-[#2B050C]"
            >
              <motion.div
                animate={{ x: stage !== 'idle' ? '-102%' : '0%' }}
                transition={{ duration: 1.15, ease: [0.32, 0.72, 0, 1] }}
                className="absolute inset-y-0 left-0 w-1/2 z-20 border-r border-[#D4B25E]/35 shadow-2xl"
                style={{
                  backgroundImage: `url(${THEME_CARD_TEXTURES.burgundyVelvet})`,
                  backgroundSize: 'cover',
                }}
              />
              <motion.div
                animate={{ x: stage !== 'idle' ? '102%' : '0%' }}
                transition={{ duration: 1.15, ease: [0.32, 0.72, 0, 1] }}
                className="absolute inset-y-0 right-0 w-1/2 z-20 border-l border-[#D4B25E]/35 shadow-2xl"
                style={{
                  backgroundImage: `url(${THEME_CARD_TEXTURES.burgundyVelvet})`,
                  backgroundSize: 'cover',
                }}
              />
              <motion.div
                animate={{ opacity: stage !== 'idle' ? 0 : 1, scale: stage !== 'idle' ? 0.85 : 1 }}
                className="relative z-30 flex flex-col items-center px-6 text-center text-[#FBF1E4]"
              >
                <p className="text-[10px] uppercase tracking-[0.34em] text-[#D4B25E]">
                  HOMECOMING CELEBRATION
                </p>
                <h2 className="mt-3 font-serif-display text-3xl @sm:text-4xl">
                  {config.hero.primaryName} &amp; {config.hero.secondaryName}
                </h2>
                <div className="my-6 relative h-32 w-32 flex items-center justify-center">
                  <img
                    src={artwork.waxSealUrl}
                    alt=""
                    className="h-full w-full object-contain drop-shadow-2xl"
                  />
                  {renderSealCenterEmblem()}
                </div>
                <p
                  className="text-2xl text-[#E8C574]"
                  style={{ fontFamily: "'Great Vibes', cursive" }}
                >
                  Dear {recipient}
                </p>
                <p className="mt-2 text-[10px] uppercase tracking-[0.32em] text-[#FBF1E4]/80">
                  TAP SEAL TO PART VELVET CURTAINS
                </p>
              </motion.div>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
