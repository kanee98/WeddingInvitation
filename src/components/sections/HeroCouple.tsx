import { useState } from 'react';
import { motion } from 'motion/react';
import { Calendar, Compass, Languages, MapPin, Sparkles, Users } from 'lucide-react';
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
  onOpenRsvp: () => void;
  onOpenMap: () => void;
}

const BILINGUAL_SCRIPT: Record<
  'sinhala' | 'tamil',
  {
    label: string;
    eyebrow: string;
    prose: string;
  }
> = {
  sinhala: {
    label: 'සිංහල / EN',
    eyebrow: 'සුභ මංගල ආරාධනාව · ආයුබෝවන්',
    prose:
      'දෙමාපිය ආශිර්වාදය පෙරදැරිව අප දෙදෙනාගේ අතිනත ගන්නා සුභ මංගල උත්සවයට ඔබ සැමට ඉතා ගෞරවයෙන් හා සෙනෙහසින් ආරාධනා කර සිටිමු.',
  },
  tamil: {
    label: 'தமிழ் / EN',
    eyebrow: 'திருமண அழைப்பிதழ் · நல்வரவு',
    prose:
      'இரு வீட்டுப் பெரியோர்களின் நல்லாசியுடன் நடைபெறும் எமது மங்கலத் திருமண விழாவிற்கு தாங்கள் சுற்றம் சூழ வருகை தந்து மணமக்களை வாழ்த்தியருள அன்புடன் அழைக்கின்றோம்.',
  },
};

