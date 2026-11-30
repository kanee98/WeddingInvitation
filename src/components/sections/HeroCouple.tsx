import { useState, type PointerEvent } from 'react';
import { motion } from 'motion/react';
import {
  ChevronDown,
  Dices,
  Flame,
  MapPin,
  Plane,
  RotateCw,
  Shield,
  Sparkles,
  Users,
} from 'lucide-react';
import type {
  GuestContext,
  InvitationContent,
  InvitationTemplateConfig,
} from '../../types/invitation';
import { formatDotDate } from '../../utils/themeVars';

interface HeroCoupleProps {
  template: InvitationTemplateConfig;
  content: InvitationContent;
  guest: GuestContext;
  vernacular?: 'sinhala' | 'tamil' | null;
  onChangeVernacular?: (next: 'sinhala' | 'tamil' | null) => void;
  onOpenRsvp: () => void;
  onOpenMap: () => void;
}

const SINHALA_MONTHS = [
  'ජනවාරි', 'පෙබරවාරි', 'මාර්තු', 'අප්‍රේල්', 'මැයි', 'ජූනි',
  'ජූලි', 'අගෝස්තු', 'සැප්තැම්බර්', 'ඔක්තෝබර්', 'නොවැම්බර්', 'දෙසැම්බර්',
];

const SINHALA_WEEKDAYS = [
  'ඉරිදා', 'සඳුදා', 'අඟහරුවාදා', 'බදාදා', 'බ්‍රහස්පතින්දා', 'සිකුරාදා', 'සෙනසුරාදා',
];

