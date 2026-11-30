import { useState } from 'react';
import { motion } from 'motion/react';
import { ChevronDown, Flame, Plane, RotateCw, Users } from 'lucide-react';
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
  'ජනවාරි',
  'පෙබරවාරි',
  'මාර්තු',
  'අප්‍රේල්',
  'මැයි',
  'ජූනි',
  'ජූලි',
  'අගෝස්තු',
  'සැප්තැම්බර්',
  'ඔක්තෝබර්',
  'නොවැම්බර්',
  'දෙසැම්බර්',
];

const SINHALA_WEEKDAYS = [
  'ඉරිදා',
  'සඳුදා',
  'අඟහරුවාදා',
  'බදාදා',
  'බ්‍රහස්පතින්දා',
  'සිකුරාදා',
  'සෙනසුරාදා',
];

export function HeroCouple({
  template,
  content,
  guest,
  vernacular,
  onChangeVernacular,
  onOpenRsvp,
}: HeroCoupleProps) {
  const [postcardFlipped, setPostcardFlipped] = useState(false);
  const isDark = template.palette.mode === 'dark';
  const dotDate = formatDotDate(content.dateISO, content.displayDate);

  const dt = new Date(content.dateISO);
  const validDate = !Number.isNaN(dt.getTime());
  const yearNum = validDate ? dt.getFullYear() : 2027;
  const dayNum = validDate ? dt.getDate() : 19;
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

  /* ============================================================================
   * ARCHITECTURE 1: MANDALA LOTUS (1:1 Fidelity to Screenshot 3 / mandalaa-lotus)
   * ============================================================================ */
  if (template.layout === 'mandala-lotus') {
    const isSi = vernacular === 'sinhala';
    return (
      <header id="hero" className="relative overflow-hidden pb-8 text-center">
        {languageSwitchPill}

        {/* Top Descending Golden Half-Mandala Wheel */}
        <div className="relative -mt-10 flex justify-center overflow-hidden">
          <motion.img
            src="/assets/themes/mandala-wheel.png"
            alt=""
            aria-hidden="true"
            animate={{ rotate: 360 }}
            transition={{ duration: 120, repeat: Infinity, ease: 'linear' }}
            className="pointer-events-none -mt-44 h-[350px] w-[350px] object-contain opacity-90 select-none"
          />
        </div>

        {/* Calligraphic Greeting (`සාදර ඇරයුමයි !`) */}
        <div className="relative z-10 mt-2 px-5">
          <p
            className="text-3xl font-medium"
            style={{
              color: template.palette.accent,
              fontFamily: isSi ? "'Noto Serif Sinhala', Georgia, serif" : 'var(--font-script)',
            }}
          >
            {isSi ? 'සාදර ඇරයුමයි !' : 'Warmest Invitation!'}
          </p>

          {guest.hasExplicitGuest && (
            <p
              className="mt-2 text-base font-medium"
              style={{ color: 'var(--inv-ink)', fontFamily: 'var(--font-serif)' }}
            >
              {guest.name}
            </p>
          )}

          {/* TWO-COLUMN Side-by-Side Bride & Groom Family Lineage + Names (Exact Screenshot 3 Layout!) */}
          <div className="mx-auto mt-6 grid max-w-[365px] grid-cols-2 gap-4 text-center">
            {/* Left Column: Bride */}
            <div className="space-y-1.5">
              <p
                className="text-[11px] leading-relaxed"
                style={{
                  color: 'var(--inv-muted)',
                  fontFamily: isSi ? "'Noto Serif Sinhala', serif" : 'var(--font-serif)',
                }}
              >
                {isSi
                  ? 'මහනුවර පදිංචි රත්වත්තේ මහතාගේ සහ එම මහත්මියගේ ආදරණීය දියණිය'
                  : content.brideParents || 'Beloved Daughter of Our Family'}
              </p>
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

            {/* Right Column: Groom */}
            <div className="space-y-1.5">
              <p
                className="text-[11px] leading-relaxed"
                style={{
                  color: 'var(--inv-muted)',
                  fontFamily: isSi ? "'Noto Serif Sinhala', serif" : 'var(--font-serif)',
                }}
              >
                {isSi
                  ? 'කොළඹ පදිංචි විජේරත්න මහතාගේ සහ එම මහත්මියගේ ආදරණීය පුතු'
                  : content.groomParents || 'Beloved Son of Our Family'}
              </p>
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

          {/* Sculpted Illustrated Couple Rising From 3D Golden Lotus Pedestal */}
          <div data-parallax="mid" className="relative mx-auto mt-5 max-w-[310px]">
            <img
              src="/assets/themes/lotus-couple.png"
              alt={`${content.brideName} and ${content.groomName}`}
              className="mx-auto w-full object-contain drop-shadow-[0_12px_24px_rgba(140,102,32,0.16)]"
            />
          </div>

          {/* Ceremonial Union Line */}
          <p
            className="mx-auto mt-4 max-w-[330px] text-xs leading-relaxed"
            style={{
              color: 'var(--inv-ink)',
              fontFamily: isSi ? "'Noto Serif Sinhala', serif" : 'var(--font-serif)',
            }}
          >
            {isSi
              ? 'චාරිත්‍රානුකූලව අතිනත ගැනීමේ ප්‍රීතිය නිමිත්තෙන්'
              : content.invitationProse}
          </p>

          {/* Editorial Split-Rule Date Display (`2027` / `August | 19 | Thursday`) */}
          <div className="mx-auto mt-6 max-w-[345px]">
            <p
              className="text-xl tracking-[0.22em]"
              style={{ color: template.palette.accent, fontFamily: 'var(--font-display)' }}
            >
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

              <div
                className="text-5xl font-semibold leading-none"
                style={{ color: template.palette.accent, fontFamily: 'var(--font-display)' }}
              >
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

            <p
              className="mt-3 text-xs"
              style={{ color: 'var(--inv-muted)', fontFamily: 'var(--font-serif)' }}
            >
              {content.displayTime}
            </p>

            <p
              className="mx-auto mt-5 max-w-[320px] text-sm font-semibold"
              style={{
                color: 'var(--inv-ink)',
                fontFamily: isSi ? "'Noto Serif Sinhala', serif" : 'var(--font-serif)',
              }}
            >
              {content.venueSummary}
            </p>
            <p
              className="mx-auto mt-1 max-w-[310px] text-xs leading-relaxed"
              style={{
                color: 'var(--inv-muted)',
                fontFamily: isSi ? "'Noto Serif Sinhala', serif" : 'var(--font-serif)',
              }}
            >
              {isSi
                ? 'පරිශ්‍රයේ දී පැවැත්වෙන මංගල උත්සවයට ඔබව අපි ගෞරවයෙන් ආරාධනා කරන්නෙමු.'
                : content.venueAddress}
            </p>
          </div>
        </div>
      </header>
    );
  }

  /* ============================================================================
   * ARCHITECTURE 2: SKY TO SHANGRI-LA CINEMATIC FLIGHT JOURNEY (`sky-journey`)
   * ============================================================================ */
  if (template.layout === 'sky-journey') {
    return (
      <header id="hero" className="relative overflow-hidden text-center">
        {/* Stage 1: Cabin Window Over Moonlit Clouds */}
        <div className="relative flex min-h-[92vh] flex-col items-center justify-between overflow-hidden px-6 py-12 text-white">
          <img
            src="/assets/themes/sky-cabin-window.webp"
            alt="Cabin Window Over Clouds"
            data-parallax="bg"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#040B1A]/70 via-transparent to-[#040B1A]/85" />

          <div className="relative z-10 pt-2">
            <p className="text-[10px] font-medium uppercase tracking-[0.34em] text-[#B8CCE8]">
              Together With Their Families
            </p>
            <p
              className="mt-2 text-2xl italic text-white/95"
              style={{ fontFamily: 'var(--font-serif)' }}
            >
              you are invited
            </p>
            {guest.hasExplicitGuest && (
              <p className="mt-1.5 text-sm text-[#F5D99B]" style={{ fontFamily: 'var(--font-serif)' }}>
                Boarding Pass · {guest.name}
              </p>
            )}
          </div>

          <div className="relative z-10 flex flex-col items-center">
            <span className="text-[9px] uppercase tracking-[0.34em] text-white/75">Scroll</span>
            <ChevronDown className="mt-1 h-4 w-4 animate-bounce text-[#D8A95B]" />
          </div>
        </div>

        {/* Stage 2: Sunset Jet Descent & Boarding Pass Invitation */}
        <div className="relative flex min-h-[84vh] flex-col items-center justify-end overflow-hidden px-6 py-12 text-white">
          <img
            src="/assets/themes/sky-sunset-jet.webp"
            alt="Sunset Flight Descent"
            data-parallax="bg"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08142C] via-[#08142C]/45 to-transparent" />

          <div
            data-parallax="mid"
            className="relative z-10 w-full max-w-[350px] rounded-3xl border border-white/15 bg-[#091630]/82 p-6 backdrop-blur-md shadow-2xl"
          >
            <div className="flex items-center justify-between text-[10px] font-semibold tracking-[0.26em] text-[#D8A95B]">
              <span>CMB · COLOMBO</span>
              <Plane className="h-3.5 w-3.5" />
              <span>FOREVER</span>
            </div>

            <h1
              className="mt-4 text-3xl font-normal tracking-wide text-white"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {content.brideName}{' '}
              <span className="text-2xl text-[#D8A95B]" style={{ fontFamily: 'var(--font-script)' }}>
                {content.connector}
              </span>{' '}
              {content.groomName}
            </h1>

            {(content.brideParents || content.groomParents) && (
              <p className="mt-3 text-xs leading-relaxed text-white/75" style={{ fontFamily: 'var(--font-serif)' }}>
                {content.brideParents}
                {content.groomParents ? ` · ${content.groomParents}` : ''}
              </p>
            )}

            <p className="mt-3 text-sm leading-relaxed text-white/90" style={{ fontFamily: 'var(--font-serif)' }}>
              {content.invitationProse}
            </p>

            <div className="mt-4 border-t border-white/15 pt-3 text-xs tracking-[0.2em] text-[#F5D99B] uppercase">
              {content.displayDate} · {content.displayTime}
            </div>
          </div>
        </div>
      </header>
    );
  }

  /* ============================================================================
   * ARCHITECTURE 3: ROSE GETAWAY WATERFRONT & 3D FLIP POSTCARD (`rose-postcard`)
   * ============================================================================ */
  if (template.layout === 'rose-postcard') {
    return (
      <header id="hero" className="relative overflow-hidden text-center">
        {/* Stage 1: Full-Bleed Sunset Waterfront Convertible Scene */}
        <div className="relative flex min-h-[88vh] flex-col items-center justify-between overflow-hidden px-6 pt-14 pb-14">
          <img
            src="/assets/themes/rose-waterfront-convertible.webp"
            alt="Waterfront Sunset Getaway"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-gradient-to-b from-[#FCEAE3]/85 via-[#FCEAE3]/35 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#FCF1ED] to-transparent" />

          {/* Top Frosted Pill `[ DETAILS | RSVP ]` */}
          <div className="relative z-20 inline-flex items-center rounded-full border border-[#8E4B56]/15 bg-white/78 px-5 py-2 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#5C2B34] shadow-xs backdrop-blur-md">
            <a href="#schedule" className="px-3 hover:opacity-75">
              Details
            </a>
            <span className="h-3.5 w-px bg-[#8E4B56]/25" />
            <button
              type="button"
              onClick={onOpenRsvp}
              className="px-3 hover:opacity-75 cursor-pointer uppercase tracking-[0.26em]"
            >
              RSVP
            </button>
          </div>

          <div className="relative z-10 mb-auto pt-8">
            <p
              className="text-5xl leading-none text-[#5B2933]"
              style={{ fontFamily: 'var(--font-script)' }}
            >
              With love &amp; joy
            </p>
            <p className="mt-2.5 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#6F3B45]">
              We Invite You To Celebrate
            </p>
            {guest.hasExplicitGuest && (
              <p className="mt-2 text-base text-[#5B2933]" style={{ fontFamily: 'var(--font-serif)' }}>
                For {guest.name}
              </p>
            )}
          </div>
        </div>

        {/* Stage 2: Interactive 3D Flip Postcard ("Save the date — Tap to turn it over") */}
        <div className="relative px-5 py-8">
          <img
            src="/assets/themes/floral-corner.png"
            alt=""
            aria-hidden="true"
            className="mx-auto mb-2 h-16 w-40 object-contain opacity-90 mix-blend-multiply"
          />
          <h2
            className="text-4xl text-[#5B2933]"
            style={{ fontFamily: 'var(--font-script)' }}
          >
            Save the date
          </h2>
          <p
            className="mt-1 text-sm italic text-[#7F5059]"
            style={{ fontFamily: 'var(--font-serif)' }}
          >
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
              {/* Front of Postcard */}
              <div
                style={{ backfaceVisibility: 'hidden' }}
                className="absolute inset-0 overflow-hidden rounded-xl border-[6px] border-[#FFFDF9] bg-[#FFFDF9]"
              >
                <img
                  src="/assets/themes/rose-waterfront-convertible.webp"
                  alt=""
                  className="h-full w-full object-cover object-bottom"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-[#FCEAE3]/85 via-transparent to-black/35" />
                <div className="absolute inset-x-0 top-3 text-center">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.3em] text-[#6D3A44]">
                    Greetings From
                  </p>
                  <p
                    className="mt-0.5 text-3xl text-[#582630]"
                    style={{ fontFamily: 'var(--font-script)' }}
                  >
                    {content.brideName} &amp; {content.groomName}
                  </p>
                </div>
                <span className="absolute right-3 bottom-2 inline-flex items-center gap-1 text-[11px] italic text-white drop-shadow">
                  turn me over <RotateCw className="h-3 w-3" />
                </span>
              </div>

              {/* Reverse of Postcard */}
              <div
                style={{
                  backfaceVisibility: 'hidden',
                  transform: 'rotateY(180deg)',
                }}
                className="absolute inset-0 flex rounded-xl border-[6px] border-[#FFFDF9] bg-[#FFF9F5] p-4 text-left text-[#582630]"
              >
                <div className="flex-1 pr-3 border-r border-[#D9B8B2]/60 flex flex-col justify-between">
                  <p
                    className="text-xs italic leading-relaxed"
                    style={{ fontFamily: 'var(--font-serif)' }}
                  >
                    {content.invitationProse}
                  </p>
                  <p className="text-lg" style={{ fontFamily: 'var(--font-script)' }}>
                    {content.brideName} &amp; {content.groomName}
                  </p>
                </div>
                <div className="w-28 pl-3 flex flex-col justify-between items-end">
                  <div className="h-11 w-9 rounded-xs border border-dashed border-[#B26370] bg-[#FCEEEB] flex items-center justify-center text-[8px] font-semibold uppercase tracking-wider text-[#B26370] text-center">
                    Ceylon
                    <br />
                    Post
                  </div>
                  <div className="w-full space-y-1.5 text-[10px] text-[#7F5059]">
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

          <p className="mt-5 text-xs font-medium uppercase tracking-[0.24em] text-[#5B2933]">
            {content.displayDate}
          </p>
          <p className="mt-1 text-[11px] uppercase tracking-[0.22em] text-[#855860]">
            {content.displayTime}
          </p>
        </div>

        {/* Stage 3: Taped Polaroid Portrait ("The happy couple") */}
        <div className="relative px-5 pt-4 pb-6">
          <h3
            className="text-4xl text-[#5B2933]"
            style={{ fontFamily: 'var(--font-script)' }}
          >
            The happy couple
          </h3>
          <p className="mt-1 text-[10px] uppercase tracking-[0.28em] text-[#855860]">
            Two Hearts, One Journey
          </p>

          <div className="relative mx-auto mt-6 max-w-[300px] -rotate-1 bg-white p-3 pb-6 shadow-[0_18px_36px_rgba(90,42,50,0.14)]">
            {/* Washi Masking Tape Strip */}
            <div
              aria-hidden="true"
              className="absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 bg-[#EFE2C6]/85 shadow-2xs"
            />
            <div className="aspect-[3.5/4.2] overflow-hidden bg-neutral-100">
              <img
                src={content.heroImage}
                alt={`${content.brideName} and ${content.groomName}`}
                className="h-full w-full object-cover"
              />
            </div>
            <p
              className="mt-3 text-2xl text-[#582630]"
              style={{ fontFamily: 'var(--font-script)' }}
            >
              {content.brideName} + {content.groomName}
            </p>
          </div>

          {(content.brideParents || content.groomParents) && (
            <div
              className="mx-auto mt-7 max-w-[310px] space-y-4 text-sm text-[#582630]"
              style={{ fontFamily: 'var(--font-serif)' }}
            >
              {content.brideParents && (
                <div>
                  <p className="text-2xl" style={{ fontFamily: 'var(--font-script)' }}>
                    {content.brideName}
                  </p>
                  <p className="text-xs text-[#855860]">{content.brideParents}</p>
                </div>
              )}
              {content.groomParents && (
                <div>
                  <p className="text-2xl" style={{ fontFamily: 'var(--font-script)' }}>
                    {content.groomName}
                  </p>
                  <p className="text-xs text-[#855860]">{content.groomParents}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </header>
    );
  }

  /* ============================================================================
   * ARCHITECTURE 4: KOVIL MANDAPAM CARVED PILLARS & BRASS VILAKKU (`kovil-mandapam`)
   * ============================================================================ */
  if (template.layout === 'kovil-mandapam') {
    const isTa = vernacular === 'tamil';
    return (
      <header id="hero" className="relative min-h-[90vh] overflow-hidden px-12 pt-10 pb-12 text-center">
        {languageSwitchPill}

        {/* Subtle Kolam Mandala Backdrop */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 bg-cover bg-center ${
            isDark ? 'opacity-16 mix-blend-screen' : 'opacity-18 mix-blend-multiply'
          }`}
          style={{ backgroundImage: 'url(/assets/themes/mandala-backdrop.webp)' }}
        />

        {/* Carved Teakwood Temple Mandapam Pillars + Jasmine & Marigold Garlands Framing Left & Right */}
        <img
          src="/assets/themes/mandapam-pillars.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 h-full w-full object-fill select-none"
        />

        <div className="relative z-20 mx-auto max-w-[260px] pt-8">
          {content.blessingTop && (
            <p
              className="text-xs font-semibold tracking-wide"
              style={{ color: 'var(--inv-accent)', fontFamily: "'Noto Serif Tamil', Georgia, serif" }}
            >
              {content.blessingTop}
            </p>
          )}

          <p
            className="mt-3 text-[10px] font-semibold uppercase tracking-[0.28em]"
            style={{ color: 'var(--inv-muted)' }}
          >
            {isTa ? 'திருமண அழைப்பிதழ்' : 'Vivaha Mahotsavam'}
          </p>

          <h1
            className="mt-4 text-3xl font-normal tracking-wide"
            style={{ color: 'var(--inv-ink)', fontFamily: 'var(--font-display)' }}
          >
            {content.brideName}
          </h1>

          <div className="my-2 flex items-center justify-center gap-3">
            <span className="h-px w-10" style={{ backgroundColor: template.palette.accent }} />
            <span
              className="text-lg italic"
              style={{ color: 'var(--inv-accent)', fontFamily: 'var(--font-serif)' }}
            >
              with
            </span>
            <span className="h-px w-10" style={{ backgroundColor: template.palette.accent }} />
          </div>

          <h2
            className="text-3xl font-normal tracking-wide"
            style={{ color: 'var(--inv-ink)', fontFamily: 'var(--font-display)' }}
          >
            {content.groomName}
          </h2>

          {guest.hasExplicitGuest && (
            <p
              className="mt-3 text-sm font-medium"
              style={{ color: 'var(--inv-accent)', fontFamily: 'var(--font-serif)' }}
            >
              Welcoming {guest.name}
            </p>
          )}

          <p
            className="mt-5 text-sm font-medium"
            style={{ color: 'var(--inv-ink)', fontFamily: 'var(--font-display)' }}
          >
            {content.displayDate}
          </p>

          {/* Glowing Gold Muhurtham Pill */}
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

          <p
            className="mt-5 text-xs italic leading-relaxed"
            style={{ color: 'var(--inv-muted)', fontFamily: 'var(--font-serif)' }}
          >
            {isTa
              ? 'இரு வீட்டுப் பெரியோர்களின் நல்லாசியுடன் நடைபெறும் மங்கலத் திருமண விழாவிற்கு அன்புடன் அழைக்கின்றோம்.'
              : content.invitationProse}
          </p>

          <p
            className="mt-4 text-xs font-semibold uppercase tracking-[0.18em]"
            style={{ color: 'var(--inv-ink)' }}
          >
            {content.venueSummary}
          </p>

          {/* Gleaming 3D Brass Peacock Kuthu Vilakku Oil Lamp */}
          <img
            src="/assets/themes/vilakku-lamp.png"
            alt="Sacred Kuthu Vilakku"
            data-parallax="mid"
            className="mx-auto mt-6 h-36 w-28 object-contain drop-shadow-lg"
          />
        </div>
      </header>
    );
  }

  /* ============================================================================
   * ARCHITECTURE 5, 6 & 7: NIKAH ARABESQUE, TACTICAL DOSSIER & STORYBOOK SEAL
   * ============================================================================ */
  const shapeClass =
    template.ornaments.heroShape === 'arch'
      ? 'rounded-t-[160px] rounded-b-2xl aspect-[3/4]'
      : template.ornaments.heroShape === 'oval'
        ? 'rounded-[999px] aspect-[3.2/4.2]'
        : template.ornaments.heroShape === 'pill'
          ? 'rounded-[110px] aspect-[3/4]'
          : template.ornaments.heroShape === 'minimal'
            ? 'rounded-xl aspect-[4/4.6]'
            : 'rounded-2xl aspect-[3.3/4.2]';

  const foilTextStyle = {
    backgroundImage: `linear-gradient(135deg, ${template.palette.accent} 0%, ${template.palette.foilLight} 48%, ${template.palette.accent} 100%)`,
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  } as const;

  return (
    <header id="hero" className="relative overflow-hidden px-5 pt-8 pb-10 text-center">
      {languageSwitchPill}

      {/* Background Parallax Layer */}
      {template.ornaments.heroBackdrop && (
        <div
          data-parallax="bg"
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 -top-8 h-[460px] bg-cover bg-top bg-no-repeat ${
            isDark ? 'opacity-20 mix-blend-screen' : 'opacity-22 mix-blend-multiply'
          }`}
          style={{ backgroundImage: `url(${template.ornaments.heroBackdrop})` }}
        />
      )}

      {/* Pointed Mughal Arch Overlay on Nikah Arabesque Suites */}
      {template.layout === 'nikah-arabesque' && (
        <img
          src="/assets/themes/arch-frame.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-3 top-3 h-[540px] w-[calc(100%-1.5rem)] object-fill opacity-75"
        />
      )}

      {/* Corner Florals on Light / Botanical Suites */}
      {template.ornaments.floralCorner && template.layout !== 'nikah-arabesque' && template.layout !== 'tactical-dossier' && (
        <>
          <img
            src={template.ornaments.floralCorner}
            alt=""
            aria-hidden="true"
            data-parallax="fg"
            className={`pointer-events-none absolute -top-3 -left-3 z-10 w-32 select-none object-contain ${
              isDark ? 'opacity-70' : 'opacity-90 mix-blend-multiply'
            }`}
            style={{ filter: template.ornaments.cornerFilter }}
          />
          <img
            src={template.ornaments.floralCorner}
            alt=""
            aria-hidden="true"
            data-parallax="fg"
            className={`pointer-events-none absolute -top-3 -right-3 z-10 w-32 -scale-x-100 select-none object-contain ${
              isDark ? 'opacity-70' : 'opacity-90 mix-blend-multiply'
            }`}
            style={{ filter: template.ornaments.cornerFilter }}
          />
        </>
      )}

      {/* Header Banner (Kandyan Border or Tactical Aviation Crest) */}
      {template.ornaments.headerBanner && (
        <div className="relative z-10 mx-auto mb-4 flex justify-center">
          <img
            src={template.ornaments.headerBanner}
            alt=""
            aria-hidden="true"
            className={
              template.layout === 'tactical-dossier'
                ? 'h-16 w-auto object-contain drop-shadow-md'
                : 'h-11 w-full max-w-[330px] object-contain opacity-95'
            }
          />
        </div>
      )}

      {/* Sacred Cultural Blessing */}
      {content.blessingTop && (
        <div className="relative z-10 mx-auto mb-3 max-w-[330px] space-y-1 pt-2">
          <p
            className="text-base font-medium tracking-wide"
            style={{
              color: template.palette.accent,
              fontFamily:
                template.archetype === 'nikah'
                  ? "'Amiri', Georgia, serif"
                  : "'Noto Serif Sinhala', Georgia, serif",
            }}
          >
            {content.blessingTop}
          </p>
          {content.blessingTranslation && (
            <p
              className="text-[11px] italic leading-relaxed"
              style={{ color: 'var(--inv-muted)', fontFamily: 'var(--font-serif)' }}
            >
              {content.blessingTranslation}
            </p>
          )}
        </div>
      )}

      {/* Personalized Guest Plaque (Only when ?guest= is provided so default stationery stays clean!) */}
      {guest.hasExplicitGuest && (
        <motion.div
          initial={{ scale: 0.92, y: 12, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 28 }}
          className="relative z-10 mx-auto mb-5 max-w-[300px] rounded-2xl border px-4 py-2.5 shadow-2xs"
          style={{
            borderColor: 'var(--inv-border)',
            backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.76)',
          }}
        >
          <p className="text-[9px] font-semibold uppercase tracking-[0.26em]" style={{ color: 'var(--inv-muted)' }}>
            Exclusively Invited
          </p>
          <p className="mt-0.5 text-xl" style={{ color: 'var(--inv-accent)', fontFamily: 'var(--font-script)' }}>
            {guest.name}
          </p>
          <p className="mt-0.5 inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.18em]" style={{ color: 'var(--inv-muted)' }}>
            <Users className="h-3 w-3" style={{ color: 'var(--inv-accent)' }} />
            {guest.seats} {guest.seats === 1 ? 'Reserved Seat' : 'Reserved Seats'}
          </p>
        </motion.div>
      )}

      {/* Eyebrow */}
      <p
        className="relative z-10 text-[10px] font-semibold uppercase tracking-[0.3em]"
        style={{ color: 'var(--inv-muted)', fontFamily: 'var(--font-sans)' }}
      >
        {content.eyebrow}
      </p>

      {/* Couple Names */}
      <div className="relative z-10 mt-3 space-y-0.5">
        <h1
          className="text-[34px] leading-[1.12] font-normal tracking-[0.04em] sm:text-[38px]"
          style={{
            ...foilTextStyle,
            fontFamily: 'var(--font-display)',
          }}
        >
          {content.brideName}
        </h1>
        <p
          className="py-0.5 text-2xl leading-none"
          style={{ color: 'var(--inv-accent)', fontFamily: 'var(--font-script)' }}
        >
          {content.connector}
        </p>
        <h2
          className="text-[34px] leading-[1.12] font-normal tracking-[0.04em] sm:text-[38px]"
          style={{
            ...foilTextStyle,
            fontFamily: 'var(--font-display)',
          }}
        >
          {content.groomName}
        </h2>
      </div>

      <div className="relative z-10 my-4 flex justify-center">
        <img
          src={template.ornaments.dividerCrest}
          alt=""
          aria-hidden="true"
          className="h-6 w-44 object-contain opacity-90"
        />
      </div>

      {(content.brideParents || content.groomParents) && (
        <div
          className="relative z-10 mx-auto mb-3 grid max-w-[340px] grid-cols-1 gap-1.5 text-xs leading-relaxed"
          style={{ color: 'var(--inv-muted)', fontFamily: 'var(--font-serif)' }}
        >
          {content.brideParents && <p>{content.brideParents}</p>}
          {content.groomParents && <p>{content.groomParents}</p>}
        </div>
      )}

      <p
        className="relative z-10 mx-auto max-w-[330px] text-[15px] leading-relaxed"
        style={{ color: 'var(--inv-ink)', fontFamily: 'var(--font-serif)' }}
      >
        {content.invitationProse}
      </p>

      {/* Tactical Operational Coordinates Grid for Wings of Honour */}
      {template.layout === 'tactical-dossier' && (
        <div
          className="relative z-10 mx-auto mt-5 grid max-w-[335px] grid-cols-3 divide-x rounded-xl border py-2.5 text-[10px]"
          style={{
            borderColor: 'var(--inv-border)',
            backgroundColor: 'var(--inv-surface)',
            fontFamily: 'var(--font-mono)',
          }}
        >
          <div className="px-2">
            <span className="block text-[8px] uppercase opacity-65">DATE</span>
            <strong style={{ color: 'var(--inv-accent)' }}>{dotDate}</strong>
          </div>
          <div className="px-2">
            <span className="block text-[8px] uppercase opacity-65">PROTOCOL</span>
            <strong style={{ color: 'var(--inv-accent)' }}>SABRE ARCH</strong>
          </div>
          <div className="px-2">
            <span className="block text-[8px] uppercase opacity-65">STATION</span>
            <strong style={{ color: 'var(--inv-accent)' }}>SLAF MESS</strong>
          </div>
        </div>
      )}

      {/* Couple Portrait Frame */}
      <div data-parallax="mid" className="relative z-10 mx-auto mt-6 w-full max-w-[300px]">
        <div
          className={`relative overflow-hidden border-2 p-1.5 shadow-xl ${shapeClass}`}
          style={{
            borderColor: template.palette.accent,
            backgroundColor: 'var(--inv-surface)',
          }}
        >
          <img
            src={content.heroImage}
            alt={`${content.brideName} and ${content.groomName}`}
            className={`h-full w-full object-cover ${shapeClass}`}
          />
        </div>
      </div>

      {/* Clean Date & Venue Line Below Portrait */}
      <div className="relative z-10 mx-auto mt-6 max-w-[330px] space-y-1">
        <p
          className="text-xs font-semibold uppercase tracking-[0.28em]"
          style={{ color: 'var(--inv-accent)', fontFamily: 'var(--font-display)' }}
        >
          {dotDate}
        </p>
        <p
          className="text-base"
          style={{ color: 'var(--inv-ink)', fontFamily: 'var(--font-serif)' }}
        >
          {content.displayDate} · {content.displayTime}
        </p>
        <p className="text-xs" style={{ color: 'var(--inv-muted)' }}>
          {content.venueSummary}
        </p>
      </div>
    </header>
  );
}