export function HeroCouple({
  template,
  content,
  guest,
  onOpenRsvp,
  onOpenMap,
}: HeroCoupleProps) {
  const [showVernacular, setShowVernacular] = useState(Boolean(template.features.bilingual));
  const isDark = template.palette.mode === 'dark';
  const dotDate = formatDotDate(content.dateISO, content.displayDate);
  const bilingualLang = template.features.bilingual;
  const activeLocale = bilingualLang && showVernacular ? BILINGUAL_SCRIPT[bilingualLang] : null;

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
    <header className="relative overflow-hidden px-5 pt-7 pb-10 text-center">
      {/* Background Parallax Layer: Cultural Mandala / Peony / Gopuram / Lace */}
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

      {/* Subtle Emboss Overlay */}
      {template.ornaments.embossOverlay && (
        <img
          src={template.ornaments.embossOverlay}
          alt=""
          aria-hidden="true"
          data-parallax="bg"
          className={`pointer-events-none absolute top-14 left-1/2 w-72 -translate-x-1/2 select-none object-contain ${
            isDark ? 'opacity-14 mix-blend-screen' : 'opacity-16 mix-blend-multiply'
          }`}
        />
      )}

      {/* Foreground Parallax Layer: Corner Florals */}
      {template.ornaments.floralCorner && (
        <>
          <img
            src={template.ornaments.floralCorner}
            alt=""
            aria-hidden="true"
            data-parallax="fg"
            className={`pointer-events-none absolute -top-3 -left-3 z-10 w-32 select-none object-contain ${
              isDark ? 'opacity-75' : 'opacity-90 mix-blend-multiply'
            }`}
            style={{ filter: template.ornaments.cornerFilter }}
          />
          <img
            src={template.ornaments.floralCorner}
            alt=""
            aria-hidden="true"
            data-parallax="fg"
            className={`pointer-events-none absolute -top-3 -right-3 z-10 w-32 -scale-x-100 select-none object-contain ${
              isDark ? 'opacity-75' : 'opacity-90 mix-blend-multiply'
            }`}
            style={{ filter: template.ornaments.cornerFilter }}
          />
        </>
      )}

      {/* Top Cultural Header Banner (Kandyan Border / Kovil Mango Toran / Aviation Crest) */}
      {template.ornaments.headerBanner && (
        <div className="relative z-10 mx-auto mb-4 flex justify-center">
          <img
            src={template.ornaments.headerBanner}
            alt=""
            aria-hidden="true"
            className={
              template.archetype === 'military'
                ? 'h-14 w-auto object-contain drop-shadow-md'
                : 'h-11 w-full max-w-[330px] object-contain opacity-95'
            }
          />
        </div>
      )}

      {/* Bilingual Script Switcher */}
      {bilingualLang && (
        <div className="relative z-20 mb-3 flex justify-center">
          <button
            type="button"
            onClick={() => setShowVernacular((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] transition hover:opacity-90"
            style={{
              borderColor: 'var(--inv-border)',
              backgroundColor: 'var(--inv-surface)',
              color: 'var(--inv-accent)',
            }}
          >
            <Languages className="h-3 w-3" />
            {BILINGUAL_SCRIPT[bilingualLang].label}
          </button>
        </div>
      )}

      {/* Sacred Cultural Blessing */}
      {content.blessingTop && (
        <div className="relative z-10 mx-auto mb-3 max-w-[330px] space-y-1">
          <p
            className="text-sm font-medium tracking-wide"
            style={{
              color: template.palette.accent,
              fontFamily:
                template.archetype === 'nikah'
                  ? "'Amiri', Georgia, serif"
                  : template.archetype === 'kovil'
                    ? "'Noto Serif Tamil', Georgia, serif"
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

      {/* Dynamic Spring-Animated Guest Personalization Plaque */}
      {template.features.guestNames && (
        <motion.div
          initial={{ scale: 0.92, y: 12, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 28, delay: 0.08 }}
          className="relative z-10 mx-auto mb-5 max-w-[310px] rounded-2xl border px-4 py-2.5 shadow-xs"
          style={{
            borderColor: 'var(--inv-border)',
            backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.72)',
          }}
        >
          <p
            className="text-[9px] font-semibold uppercase tracking-[0.26em]"
            style={{ color: 'var(--inv-muted)', fontFamily: 'var(--font-sans)' }}
          >
            Warmly Welcoming
          </p>
          <p
            className="mt-0.5 text-xl leading-snug"
            style={{ color: 'var(--inv-accent)', fontFamily: 'var(--font-script)' }}
          >
            {guest.name}
          </p>
          {guest.hasExplicitGuest && (
            <p
              className="mt-0.5 inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.18em]"
              style={{ color: 'var(--inv-muted)' }}
            >
              <Users className="h-3 w-3" style={{ color: 'var(--inv-accent)' }} />
              {guest.seats} {guest.seats === 1 ? 'Reserved Seat' : 'Reserved Seats'}
            </p>
          )}
        </motion.div>
      )}

      {/* Eyebrow */}
      <p
        className="relative z-10 text-[10px] font-semibold uppercase tracking-[0.3em]"
        style={{ color: 'var(--inv-muted)', fontFamily: 'var(--font-sans)' }}
      >
        {activeLocale ? activeLocale.eyebrow : content.eyebrow}
      </p>

      {/* Couple Names with Metallic Foil Sheen */}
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

      {/* Divider Crest */}
      <div className="relative z-10 my-4 flex justify-center">
        <img
          src={template.ornaments.dividerCrest}
          alt=""
          aria-hidden="true"
          className="h-6 w-44 object-contain opacity-90"
        />
      </div>

      {/* Parents Lineage & Invitation Prose */}
      {(content.brideParents || content.groomParents) && (
        <div
          className="relative z-10 mx-auto mb-3 grid max-w-[340px] grid-cols-1 gap-2 text-xs leading-relaxed"
          style={{ color: 'var(--inv-muted)', fontFamily: 'var(--font-serif)' }}
        >
          {content.brideParents && <p>{content.brideParents}</p>}
          {content.groomParents && <p>{content.groomParents}</p>}
        </div>
      )}

      <p
        className="relative z-10 mx-auto max-w-[335px] text-[15px] leading-relaxed"
        style={{ color: 'var(--inv-ink)', fontFamily: 'var(--font-serif)' }}
      >
        {activeLocale ? activeLocale.prose : content.invitationProse}
      </p>

      {/* Midground Parallax Layer: Couple Portrait Frame */}
      <div data-parallax="mid" className="relative z-10 mx-auto mt-6 w-full max-w-[305px]">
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
          {template.ornaments.archFrame && template.ornaments.heroShape === 'arch' && (
            <img
              src={template.ornaments.archFrame}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-fill opacity-85"
            />
          )}
        </div>

        {/* Kovil Sacred Vilakku Lamps Flanking Frame */}
        {template.archetype === 'kovil' && (
          <>
            <img
              src="/assets/themes/vilakku-lamp.png"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-3 -left-4 h-16 w-12 object-contain drop-shadow-md"
            />
            <img
              src="/assets/themes/vilakku-lamp.png"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute -right-4 -bottom-3 h-16 w-12 -scale-x-100 object-contain drop-shadow-md"
            />
          </>
        )}
      </div>

      {/* Palm Drive Coastal Journey Strip (Special Feature for `palm-drive`) */}
      {template.id === 'palm-drive' && (
        <div
          className="relative z-10 mx-auto mt-6 max-w-[345px] rounded-2xl border px-4 py-3 text-left"
          style={{
            borderColor: 'var(--inv-border)',
            backgroundColor: 'var(--inv-surface)',
          }}
        >
          <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.22em]" style={{ color: 'var(--inv-accent)' }}>
            <span className="inline-flex items-center gap-1.5">
              <Compass className="h-3.5 w-3.5" /> Coastal Route · Southern Expressway
            </span>
            <span>64 KM</span>
          </div>
          <div className="mt-2.5 flex items-center justify-between text-[11px]" style={{ color: 'var(--inv-ink)' }}>
            <span>Colombo</span>
            <span className="mx-2 h-px flex-1 border-t border-dashed" style={{ borderColor: 'var(--inv-accent)' }} />
            <span>Bentota</span>
            <span className="mx-2 h-px flex-1 border-t border-dashed" style={{ borderColor: 'var(--inv-accent)' }} />
            <span className="font-semibold" style={{ color: 'var(--inv-accent)' }}>Galle Coast</span>
          </div>
        </div>
      )}

      {/* Stationery Date & Venue Summary Plaque */}
      <div
        className="relative z-10 mx-auto mt-6 max-w-[345px] rounded-2xl border px-5 py-4 shadow-sm"
        style={{
          borderColor: 'var(--inv-border)',
          backgroundColor: 'var(--inv-surface)',
        }}
      >
        <p
          className="text-xs font-semibold uppercase tracking-[0.3em]"
          style={{ color: 'var(--inv-accent)', fontFamily: 'var(--font-display)' }}
        >
          {dotDate}
        </p>
        <p
          className="mt-1 text-base font-medium"
          style={{ color: 'var(--inv-ink)', fontFamily: 'var(--font-serif)' }}
        >
          {content.displayDate} · {content.displayTime}
        </p>
        <p
          className="mt-1 text-xs"
          style={{ color: 'var(--inv-muted)', fontFamily: 'var(--font-sans)' }}
        >
          {content.venueSummary}
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onOpenRsvp}
            className="inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] shadow-xs transition hover:opacity-95"
            style={{
              backgroundColor: template.palette.accent,
              color: isDark ? '#121318' : '#FFFDF9',
            }}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Kindly RSVP
          </button>
          <button
            type="button"
            onClick={onOpenMap}
            className="inline-flex items-center justify-center gap-1.5 rounded-full border px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] transition hover:opacity-85"
            style={{
              borderColor: 'var(--inv-border)',
              backgroundColor: 'var(--inv-surface-alt)',
              color: 'var(--inv-ink)',
            }}
          >
            {template.archetype === 'save-the-date' ? (
              <>
                <Calendar className="h-3.5 w-3.5" style={{ color: 'var(--inv-accent)' }} />
                Save Date
              </>
            ) : (
              <>
                <MapPin className="h-3.5 w-3.5" style={{ color: 'var(--inv-accent)' }} />
                Venue Map
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