export function HeroCouple({
  template,
  content,
  guest,
  vernacular,
  onChangeVernacular,
  onOpenRsvp,
  onOpenMap,
}: HeroCoupleProps) {
  const [postcardFlipped, setPostcardFlipped] = useState(false);
  // 3D Tilt state for Colombo Pop-Up Diorama (`colombo-diorama`)
  const [tilt, setTilt] = useState({ rx: 8, ry: -8 });
  // Spinning 3-Reel Jackpot state (`lucky-jackpot`)
  const [reelSpinning, setReelSpinning] = useState(false);
  const [reelLocked, setReelLocked] = useState(false);

  const dotDate = formatDotDate(content.dateISO, content.displayDate);

  const dt = new Date(content.dateISO);
  const validDate = !Number.isNaN(dt.getTime());
  const yearNum = validDate ? dt.getFullYear() : 2027;
  const dayNum = validDate ? dt.getDate() : 19;
  const shortMonth = validDate
    ? dt.toLocaleString('en-US', { month: 'short' }).toUpperCase()
    : 'AUG';
  const monthLabel =
    vernacular === 'sinhala'
      ? SINHALA_MONTHS[validDate ? dt.getMonth() : 7]
      : validDate
        ? dt.toLocaleString('en-US', { month: 'long' })
        : 'August';
  const weekdayLabel =
    vernacular === 'sinhala'
      ? SINHALA_WEEKDAYS[validDate ? dt.getDay() : 4]
      : validDate
        ? dt.toLocaleString('en-US', { weekday: 'long' })
        : 'Thursday';

  const handleDioramaMove = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 22, ry: nx * 24 });
  };

  const triggerJackpotSpin = () => {
    if (reelSpinning) return;
    setReelSpinning(true);
    setReelLocked(false);
    window.setTimeout(() => {
      setReelSpinning(false);
      setReelLocked(true);
    }, 1150);
  };

  const languageSwitchPill = template.features.bilingual && onChangeVernacular && (
    <div className="sticky top-14 z-35 flex justify-end px-4 pt-1 pointer-events-none">
      <div
        className="pointer-events-auto inline-flex items-center rounded-full border bg-white/90 p-0.5 shadow-sm backdrop-blur-sm"
        style={{ borderColor: 'var(--inv-border)' }}
      >
        <button
          type="button"
          onClick={() => onChangeVernacular(template.features.bilingual!)}
          className="rounded-full px-3 py-1 text-[11px] font-semibold transition cursor-pointer"
          style={
            vernacular === template.features.bilingual
              ? { backgroundColor: template.palette.accent, color: '#FFFFFF' }
              : { color: template.palette.accent }
          }
        >
          {template.features.bilingual === 'sinhala' ? 'සිං' : 'தமிழ்'}
        </button>
        <button
          type="button"
          onClick={() => onChangeVernacular(null)}
          className="rounded-full px-3 py-1 text-[11px] font-semibold transition cursor-pointer"
          style={
            !vernacular
              ? { backgroundColor: template.palette.accent, color: '#FFFFFF' }
              : { color: template.palette.accent }
          }
        >
          EN
        </button>
      </div>
    </div>
  );

  const guestBadge = guest.hasExplicitGuest && (
    <motion.div
      initial={{ scale: 0.92, y: 10, opacity: 0 }}
      animate={{ scale: 1, y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 26 }}
      className="mx-auto my-4 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs shadow-2xs"
      style={{
        borderColor: 'var(--inv-border)',
        backgroundColor: 'var(--inv-surface)',
        color: 'var(--inv-ink)',
      }}
    >
      <Users className="h-3.5 w-3.5" style={{ color: 'var(--inv-accent)' }} />
      <span>
        Reserved for <strong>{guest.name}</strong> ({guest.seats})
      </span>
    </motion.div>
  );

  /* ============================================================================
   * 1. MANDALA LOTUS (`mandala-lotus`)
   * ============================================================================ */
  if (template.layout === 'mandala-lotus') {
    const isSi = vernacular === 'sinhala';
    const hasDefaultParents = Boolean(content.brideParents || content.groomParents);
    return (
      <header id="hero" className="relative overflow-hidden pb-8 text-center">
        {languageSwitchPill}

        <div className="relative -mt-10 flex justify-center overflow-hidden">
          <motion.img
            src="/assets/themes/mandala-wheel.png"
            alt=""
            aria-hidden="true"
            animate={{ rotate: 360 }}
            transition={{ duration: 110, repeat: Infinity, ease: 'linear' }}
            className="pointer-events-none -mt-44 h-[350px] w-[350px] object-contain opacity-90 select-none"
          />
        </div>

        <div className="relative z-10 mt-2 px-5">
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-medium"
            style={{
              color: template.palette.accent,
              fontFamily: isSi ? "'Noto Serif Sinhala', Georgia, serif" : 'var(--font-script)',
            }}
          >
            {isSi ? 'සාදර ඇරයුමයි !' : 'Warmest Invitation!'}
          </motion.p>

          {guestBadge}

          {/* Two-Column Side-by-Side Bride & Groom Lineage */}
          <div className="mx-auto mt-5 grid max-w-[365px] grid-cols-2 gap-4 text-center">
            <div className="space-y-1.5">
              {hasDefaultParents && (
                <p
                  className="text-[11px] leading-relaxed"
                  style={{
                    color: 'var(--inv-muted)',
                    fontFamily: isSi ? "'Noto Serif Sinhala', serif" : 'var(--font-serif)',
                  }}
                >
                  {isSi
                    ? 'මහනුවර පදිංචි රත්වත්තේ මහතාගේ සහ එම මහත්මියගේ ආදරණීය දියණිය'
                    : content.brideParents}
                </p>
              )}
              <h1
                className="pt-1 text-2xl font-medium"
                style={{
                  color: template.palette.accent,
                  fontFamily: isSi ? "'Noto Serif Sinhala', serif" : 'var(--font-display)',
                }}
              >
                {content.brideName}
              </h1>
            </div>

            <div className="space-y-1.5">
              {hasDefaultParents && (
                <p
                  className="text-[11px] leading-relaxed"
                  style={{
                    color: 'var(--inv-muted)',
                    fontFamily: isSi ? "'Noto Serif Sinhala', serif" : 'var(--font-serif)',
                  }}
                >
                  {isSi
                    ? 'කොළඹ පදිංචි විජේරත්න මහතාගේ සහ එම මහත්මියගේ ආදරණීය පුතු'
                    : content.groomParents}
                </p>
              )}
              <h2
                className="pt-1 text-2xl font-medium"
                style={{
                  color: template.palette.accent,
                  fontFamily: isSi ? "'Noto Serif Sinhala', serif" : 'var(--font-display)',
                }}
              >
                {content.groomName}
              </h2>
            </div>
          </div>

          {/* Pulsing Golden Aura + Sculpted Lotus Couple */}
          <div data-parallax="mid" className="relative mx-auto mt-5 max-w-[310px]">
            <motion.div
              animate={{ scale: [0.95, 1.06, 0.95], opacity: [0.25, 0.45, 0.25] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute inset-10 rounded-full blur-2xl"
              style={{ backgroundColor: template.palette.foilLight }}
            />
            <img
              src="/assets/themes/lotus-couple.png"
              alt={`${content.brideName} and ${content.groomName}`}
              className="relative mx-auto w-full object-contain drop-shadow-[0_12px_24px_rgba(140,102,32,0.16)]"
            />
          </div>

          <p
            className="mx-auto mt-4 max-w-[330px] text-xs leading-relaxed"
            style={{
              color: 'var(--inv-ink)',
              fontFamily: isSi ? "'Noto Serif Sinhala', serif" : 'var(--font-serif)',
            }}
          >
            {isSi && hasDefaultParents
              ? 'චාරිත්‍රානුකූලව අතිනත ගැනීමේ ප්‍රීතිය නිමිත්තෙන්'
              : content.invitationProse}
          </p>

          {/* Split Horizontal Rule Date */}
          <div className="mx-auto mt-6 max-w-[345px]">
            <p className="text-xl tracking-[0.22em]" style={{ color: template.palette.accent, fontFamily: 'var(--font-display)' }}>
              {yearNum}
            </p>
            <div className="mt-2 grid grid-cols-3 items-center gap-2">
              <div
                className="border-y py-2 text-xs font-medium"
                style={{
                  borderColor: `${template.palette.accent}66`,
                  color: 'var(--inv-ink)',
                  fontFamily: isSi ? "'Noto Serif Sinhala', serif" : 'var(--font-serif)',
                }}
              >
                {monthLabel}
              </div>
              <div className="text-5xl font-semibold leading-none" style={{ color: template.palette.accent, fontFamily: 'var(--font-display)' }}>
                {String(dayNum).padStart(2, '0')}
              </div>
              <div
                className="border-y py-2 text-xs font-medium"
                style={{
                  borderColor: `${template.palette.accent}66`,
                  color: 'var(--inv-ink)',
                  fontFamily: isSi ? "'Noto Serif Sinhala', serif" : 'var(--font-serif)',
                }}
              >
                {weekdayLabel}
              </div>
            </div>
            <p className="mt-3 text-xs" style={{ color: 'var(--inv-muted)', fontFamily: 'var(--font-serif)' }}>
              {content.displayTime} · {content.venueSummary}
            </p>
          </div>
        </div>
      </header>
    );
  }

  /* ============================================================================
   * 2. ROYAL KANDYAN STORYBOOK (`nilame-storybook`)
   * ============================================================================ */
  if (template.layout === 'nilame-storybook') {
    const brideChars = content.brideName.split('');
    const groomChars = content.groomName.split('');
    return (
      <header id="hero" className="relative overflow-hidden px-5 pt-10 pb-10 text-center">
        <img
          src="/assets/themes/floral-corner.png"
          alt=""
          data-parallax="fg"
          className="pointer-events-none absolute -top-3 -left-3 z-10 w-32 object-contain mix-blend-multiply"
        />
        <img
          src="/assets/themes/floral-corner.png"
          alt=""
          data-parallax="fg"
          className="pointer-events-none absolute -top-3 -right-3 z-10 w-32 -scale-x-100 object-contain mix-blend-multiply"
        />

        {/* Double-Bordered Museum Kandyan Storybook Frame */}
        <div
          className="relative mx-auto max-w-[355px] rounded-t-[170px] rounded-b-3xl border-2 p-2 shadow-lg"
          style={{ borderColor: template.palette.accent, backgroundColor: 'var(--inv-surface)' }}
        >
          <div
            className="rounded-t-[162px] rounded-b-2xl border px-5 pt-12 pb-7"
            style={{ borderColor: `${template.palette.accent}55` }}
          >
            <img
              src="/assets/themes/kandyan-border.png"
              alt=""
              className="mx-auto mb-3 h-8 w-48 object-contain"
            />
            {content.blessingTop && (
              <p className="text-xs font-medium" style={{ color: template.palette.accent, fontFamily: "'Noto Serif Sinhala', serif" }}>
                {content.blessingTop}
              </p>
            )}

            {/* Staggered Kinetic Foil Letter Reveal — Word-Safe Stacking */}
            <h1
              className="mt-3 flex flex-col items-center gap-0.5 text-[28px] leading-tight tracking-wide"
              style={{ fontFamily: 'var(--font-display)', color: 'var(--inv-ink)' }}
            >
              <span className="inline-block whitespace-nowrap">
                {brideChars.map((ch, idx) => (
                  <motion.span
                    key={`b-${idx}`}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: idx * 0.03 }}
                    className="inline-block"
                  >
                    {ch === ' ' ? '\u00A0' : ch}
                  </motion.span>
                ))}
              </span>
              <motion.span
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.35, delay: brideChars.length * 0.03 }}
                className="text-xl leading-none"
                style={{ color: template.palette.accent, fontFamily: 'var(--font-script)' }}
              >
                {content.connector}
              </motion.span>
              <span className="inline-block whitespace-nowrap">
                {groomChars.map((ch, idx) => (
                  <motion.span
                    key={`g-${idx}`}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: (brideChars.length + 1 + idx) * 0.03 }}
                    className="inline-block"
                  >
                    {ch === ' ' ? '\u00A0' : ch}
                  </motion.span>
                ))}
              </span>
            </h1>

            {guestBadge}

            <div className="mx-auto mt-4 aspect-[4/4.6] overflow-hidden rounded-t-[130px] rounded-b-xl border" style={{ borderColor: template.palette.accent }}>
              <img src={content.heroImage} alt="" className="h-full w-full object-cover" />
            </div>

            <p className="mt-4 text-xs leading-relaxed" style={{ color: 'var(--inv-muted)', fontFamily: 'var(--font-serif)' }}>
              {content.invitationProse}
            </p>

            <div
              className="mt-4 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.2em]"
              style={{ backgroundColor: 'var(--inv-surface-alt)', color: 'var(--inv-accent)' }}
            >
              <Sparkles className="h-3 w-3" /> {content.displayDate} · {content.displayTime}
            </div>
          </div>
        </div>
      </header>
    );
  }

  /* ============================================================================
   * 3. SKY TO SHANGRI-LA (`sky-journey`) — Zooming Window + Perforated Boarding Pass
   * ============================================================================ */
  if (template.layout === 'sky-journey') {
    return (
      <header id="hero" className="relative overflow-hidden text-center">
        <div className="relative flex min-h-[92vh] flex-col items-center justify-between overflow-hidden px-6 py-14 text-white">
          <img
            src="/assets/themes/sky-cabin-window.webp"
            alt="Cabin Window"
            data-zoom-hero="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover will-change-transform"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#040B1A]/75 via-transparent to-[#040B1A]/85" />

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="relative z-10 pt-4"
          >
            <p className="text-[10px] font-medium uppercase tracking-[0.36em] text-[#B8CCE8]">
              {content.eyebrow}
            </p>
            <p className="mt-2 text-2xl italic text-white/95" style={{ fontFamily: 'var(--font-serif)' }}>
              you are invited
            </p>
          </motion.div>

          <div className="relative z-10 flex flex-col items-center">
            <span className="text-[9px] uppercase tracking-[0.34em] text-white/75">Scroll Descent</span>
            <ChevronDown className="mt-1 h-4 w-4 animate-bounce text-[#D8A95B]" />
          </div>
        </div>

        {/* Sunset Jet Descent + Perforated Boarding Pass Ticket */}
        <div className="relative flex min-h-[86vh] flex-col items-center justify-end overflow-hidden px-5 py-12 text-white">
          <img
            src="/assets/themes/sky-sunset-jet.webp"
            alt="Sunset Flight"
            data-parallax="bg"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08142C] via-[#08142C]/50 to-transparent" />

          {/* Authentic Perforated Boarding Pass Card */}
          <div
            data-parallax="mid"
            className="relative z-10 w-full max-w-[355px] overflow-hidden rounded-3xl border border-white/20 bg-[#0A1836]/88 text-left shadow-2xl backdrop-blur-md"
          >
            <div className="flex items-center justify-between bg-[#D8A95B] px-5 py-2.5 text-[10px] font-bold uppercase tracking-[0.24em] text-[#08142C]">
              <span>First Class Boarding Pass</span>
              <span>FLT · 2027</span>
            </div>

            <div className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[9px] uppercase tracking-widest text-white/55">Origin</span>
                  <p className="text-xl font-semibold text-white" style={{ fontFamily: 'var(--font-display)' }}>CMB</p>
                </div>
                <div className="flex flex-1 items-center px-3">
                  <span className="h-px flex-1 border-t border-dashed border-[#D8A95B]/60" />
                  <Plane className="mx-2 h-4 w-4 text-[#D8A95B]" />
                  <span className="h-px flex-1 border-t border-dashed border-[#D8A95B]/60" />
                </div>
                <div className="text-right">
                  <span className="text-[9px] uppercase tracking-widest text-white/55">Destination</span>
                  <p className="text-xl font-semibold text-[#F5D99B]" style={{ fontFamily: 'var(--font-display)' }}>FOREVER</p>
                </div>
              </div>

              <h1 className="mt-4 text-center text-3xl text-white" style={{ fontFamily: 'var(--font-display)' }}>
                {content.brideName}{' '}
                <span className="text-2xl text-[#D8A95B]" style={{ fontFamily: 'var(--font-script)' }}>
                  {content.connector}
                </span>{' '}
                {content.groomName}
              </h1>

              <p className="mt-2 text-center text-xs leading-relaxed text-white/80" style={{ fontFamily: 'var(--font-serif)' }}>
                {content.invitationProse}
              </p>
            </div>

            {/* Perforated Tear-Off Stub */}
            <div className="relative border-t border-dashed border-white/20 bg-black/25 px-5 py-3.5">
              <span className="absolute -top-2.5 -left-2.5 h-5 w-5 rounded-full bg-[#08142C]" />
              <span className="absolute -top-2.5 -right-2.5 h-5 w-5 rounded-full bg-[#08142C]" />
              <div className="grid grid-cols-3 gap-2 text-[10px]">
                <div>
                  <span className="block text-white/50">PASSENGER</span>
                  <strong className="truncate block text-[#F5D99B]">
                    {guest.hasExplicitGuest ? guest.name : 'VIP GUEST'}
                  </strong>
                </div>
                <div>
                  <span className="block text-white/50">DATE</span>
                  <strong className="text-white">{dotDate}</strong>
                </div>
                <div className="text-right">
                  <span className="block text-white/50">BOARDING</span>
                  <strong className="text-[#D8A95B]">{content.displayTime}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>
    );
  }

  /* ============================================================================
   * 4. ROSE GETAWAY (`rose-postcard`) — Waterfront + 3D Flip Postcard + Polaroid
   * ============================================================================ */
  if (template.layout === 'rose-postcard') {
    return (
      <header id="hero" className="relative overflow-hidden text-center">
        <div className="relative flex min-h-[88vh] flex-col items-center justify-between overflow-hidden px-6 pt-14 pb-14">
          <img
            src="/assets/themes/rose-waterfront-convertible.webp"
            alt="Waterfront Sunset Getaway"
            data-zoom-hero="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-gradient-to-b from-[#FCEAE3]/85 via-[#FCEAE3]/35 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[var(--inv-canvas)] to-transparent" />

          <div className="relative z-20 inline-flex items-center rounded-full border border-[#8E4B56]/15 bg-white/80 px-5 py-2 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#5C2B34] shadow-xs backdrop-blur-md">
            <a href="#schedule" className="px-3 hover:opacity-75">Details</a>
            <span className="h-3.5 w-px bg-[#8E4B56]/25" />
            <button type="button" onClick={onOpenRsvp} className="px-3 hover:opacity-75 cursor-pointer uppercase tracking-[0.26em]">
              RSVP
            </button>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative z-10 mb-auto pt-8"
          >
            <p className="text-5xl leading-none text-[#5B2933]" style={{ fontFamily: 'var(--font-script)' }}>
              With love &amp; joy
            </p>
            <p className="mt-2.5 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#6F3B45]">
              {content.eyebrow}
            </p>
            {guestBadge}
          </motion.div>
        </div>

        {/* Interactive 3D Flip Postcard */}
        <div className="relative px-5 py-8">
          <h2 className="text-4xl" style={{ fontFamily: 'var(--font-script)', color: 'var(--inv-ink)' }}>
            Save the date
          </h2>
          <p className="mt-1 text-sm italic" style={{ fontFamily: 'var(--font-serif)', color: 'var(--inv-muted)' }}>
            A postcard, just for you. Tap to turn it over.
          </p>

          <div className="mx-auto mt-5 max-w-[350px] [perspective:1100px]">
            <motion.button
              type="button"
              onClick={() => setPostcardFlipped((f) => !f)}
              animate={{ rotateY: postcardFlipped ? 180 : 0 }}
              transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformStyle: 'preserve-3d' }}
              className="relative aspect-[16/10.6] w-full rounded-xl shadow-[0_18px_38px_rgba(90,42,50,0.18)] cursor-pointer focus:outline-none"
            >
              <div
                style={{ backfaceVisibility: 'hidden' }}
                className="absolute inset-0 overflow-hidden rounded-xl border-[6px] border-[#FFFDF9] bg-[#FFFDF9]"
              >
                <img src="/assets/themes/rose-waterfront-convertible.webp" alt="" className="h-full w-full object-cover object-bottom" />
                <div className="absolute inset-0 bg-gradient-to-b from-[#FCEAE3]/85 via-transparent to-black/35" />
                <div className="absolute inset-x-0 top-3 text-center">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.3em] text-[#6D3A44]">Greetings From</p>
                  <p className="mt-0.5 text-3xl text-[#582630]" style={{ fontFamily: 'var(--font-script)' }}>
                    {content.brideName} &amp; {content.groomName}
                  </p>
                </div>
                <span className="absolute right-3 bottom-2 inline-flex items-center gap-1 text-[11px] italic text-white drop-shadow">
                  turn me over <RotateCw className="h-3 w-3" />
                </span>
              </div>

              <div
                style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
                className="absolute inset-0 flex rounded-xl border-[6px] border-[#FFFDF9] bg-[#FFF9F5] p-4 text-left text-[#582630]"
              >
                <div className="flex-1 pr-3 border-r border-[#D9B8B2]/60 flex flex-col justify-between">
                  <p className="text-xs italic leading-relaxed" style={{ fontFamily: 'var(--font-serif)' }}>
                    {content.invitationProse}
                  </p>
                  <p className="text-lg" style={{ fontFamily: 'var(--font-script)' }}>
                    {content.brideName} &amp; {content.groomName}
                  </p>
                </div>
                <div className="w-28 pl-3 flex flex-col justify-between items-end">
                  <div className="h-11 w-9 rounded-xs border border-dashed border-[#B26370] bg-[#FCEEEB] flex items-center justify-center text-[8px] font-semibold uppercase tracking-wider text-[#B26370] text-center">
                    Ceylon<br />Post
                  </div>
                  <div className="w-full space-y-1 text-[10px] text-[#7F5059]">
                    <p className="font-semibold text-[#582630]">
                      {guest.hasExplicitGuest ? guest.name : 'Beloved Guest'}
                    </p>
                    <div className="h-px w-full bg-[#D9B8B2]" />
                    <p className="text-[9px]">{content.venueSummary}</p>
                  </div>
                </div>
              </div>
            </motion.button>
          </div>

          <p className="mt-5 text-xs font-medium uppercase tracking-[0.24em]" style={{ color: 'var(--inv-ink)' }}>
            {content.displayDate} · {content.displayTime}
          </p>
        </div>

        {/* Washi-Taped Polaroid Portrait */}
        <div className="relative px-5 pt-2 pb-6">
          <h3 className="text-4xl" style={{ fontFamily: 'var(--font-script)', color: 'var(--inv-ink)' }}>
            The happy couple
          </h3>
          <div className="relative mx-auto mt-6 max-w-[300px] -rotate-1.5 bg-white p-3 pb-6 shadow-[0_18px_36px_rgba(90,42,50,0.14)]">
            <div className="absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 bg-[#EFE2C6]/85 shadow-2xs" />
            <div className="aspect-[3.5/4.2] overflow-hidden bg-neutral-100">
              <img src={content.heroImage} alt="" className="h-full w-full object-cover" />
            </div>
            <p className="mt-3 text-2xl text-[#582630]" style={{ fontFamily: 'var(--font-script)' }}>
              {content.brideName} + {content.groomName}
            </p>
          </div>
        </div>
      </header>
    );
  }

  /* ============================================================================
   * 5. TEMPLE MANDAPAM (`kovil-mandapam`) — Swaying Garlands & Pulsing Lamp Glow
   * ============================================================================ */
  if (template.layout === 'kovil-mandapam') {
    const isTa = vernacular === 'tamil';
    return (
      <header id="hero" className="relative min-h-[90vh] overflow-hidden px-12 pt-14 pb-12 text-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-18 mix-blend-multiply"
          style={{ backgroundImage: 'url(/assets/themes/mandala-backdrop.webp)' }}
        />

        <motion.img
          src="/assets/themes/mandapam-pillars.png"
          alt=""
          aria-hidden="true"
          animate={{ scale: [1, 1.012, 1] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute inset-0 z-10 h-full w-full object-fill select-none"
        />

        <div className="relative z-20 mx-auto max-w-[260px] pt-4">
          {template.features.bilingual && onChangeVernacular && (
            <div className="mb-3 flex justify-center">
              <div
                className="inline-flex items-center rounded-full border bg-white/90 p-0.5 shadow-2xs backdrop-blur-sm"
                style={{ borderColor: 'var(--inv-border)' }}
              >
                <button
                  type="button"
                  onClick={() => onChangeVernacular('tamil')}
                  className="rounded-full px-3 py-0.5 text-[11px] font-semibold transition cursor-pointer"
                  style={
                    isTa
                      ? { backgroundColor: template.palette.accent, color: '#FFFFFF' }
                      : { color: template.palette.accent }
                  }
                >
                  தமிழ்
                </button>
                <button
                  type="button"
                  onClick={() => onChangeVernacular(null)}
                  className="rounded-full px-3 py-0.5 text-[11px] font-semibold transition cursor-pointer"
                  style={
                    !isTa
                      ? { backgroundColor: template.palette.accent, color: '#FFFFFF' }
                      : { color: template.palette.accent }
                  }
                >
                  EN
                </button>
              </div>
            </div>
          )}

          {content.blessingTop && (
            <p className="text-xs font-semibold tracking-wide" style={{ color: 'var(--inv-accent)', fontFamily: "'Noto Serif Tamil', Georgia, serif" }}>
              {content.blessingTop}
            </p>
          )}

          <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.28em]" style={{ color: 'var(--inv-muted)' }}>
            {isTa ? 'திருமண அழைப்பிதழ்' : content.eyebrow}
          </p>

          <h1 className="mt-4 text-3xl font-normal tracking-wide" style={{ color: 'var(--inv-ink)', fontFamily: 'var(--font-display)' }}>
            {content.brideName}
          </h1>

          <div className="my-2 flex items-center justify-center gap-3">
            <span className="h-px w-10" style={{ backgroundColor: template.palette.accent }} />
            <span className="text-lg italic" style={{ color: 'var(--inv-accent)', fontFamily: 'var(--font-serif)' }}>
              {content.connector}
            </span>
            <span className="h-px w-10" style={{ backgroundColor: template.palette.accent }} />
          </div>

          <h2 className="text-3xl font-normal tracking-wide" style={{ color: 'var(--inv-ink)', fontFamily: 'var(--font-display)' }}>
            {content.groomName}
          </h2>

          {guestBadge}

          <p className="mt-4 text-sm font-medium" style={{ color: 'var(--inv-ink)', fontFamily: 'var(--font-display)' }}>
            {content.displayDate}
          </p>

          <div
            className="mx-auto mt-3 inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-[10px] font-bold uppercase tracking-[0.2em] shadow-sm"
            style={{
              background: `linear-gradient(135deg, ${template.palette.foilLight} 0%, ${template.palette.accent} 100%)`,
              color: '#2A1405',
            }}
          >
            <Flame className="h-3.5 w-3.5" />
            Muhurtham · {content.displayTime}
          </div>

          <p className="mt-5 text-xs italic leading-relaxed" style={{ color: 'var(--inv-muted)', fontFamily: 'var(--font-serif)' }}>
            {isTa && Boolean(content.brideParents)
              ? 'இரு வீட்டுப் பெரியோர்களின் நல்லாசியுடன் நடைபெறும் மங்கலத் திருமண விழாவிற்கு அன்புடன் அழைக்கின்றோம்.'
              : content.invitationProse}
          </p>

          {/* Flickering Sacred Lamp Flame Halo + Brass Kuthu Vilakku */}
          <div className="relative mx-auto mt-6 flex h-38 w-32 items-center justify-center">
            <motion.span
              animate={{ scale: [0.9, 1.2, 0.95], opacity: [0.35, 0.65, 0.35] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute top-2 h-16 w-16 rounded-full bg-amber-400 blur-xl"
            />
            <img src="/assets/themes/vilakku-lamp.png" alt="Kuthu Vilakku" className="relative h-36 w-28 object-contain drop-shadow-lg" />
          </div>
        </div>
      </header>
    );
  }

  /* ============================================================================
   * 6. SOVEREIGN NIKAH (`nikah-arabesque`) — Mughal Mihrab Arch & Starlight
   * ============================================================================ */
  if (template.layout === 'nikah-arabesque') {
    return (
      <header id="hero" className="relative overflow-hidden px-5 pt-12 pb-10 text-center">
        <img
          src="/assets/themes/arch-frame.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-3 top-4 h-[560px] w-[calc(100%-1.5rem)] object-fill opacity-85"
        />
        <img
          src="/assets/themes/emboss-arabesque.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute top-20 left-1/2 w-72 -translate-x-1/2 opacity-18 mix-blend-screen"
        />

        <div className="relative z-10 mx-auto max-w-[320px] pt-8">
          {content.blessingTop && (
            <p className="text-xl tracking-wide" style={{ color: template.palette.foilLight, fontFamily: "'Amiri', serif" }}>
              {content.blessingTop}
            </p>
          )}
          {content.blessingTranslation && (
            <p className="mt-1 text-[11px] italic" style={{ color: 'var(--inv-muted)', fontFamily: 'var(--font-serif)' }}>
              {content.blessingTranslation}
            </p>
          )}

          {guestBadge}

          <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.32em]" style={{ color: template.palette.accent }}>
            {content.eyebrow}
          </p>

          <h1
            className="mt-3 text-4xl leading-tight"
            style={{
              fontFamily: 'var(--font-display)',
              backgroundImage: `linear-gradient(135deg, ${template.palette.accent}, ${template.palette.foilLight}, ${template.palette.accent})`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            {content.brideName}
            <span className="my-1 block text-2xl" style={{ fontFamily: 'var(--font-script)', WebkitTextFillColor: template.palette.foilLight }}>
              {content.connector}
            </span>
            {content.groomName}
          </h1>

          <p className="mt-4 text-sm leading-relaxed" style={{ color: 'var(--inv-ink)', fontFamily: 'var(--font-serif)' }}>
            {content.invitationProse}
          </p>

          <div className="mx-auto mt-6 aspect-[3.2/4] max-w-[265px] overflow-hidden rounded-t-[135px] rounded-b-2xl border-2 p-1.5 shadow-2xl" style={{ borderColor: template.palette.accent }}>
            <img src={content.heroImage} alt="" className="h-full w-full rounded-t-[128px] rounded-b-xl object-cover" />
          </div>

          <p className="mt-5 text-xs uppercase tracking-[0.26em]" style={{ color: template.palette.foilLight }}>
            {content.displayDate} · {content.displayTime}
          </p>
        </div>
      </header>
    );
  }

  /* ============================================================================
   * 7. CATHEDRAL & CHAPEL VOWS (`chapel-triptych`) — Sunlit Gothic 3-Lancet Arch
   * ============================================================================ */
  if (template.layout === 'chapel-triptych') {
    return (
      <header id="hero" className="relative overflow-hidden px-5 pt-12 pb-10 text-center">
        {/* Diagonal Warm Sanctuary Sunbeam Light Rays */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full opacity-55 blur-3xl"
          style={{
            background: 'conic-gradient(from 140deg at 50% 0%, transparent 0deg, #F7E1A0 35deg, transparent 70deg, #F7E1A0 105deg, transparent 140deg)',
          }}
        />

        <p className="relative z-10 text-[10px] font-semibold uppercase tracking-[0.34em]" style={{ color: 'var(--inv-accent)' }}>
          {content.eyebrow}
        </p>

        <h1 className="relative z-10 mt-3 text-4xl font-normal" style={{ fontFamily: 'var(--font-display)', color: 'var(--inv-ink)' }}>
          {content.brideName}{' '}
          <span className="text-3xl" style={{ fontFamily: 'var(--font-script)', color: 'var(--inv-accent)' }}>
            {content.connector}
          </span>{' '}
          {content.groomName}
        </h1>

        {guestBadge}

        {/* Gothic 3-Lancet Stained-Light Triptych Grid */}
        <div className="relative z-10 mx-auto mt-6 grid max-w-[360px] grid-cols-12 items-end gap-2">
          <div
            className="col-span-3 flex h-52 flex-col items-center justify-center rounded-t-full border px-1.5 text-center"
            style={{ borderColor: `${template.palette.accent}66`, backgroundColor: 'var(--inv-surface)' }}
          >
            <span className="text-[8px] uppercase tracking-widest" style={{ color: 'var(--inv-muted)' }}>Date</span>
            <strong className="mt-1 text-lg" style={{ fontFamily: 'var(--font-display)', color: 'var(--inv-accent)' }}>
              {String(dayNum).padStart(2, '0')}
            </strong>
            <span className="text-[9px] uppercase" style={{ color: 'var(--inv-ink)' }}>{shortMonth}</span>
            <span className="text-[9px]" style={{ color: 'var(--inv-muted)' }}>{yearNum}</span>
          </div>

          <div
            className="col-span-6 h-72 overflow-hidden rounded-t-full border-2 p-1 shadow-lg"
            style={{ borderColor: template.palette.accent, backgroundColor: 'var(--inv-surface)' }}
          >
            <img src={content.heroImage} alt="" className="h-full w-full rounded-t-full object-cover" />
          </div>

          <div
            className="col-span-3 flex h-52 flex-col items-center justify-center rounded-t-full border px-1.5 text-center"
            style={{ borderColor: `${template.palette.accent}66`, backgroundColor: 'var(--inv-surface)' }}
          >
            <MapPin className="h-3.5 w-3.5" style={{ color: 'var(--inv-accent)' }} />
            <span className="mt-1 text-[8px] uppercase tracking-wider leading-tight" style={{ color: 'var(--inv-ink)' }}>
              {content.displayTime}
            </span>
          </div>
        </div>

        <p className="relative z-10 mx-auto mt-6 max-w-[325px] text-sm leading-relaxed" style={{ fontFamily: 'var(--font-serif)', color: 'var(--inv-ink)' }}>
          {content.invitationProse}
        </p>
      </header>
    );
  }

  /* ============================================================================
   * 8. WINGS OF HONOUR (`tactical-dossier`) — SLAF Radar Sweep & HUD Dispatch
   * ============================================================================ */
  if (template.layout === 'tactical-dossier') {
    return (
      <header id="hero" className="relative overflow-hidden px-5 pt-10 pb-10 text-center">
        {/* Radar Concentric Rings */}
        <div className="relative mx-auto flex h-24 w-24 items-center justify-center">
          <motion.span
            animate={{ scale: [0.8, 1.5], opacity: [0.5, 0] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeOut' }}
            className="pointer-events-none absolute inset-0 rounded-full border border-[#D4B87A]"
          />
          <img src="/assets/themes/tactical-crest.png" alt="Winged Sabre Crest" className="relative h-16 w-auto object-contain drop-shadow-md" />
        </div>

        <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.28em]" style={{ color: 'var(--inv-accent)', fontFamily: 'var(--font-mono)' }}>
          {content.blessingTop || 'PER ARDUA AD ASTRA'}
        </p>

        {guestBadge}

        <h1 className="mt-3 text-3xl tracking-wider uppercase" style={{ fontFamily: 'var(--font-display)', color: 'var(--inv-ink)' }}>
          {content.brideName}
          <span className="my-1 block text-xl normal-case" style={{ fontFamily: 'var(--font-script)', color: 'var(--inv-accent)' }}>
            {content.connector}
          </span>
          {content.groomName}
        </h1>

        {/* HUD Telemetry Strip */}
        <div
          className="mx-auto mt-5 grid max-w-[350px] grid-cols-3 divide-x rounded-xl border py-3 text-[10px]"
          style={{
            borderColor: 'var(--inv-border)',
            backgroundColor: 'var(--inv-surface)',
            fontFamily: 'var(--font-mono)',
          }}
        >
          <div className="px-2">
            <span className="block text-[8px] opacity-60">MISSION DATE</span>
            <strong style={{ color: 'var(--inv-accent)' }}>{dotDate}</strong>
          </div>
          <div className="px-2">
            <span className="block text-[8px] opacity-60">HONOUR GUARD</span>
            <strong style={{ color: 'var(--inv-accent)' }}>SABRE ARCH</strong>
          </div>
          <div className="px-2">
            <span className="block text-[8px] opacity-60">CLEARANCE</span>
            <strong className="inline-flex items-center gap-0.5 text-emerald-400">
              <Shield className="h-2.5 w-2.5" /> CONFIRMED
            </strong>
          </div>
        </div>

        <div className="mx-auto mt-6 aspect-[3.4/4.1] max-w-[295px] overflow-hidden rounded-2xl border-2 p-1.5 shadow-2xl" style={{ borderColor: template.palette.accent }}>
          <img src={content.heroImage} alt="" className="h-full w-full rounded-xl object-cover" />
        </div>

        <p className="mx-auto mt-5 max-w-[330px] text-sm leading-relaxed" style={{ fontFamily: 'var(--font-serif)', color: 'var(--inv-ink)' }}>
          {content.invitationProse}
        </p>
      </header>
    );
  }

  /* ============================================================================
   * 9. VOGUE EDITORIAL & NOIR BOOTH (`vogue-noir`) — Magazine Cover Masthead
   * ============================================================================ */
  if (template.layout === 'vogue-noir') {
    return (
      <header id="hero" className="relative overflow-hidden">
        <div className="relative flex min-h-[88vh] flex-col justify-between overflow-hidden px-6 pt-14 pb-10 text-white">
          <img
            src={content.heroImage}
            alt=""
            data-zoom-hero="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover grayscale contrast-115"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/70 via-black/15 to-[#0B0B0E]" />

          {/* Top Magazine Issue Masthead */}
          <div className="relative z-10 border-y border-white/25 py-2 flex items-center justify-between text-[9px] font-semibold uppercase tracking-[0.32em] text-[#DFC99B]">
            <span>The Wedding Issue</span>
            <span>{dotDate}</span>
            <span>Colombo</span>
          </div>

          {/* Oversized Overlapping Cover Typography */}
          <div className="relative z-10 text-left">
            {guest.hasExplicitGuest && (
              <p className="mb-2 text-xs uppercase tracking-[0.26em] text-[#DFC99B]">
                VIP Front Row · {guest.name}
              </p>
            )}
            <h1
              className="text-5xl leading-[0.95] font-normal tracking-tight uppercase"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {content.brideName}
              <span className="mx-2 text-3xl italic normal-case text-[#DFC99B]" style={{ fontFamily: 'var(--font-serif)' }}>
                {content.connector}
              </span>
              <br />
              {content.groomName}
            </h1>
            <p className="mt-4 max-w-[310px] text-xs leading-relaxed text-white/80" style={{ fontFamily: 'var(--font-serif)' }}>
              {content.invitationProse}
            </p>
          </div>
        </div>
      </header>
    );
  }

  /* ============================================================================
   * 10. COLOMBO 3D POP-UP DIORAMA (`colombo-diorama`) — Pointer-Tilt 4-Plane 3D
   * ============================================================================ */
  if (template.layout === 'colombo-diorama') {
    return (
      <header id="hero" className="relative overflow-hidden px-5 pt-14 pb-8 text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[0.34em]" style={{ color: 'var(--inv-accent)' }}>
          Interactive 3D Keepsake · Touch Or Tilt Card
        </p>

        {/* Pointer-Reactive 4-Plane 3D Pop-Up Stage */}
        <div
          onPointerMove={handleDioramaMove}
          onPointerLeave={() => setTilt({ rx: 8, ry: -8 })}
          className="mx-auto mt-5 max-w-[355px] [perspective:1100px]"
        >
          <motion.div
            animate={{ rotateX: tilt.rx, rotateY: tilt.ry }}
            transition={{ type: 'spring', stiffness: 180, damping: 20 }}
            style={{
              transformStyle: 'preserve-3d',
              backgroundColor: 'var(--inv-surface)',
              borderColor: template.palette.accent,
            }}
            className="relative rounded-3xl border-2 p-5 shadow-[0_24px_50px_rgba(0,0,0,0.16)]"
          >
            {/* Plane 1 (Base) */}
            <div className="aspect-[4/4.3] overflow-hidden rounded-2xl">
              <img src={content.heroImage} alt="" className="h-full w-full object-cover" />
            </div>

            {/* Plane 2 (Floating Arch Frame +28px Z) */}
            <div
              style={{ transform: 'translateZ(28px)', borderColor: template.palette.accent }}
              className="pointer-events-none absolute inset-7 rounded-2xl border-2"
            />

            {/* Plane 3 (Floating Couple Plaque +52px Z) */}
            <div
              style={{
                transform: 'translateZ(52px)',
                backgroundColor: 'var(--inv-surface)',
                borderColor: 'var(--inv-border)',
              }}
              className="relative -mt-12 mx-3 rounded-2xl border px-4 py-3.5 shadow-xl"
            >
              <h1 className="text-2xl tracking-wider uppercase" style={{ fontFamily: 'var(--font-display)', color: 'var(--inv-ink)' }}>
                {content.brideName} {content.connector} {content.groomName}
              </h1>
              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.26em]" style={{ color: 'var(--inv-accent)' }}>
                {dotDate} · {content.venueSummary}
              </p>
            </div>
          </motion.div>
        </div>

        {guestBadge}

        {/* Modern Bento Summary Strip */}
        <div className="mx-auto mt-5 grid max-w-[355px] grid-cols-2 gap-2.5 text-left">
          <button
            type="button"
            onClick={onOpenRsvp}
            className="rounded-2xl border p-4 transition hover:opacity-90 cursor-pointer"
            style={{ backgroundColor: template.palette.accent, borderColor: template.palette.accent, color: '#FFFFFF' }}
          >
            <span className="text-[9px] uppercase tracking-widest opacity-80">Attendance</span>
            <p className="mt-1 text-sm font-semibold">RSVP Online →</p>
          </button>
          <button
            type="button"
            onClick={onOpenMap}
            className="rounded-2xl border p-4 transition hover:opacity-90 cursor-pointer"
            style={{ backgroundColor: 'var(--inv-surface)', borderColor: 'var(--inv-border)', color: 'var(--inv-ink)' }}
          >
            <span className="text-[9px] uppercase tracking-widest" style={{ color: 'var(--inv-muted)' }}>Location</span>
            <p className="mt-1 truncate text-sm font-semibold">{content.venueSummary}</p>
          </button>
        </div>
      </header>
    );
  }

  /* ============================================================================
   * 11. LUCKY DAY SPIN-THE-DATE (`lucky-jackpot`) — 3-Reel Slot Machine
   * ============================================================================ */
  if (template.layout === 'lucky-jackpot') {
    const reels = [
      { label: 'DAY', final: String(dayNum).padStart(2, '0'), spinValues: ['07', '14', '21', '28', String(dayNum).padStart(2, '0')] },
      { label: 'MONTH', final: shortMonth, spinValues: ['JAN', 'MAY', 'OCT', 'DEC', shortMonth] },
      { label: 'YEAR', final: String(yearNum), spinValues: ['2026', '2028', '2029', '2027', String(yearNum)] },
    ];

    return (
      <header id="hero" className="relative overflow-hidden px-5 pt-14 pb-8 text-center">
        <span
          className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.24em]"
          style={{ backgroundColor: 'var(--inv-surface-alt)', color: 'var(--inv-accent)' }}
        >
          <Sparkles className="h-3 w-3" /> Lucky Day Save-The-Date
        </span>

        <h1 className="mt-3 text-4xl" style={{ fontFamily: 'var(--font-display)', color: 'var(--inv-ink)' }}>
          {content.brideName}{' '}
          <span className="text-3xl" style={{ fontFamily: 'var(--font-script)', color: 'var(--inv-accent)' }}>
            {content.connector}
          </span>{' '}
          {content.groomName}
        </h1>

        {guestBadge}

        {/* Interactive 3-Reel Slot Machine */}
        <div
          className="mx-auto mt-6 max-w-[350px] rounded-3xl border-2 p-5 shadow-lg"
          style={{ borderColor: template.palette.accent, backgroundColor: 'var(--inv-surface)' }}
        >
          <p className="text-[10px] font-bold uppercase tracking-[0.26em]" style={{ color: 'var(--inv-accent)' }}>
            {reelLocked ? '🎉 Jackpot! Save Our Date!' : 'Spin The Reels To Lock Our Date'}
          </p>

          <div className="mt-4 grid grid-cols-3 gap-2.5">
            {reels.map((reel, idx) => (
              <div
                key={reel.label}
                className="relative h-24 overflow-hidden rounded-2xl border-2 flex flex-col items-center justify-center shadow-inner"
                style={{
                  borderColor: `${template.palette.accent}66`,
                  backgroundColor: 'var(--inv-canvas)',
                }}
              >
                <motion.div
                  key={reelSpinning ? `spin-${idx}` : `done-${reelLocked}`}
                  initial={reelSpinning ? { y: -140 } : { y: 0 }}
                  animate={{ y: 0 }}
                  transition={{
                    duration: reelSpinning ? 0.9 + idx * 0.15 : 0.35,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="text-center"
                >
                  <span className="block text-2xl font-bold" style={{ fontFamily: 'var(--font-display)', color: 'var(--inv-ink)' }}>
                    {reelSpinning ? reel.spinValues[idx % reel.spinValues.length] : reel.final}
                  </span>
                  <span className="mt-1 block text-[9px] font-semibold tracking-widest" style={{ color: 'var(--inv-muted)' }}>
                    {reel.label}
                  </span>
                </motion.div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={triggerJackpotSpin}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full py-3 text-xs font-bold uppercase tracking-[0.22em] text-white shadow-md transition hover:opacity-95 cursor-pointer"
            style={{ backgroundColor: template.palette.accent }}
          >
            <Dices className="h-4 w-4" />
            {reelSpinning ? 'Spinning Reels...' : 'Spin Date Reels'}
          </button>
        </div>
      </header>
    );
  }

  /* ============================================================================
   * 12. VIP RECEPTION CONCIERGE (`vip-concierge`)
   * ============================================================================ */
  return (
    <header id="hero" className="relative overflow-hidden px-5 pt-14 pb-4 text-center">
      <p className="text-[10px] font-semibold uppercase tracking-[0.32em]" style={{ color: 'var(--inv-accent)' }}>
        {content.eyebrow}
      </p>
      <h1 className="mt-2 text-3xl" style={{ fontFamily: 'var(--font-display)', color: 'var(--inv-ink)' }}>
        {content.brideName} {content.connector} {content.groomName}
      </h1>
      <p className="mt-1 text-xs" style={{ color: 'var(--inv-muted)' }}>
        {content.venueSummary} · {content.displayDate}
      </p>
      {guestBadge}
    </header>
  );
}
