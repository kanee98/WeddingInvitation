import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Camera, Map, RotateCcw, Search, Sparkles, UtensilsCrossed } from 'lucide-react';
import { useCountdown } from '../../hooks/useCountdown';
import type { EventConfig } from '../../types/event';
import { RsvpSection } from '../RsvpSection';
import { SaveOurDatePill, VenueMapBlock } from './InvitationSharedBlocks';

interface Props {
  config: EventConfig;
  guestName: string;
  slug: string;
  variant:
    | 'lucky-slot'
    | 'seat-companion'
    | 'confetti-birthday'
    | 'noir-photobooth'
    | 'colombo-popup';
}

export function InteractiveNoveltyExperience({ config, guestName, slug, variant }: Props) {
  const recipient = guestName?.trim() || config.envelope.recipientDefault || 'Honored Guest';

  if (variant === 'lucky-slot') {
    return <LuckyDaySlotExperience config={config} guestName={guestName} slug={slug} recipient={recipient} />;
  }
  if (variant === 'seat-companion') {
    return <FindYourSeatExperience config={config} guestName={guestName} slug={slug} />;
  }
  if (variant === 'confetti-birthday') {
    return <ConfettiBirthdayExperience config={config} guestName={guestName} slug={slug} recipient={recipient} />;
  }
  if (variant === 'noir-photobooth') {
    return <NoirPhotoboothExperience config={config} guestName={guestName} slug={slug} recipient={recipient} />;
  }
  return <ColomboPopupExperience config={config} guestName={guestName} slug={slug} recipient={recipient} />;
}

/* ==================== 1. LUCKY DAY SLOT MACHINE (#23 lucky-day) ==================== */
function LuckyDaySlotExperience({
  config,
  guestName,
  slug,
  recipient,
}: {
  config: EventConfig;
  guestName: string;
  slug: string;
  recipient: string;
}) {
  const [spinCount, setSpinCount] = useState(0);
  const [showFullDetails, setShowFullDetails] = useState(false);

  const dt = new Date(config.hero.dateISO);
  const dayVal = Number.isNaN(dt.getTime()) ? '20' : String(dt.getDate()).padStart(2, '0');
  const monthVal = Number.isNaN(dt.getTime())
    ? 'FEB'
    : dt.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
  const yearVal = Number.isNaN(dt.getTime()) ? '2027' : String(dt.getFullYear());

  return (
    <div
      className="min-h-screen text-[#4A3A55] overflow-x-hidden"
      style={{
        background:
          'radial-gradient(120% 80% at 50% 0%, #F6F0FD 0%, #EDE3FA 45%, #DECFF3 100%)',
      }}
    >
      <section className="relative min-h-[94svh] flex flex-col items-center justify-center py-12 px-5 text-center max-w-lg mx-auto">
        <p className="italic font-serif-display text-lg text-[#4A3A55]">Dear {recipient}</p>
        <p className="mt-3 text-[10px] uppercase tracking-[0.42em] text-[#6E5C7A]">
          TOGETHER WITH THEIR FAMILIES
        </p>

        <h1 className="mt-3 font-serif-display text-4xl @sm:text-5xl font-medium text-[#4A3A55] flex flex-wrap items-center justify-center gap-2">
          <span>{config.hero.primaryName}</span>
          <svg viewBox="0 0 24 24" className="h-7 w-7 text-[#EBAAC7]" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M12 20.5s-7.5-4.6-9.5-9A5.4 5.4 0 0 1 12 6a5.4 5.4 0 0 1 9.5 5.5c-2 4.4-9.5 9-9.5 9Z" />
          </svg>
          <span>{config.hero.secondaryName}</span>
        </h1>
        <p className="mt-1 italic font-serif-display text-2xl text-[#6E5C7A]">Save the Date</p>

        {/* Interactive Vintage Lilac & Gold Slot Machine */}
        <button
          type="button"
          onClick={() => setSpinCount((c) => c + 1)}
          aria-label="Pull the lever to reveal the wedding date"
          className="group relative mt-8 mb-3 w-72 max-w-[82vw] rounded-[34px] border-4 border-[#D9B26A] bg-gradient-to-b from-[#FAF6FF] via-[#EFE5FC] to-[#DFCEF5] p-5 shadow-[0_24px_36px_rgba(90,60,110,0.25)] transition-transform hover:-translate-y-1 active:scale-98 cursor-pointer"
        >
          {/* Crown Banner */}
          <div className="mx-auto mb-3 rounded-full border border-[#D9B26A]/60 bg-[#5C3F55] px-4 py-1 text-[9px] font-semibold uppercase tracking-[0.3em] text-[#FBE398]">
            LUCKY IN LOVE · JACKPOT
          </div>

          {/* 3 Reel Window */}
          <div className="relative grid grid-cols-3 divide-x divide-[#5C3F55]/20 overflow-hidden rounded-2xl border-2 border-[#D9B26A] bg-white h-24 shadow-inner">
            {[dayVal, monthVal, yearVal].map((targetVal, idx) => (
              <div key={`${idx}-${spinCount}`} className="relative flex items-center justify-center overflow-hidden">
                {spinCount === 0 ? (
                  <span className="font-serif-display text-4xl font-semibold text-[#5C3F55]/55 animate-pulse">
                    ?
                  </span>
                ) : (
                  <motion.span
                    initial={{ y: -140, filter: 'blur(3px)' }}
                    animate={{ y: 0, filter: 'blur(0px)' }}
                    transition={{
                      duration: 0.75 + idx * 0.26,
                      ease: [0.16, 0.84, 0.24, 1],
                    }}
                    className="font-serif-display text-2xl @sm:text-3xl font-bold text-[#5C3F55] tabular-nums"
                  >
                    {targetVal}
                  </motion.span>
                )}
              </div>
            ))}
            {/* Glass Sheen */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/55 via-transparent to-[#5C3F55]/10"
            />
          </div>

          {/* Side Lever Arm & Red Knob */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-5 top-8 flex flex-col items-center"
          >
            <motion.span
              key={spinCount}
              animate={spinCount > 0 ? { y: [0, 32, 0] } : { scale: [1, 1.12, 1] }}
              transition={
                spinCount > 0
                  ? { duration: 0.5 }
                  : { duration: 2, repeat: Infinity, ease: 'easeInOut' }
              }
              className="h-7 w-7 rounded-full border-2 border-white bg-[#D9385A] shadow-md"
            />
            <span className="h-14 w-2 rounded-b-full bg-gradient-to-b from-[#D9B26A] to-[#9E7836]" />
          </div>

          <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.32em] text-[#6E5C7A]">
            {spinCount === 0 ? 'PULL THE LEVER' : 'TAP TO SPIN AGAIN ✦'}
          </p>
        </button>

        <div className="mt-4 w-full">
          <SaveOurDatePill config={config} label="Add to Calendar" sublabel="Keep the day free" />
        </div>

        <p className="mt-5 text-[10px] uppercase tracking-[0.34em] text-[#6E5C7A]">
          {config.venue.name} · FORMAL INVITATION &amp; RSVP
        </p>

        <button
          type="button"
          onClick={() => setShowFullDetails((s) => !s)}
          className="mt-3 text-xs font-semibold underline text-[#5C3F55] cursor-pointer"
        >
          {showFullDetails ? 'Hide Venue & RSVP' : 'Open Venue & RSVP Card'}
        </button>
      </section>

      {showFullDetails && (
        <div className="bg-[#FAF6FF] border-t border-[#5C3F55]/15">
          <VenueMapBlock config={config} />
          <RsvpSection config={config} guestName={guestName} slug={slug} />
        </div>
      )}
    </div>
  );
}

/* ==================== 2. FIND YOUR SEAT COMPANION APP (#24 find-your-seat) ==================== */
const SAMPLE_SEATING = [
  { name: 'Ratwatte Family', table: 'Table 01 · Lotus Sovereign', seats: 'Seats 1–6 (Front VIP)' },
  { name: 'Wijeratne Family', table: 'Table 02 · Nilame Crest', seats: 'Seats 1–6 (Front VIP)' },
  { name: 'Perera', table: 'Table 04 · Emerald Orchid', seats: 'Seats 3–4' },
  { name: 'Fernando', table: 'Table 06 · Cinnamon Terrace', seats: 'Seats 1–2' },
  { name: 'De Silva', table: 'Table 07 · Jasmine Courtyard', seats: 'Seats 5–6' },
  { name: 'Jayawardena', table: 'Table 08 · Sapphire Pavilion', seats: 'Seats 2–4' },
  { name: 'Nimal & Family', table: 'Table 05 · Golden Palm', seats: 'Seats 7–10' },
];

function FindYourSeatExperience({
  config,
  guestName,
  slug,
}: {
  config: EventConfig;
  guestName: string;
  slug: string;
}) {
  const [tab, setTab] = useState<'seat' | 'agenda' | 'floor' | 'menu' | 'photos'>('seat');
  const [query, setQuery] = useState(guestName || '');

  const roster = guestName
    ? [
        {
          name: guestName,
          table: 'Table 03 · VIP Bridal Circle',
          seats: 'Reserved Seats 1–2',
        },
        ...SAMPLE_SEATING,
      ]
    : SAMPLE_SEATING;

  const filtered = query.trim()
    ? roster.filter((r) => r.name.toLowerCase().includes(query.trim().toLowerCase()))
    : [];

  return (
    <div className="min-h-screen bg-[#F4EFE2] text-[#3F4226] pb-24">
      {/* Full-Bleed Reception Hero Photo Matching 24-find-your-seat-03-mid.png */}
      <div className="h-72 @sm:h-88 w-full overflow-hidden">
        <img
          src={config.hero.backgroundImage}
          alt={config.hero.primaryName}
          className="h-full w-full object-cover"
        />
      </div>

      <div className="max-w-xl mx-auto px-5 pt-7 text-center">
        <h1
          className="text-4xl @sm:text-5xl text-[#C9974C]"
          style={{ fontFamily: "'Allura', cursive" }}
        >
          {config.hero.primaryName} &amp; {config.hero.secondaryName}
        </h1>
        <p className="mt-2 text-xs tracking-[0.26em] uppercase text-[#6E7052]">
          {config.hero.displayDate}
        </p>
        <p className="mt-1 font-serif-display text-lg text-[#3F4226]">{config.venue.name}</p>

        {/* TAB 1: FIND YOUR SEAT */}
        {tab === 'seat' && (
          <div className="mt-8 pb-8">
            <h2 className="font-serif-display text-3xl text-[#5E6134]">Find your table</h2>
            <p className="mt-1.5 text-xs text-[#6E7052]">
              Try typing your name (or a sample guest like Perera, Fernando, or Nimal).
            </p>

            <div className="relative mt-5">
              <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#6E7052]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Start typing your name..."
                className="w-full rounded-full border border-[#C9C2AA] bg-[#EBE4CD]/65 pl-11 pr-4 py-3.5 text-sm text-[#3F4226] placeholder:text-[#7D7F62] focus:border-[#6E6E3B] focus:outline-none"
              />
            </div>

            {query.trim() && (
              <div className="mt-4 space-y-2.5 text-left">
                {filtered.length > 0 ? (
                  filtered.map((match) => (
                    <div
                      key={match.name}
                      className="rounded-2xl border border-[#6E6E3B]/35 bg-[#FAF7EF] p-4 shadow-xs flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="font-serif-display text-lg font-semibold text-[#3F4226]">
                          {match.name}
                        </p>
                        <p className="text-xs text-[#6E7052]">{match.seats}</p>
                      </div>
                      <span className="rounded-full bg-[#6E6E3B] px-3.5 py-1.5 text-xs font-semibold text-white">
                        {match.table}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-xs text-[#6E7052] py-4">
                    Welcome! Our reception hosts at the foyer will gladly escort you to your table.
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: AGENDA */}
        {tab === 'agenda' && (
          <div className="mt-8 space-y-3 text-left pb-8">
            <h2 className="text-center font-serif-display text-2xl text-[#5E6134] mb-4">
              Evening Agenda
            </h2>
            {config.schedule.items.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-[#C9C2AA] bg-[#FAF7EF] p-4"
              >
                <span className="text-xs font-semibold text-[#6E6E3B]">{item.time}</span>
                <h3 className="font-serif-display text-lg font-semibold">{item.title}</h3>
                <p className="text-xs text-[#6E7052]">{item.description}</p>
              </div>
            ))}
          </div>
        )}

        {/* TAB 3: FLOOR PLAN & VENUE */}
        {tab === 'floor' && (
          <div className="mt-8 pb-8">
            <h2 className="font-serif-display text-2xl text-[#5E6134]">Ballroom Floor Plan</h2>
            <div className="mt-4 rounded-2xl border border-[#C9C2AA] bg-[#FAF7EF] p-5">
              <div className="mx-auto mb-4 rounded-xl bg-[#6E6E3B] py-2 text-xs font-semibold uppercase tracking-[0.24em] text-white max-w-xs">
                PORUWA / HEAD TABLE STAGE
              </div>
              <div className="grid grid-cols-3 gap-3">
                {Array.from({ length: 9 }).map((_, i) => (
                  <div
                    key={i}
                    className="aspect-square rounded-full border-2 border-[#6E6E3B]/45 bg-[#F4EFE2] flex flex-col items-center justify-center text-xs font-semibold"
                  >
                    <span>T-0{i + 1}</span>
                  </div>
                ))}
              </div>
            </div>
            <VenueMapBlock config={config} />
          </div>
        )}

        {/* TAB 4: MENU & RSVP */}
        {tab === 'menu' && (
          <div className="mt-8 pb-8">
            <h2 className="font-serif-display text-2xl text-[#5E6134]">Banquet Menu &amp; RSVP</h2>
            <div className="mt-4 rounded-2xl border border-[#C9C2AA] bg-[#FAF7EF] p-5 space-y-2.5">
              {config.rsvp.mealOptions.map((m) => (
                <p key={m} className="font-serif-display text-base border-b border-[#C9C2AA]/40 pb-2 last:border-b-0">
                  {m}
                </p>
              ))}
            </div>
            <RsvpSection config={config} guestName={guestName} slug={slug} />
          </div>
        )}

        {/* TAB 5: PHOTO SHARE */}
        {tab === 'photos' && (
          <div className="mt-8 pb-8">
            <h2 className="font-serif-display text-2xl text-[#5E6134]">Wedding Moments</h2>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {config.gallery.photos.map((p) => (
                <img
                  key={p.id}
                  src={p.src}
                  alt={p.caption}
                  className="aspect-square w-full rounded-xl object-cover border border-[#C9C2AA]"
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Sticky Bottom 5-Tab Bar Matching 24-find-your-seat-03-mid.png */}
      <nav className="sticky bottom-0 inset-x-0 z-30 border-t border-[#C9C2AA] bg-[#EBE4CD]/95 backdrop-blur-md px-2 py-2">
        <div className="max-w-lg mx-auto grid grid-cols-5 gap-1">
          {[
            { id: 'seat', label: 'Find Seat', icon: Sparkles },
            { id: 'agenda', label: 'Agenda', icon: Calendar },
            { id: 'floor', label: 'Floor Plan', icon: Map },
            { id: 'menu', label: 'Menu/RSVP', icon: UtensilsCrossed },
            { id: 'photos', label: 'Photos', icon: Camera },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as typeof tab)}
                className={`flex flex-col items-center gap-1 rounded-xl py-1.5 text-[10px] font-medium cursor-pointer ${
                  active ? 'bg-[#DDD4B8] text-[#3F4226] font-semibold' : 'text-[#6E7052]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="truncate max-w-full px-1">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

/* ==================== 3. CONFETTI POP BIRTHDAY POSTER (#58 confetti-pop) ==================== */
function ConfettiBirthdayExperience({
  config,
  guestName,
  slug,
  recipient,
}: {
  config: EventConfig;
  guestName: string;
  slug: string;
  recipient: string;
}) {
  const cd = useCountdown(config.hero.dateISO);
  const ageBadge = config.hero.secondaryName || '5';

  return (
    <div
      className="min-h-screen bg-[#FFF8E7] text-[#1B1B2F] overflow-x-hidden"
      style={{
        backgroundImage: 'radial-gradient(#E5DBC3 1.3px, transparent 1.3px)',
        backgroundSize: '20px 20px',
        fontFamily: "'Poppins', sans-serif",
      }}
    >
      <section className="py-12 px-5 max-w-xl mx-auto text-center">
        <p className="text-sm font-semibold text-[#FF3B7F]">Dear {recipient},</p>
        <p className="mt-2 text-xs font-bold uppercase tracking-[0.28em] text-[#565672]">
          {config.hero.eyebrow}
        </p>

        {/* Poster Title + Giant Age Badge */}
        <div className="mt-5 rounded-3xl border-[3px] border-[#1B1B2F] bg-white p-7 shadow-[7px_7px_0_#1B1B2F] relative overflow-hidden">
          <span className="absolute left-4 top-4 text-2xl text-[#FFD23F]">★</span>
          <span className="absolute right-5 top-5 text-2xl text-[#18B8F0]">✦</span>
          <h1 className="text-5xl @sm:text-6xl font-extrabold tracking-tight text-[#1B1B2F]">
            {config.hero.primaryName}
          </h1>
          <div className="my-3 inline-flex items-center gap-3">
            <span className="text-xl font-bold text-[#565672]">
              {config.hero.connector || 'turns'}
            </span>
            <span className="grid h-20 w-20 place-items-center rounded-full border-[3px] border-[#1B1B2F] bg-[#FF3B7F] text-4xl font-extrabold text-white shadow-[4px_4px_0_#1B1B2F]">
              {ageBadge}
            </span>
          </div>
          <p className="mt-2 text-sm text-[#565672] leading-relaxed">{config.hero.subtitle}</p>

          <div className="mt-6 grid grid-cols-1 @sm:grid-cols-2 gap-3 text-left">
            <div className="rounded-2xl border-2 border-[#1B1B2F] bg-[#FFD23F] p-3.5">
              <span className="text-[10px] font-bold uppercase">WHEN</span>
              <p className="text-xs font-bold mt-0.5">{config.hero.displayDate}</p>
              <p className="text-xs">{config.hero.displayTime}</p>
            </div>
            <div className="rounded-2xl border-2 border-[#1B1B2F] bg-[#18B8F0] text-white p-3.5">
              <span className="text-[10px] font-bold uppercase">WHERE</span>
              <p className="text-xs font-bold mt-0.5">{config.venue.name}</p>
              <p className="text-xs opacity-90">{config.venue.addressLine2}</p>
            </div>
          </div>
        </div>

        {/* Party Time In Countdown */}
        <div className="mt-8 rounded-3xl border-[3px] border-[#1B1B2F] bg-[#FF3B7F] p-6 text-white shadow-[6px_6px_0_#1B1B2F]">
          <h2 className="text-2xl font-bold">Party time in</h2>
          <div className="mt-4 grid grid-cols-4 gap-2">
            {[
              { v: cd.days, l: 'DAYS' },
              { v: cd.hours, l: 'HOURS' },
              { v: cd.minutes, l: 'MIN' },
              { v: cd.seconds, l: 'SEC' },
            ].map((item) => (
              <div
                key={item.l}
                className="rounded-2xl border-2 border-[#1B1B2F] bg-white text-[#1B1B2F] py-3"
              >
                <span className="block text-2xl font-extrabold tabular-nums">
                  {String(item.v).padStart(2, '0')}
                </span>
                <span className="text-[9px] font-bold">{item.l}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Fun Facts About the Star */}
        {config.story.enabled && config.story.chapters.length > 0 && (
          <div className="mt-10 text-left space-y-3">
            <h2 className="text-center text-2xl font-extrabold mb-4">{config.story.title}</h2>
            {config.story.chapters.map((ch, idx) => (
              <div
                key={ch.id}
                className={`rounded-2xl border-[3px] border-[#1B1B2F] p-5 shadow-[4px_4px_0_#1B1B2F] ${
                  idx % 2 === 0 ? 'bg-white text-[#1B1B2F]' : 'bg-[#7B61FF] text-white'
                }`}
              >
                <span className="text-xs font-extrabold uppercase opacity-80">{ch.year}</span>
                <h3 className="text-lg font-bold mt-0.5">{ch.title}</h3>
                <p className="text-xs mt-1 opacity-90">{ch.description}</p>
              </div>
            ))}
          </div>
        )}

        <div className="mt-8">
          <SaveOurDatePill config={config} label="Save the Party Date" />
        </div>
      </section>

      <VenueMapBlock config={config} />
      <RsvpSection config={config} guestName={guestName} slug={slug} />
    </div>
  );
}

/* ==================== 4. NOIR PHOTOBOOTH PRINTING STRIP (#59 noir-photobooth) ==================== */
function NoirPhotoboothExperience({
  config,
  guestName,
  slug,
  recipient,
}: {
  config: EventConfig;
  guestName: string;
  slug: string;
  recipient: string;
}) {
  const [printed, setPrinted] = useState(false);
  const [printing, setPrinting] = useState(false);

  const stripPhotos =
    config.gallery.photos.length >= 3
      ? config.gallery.photos.slice(0, 3)
      : [
          { id: '1', src: config.hero.backgroundImage, caption: 'Frame 01' },
          { id: '2', src: './images/wedding-story.jpg', caption: 'Frame 02' },
          { id: '3', src: './images/wedding-reception.jpg', caption: 'Frame 03' },
        ];

  const triggerPrint = () => {
    setPrinted(false);
    setPrinting(true);
    window.setTimeout(() => {
      setPrinting(false);
      setPrinted(true);
    }, 900);
  };

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-[#F5F5F5] overflow-x-hidden">
      <section className="py-12 px-5 max-w-md mx-auto flex flex-col items-center text-center">
        {/* Vintage Velvet & Brushed-Chrome Photobooth Cabinet */}
        <motion.div
          animate={printing ? { x: [-1.5, 1.5, -1, 1, 0] } : { x: 0 }}
          transition={{ duration: 0.45, repeat: printing ? 2 : 0 }}
          className="w-full rounded-[32px] border border-white/15 bg-gradient-to-b from-[#1E1E22] via-[#121215] to-[#0B0B0B] p-6 shadow-[0_24px_60px_rgba(0,0,0,0.85)]"
        >
          <p className="text-[9px] uppercase tracking-[0.4em] text-zinc-400">
            NOIR STUDIO AUTOMAT · CMB
          </p>

          {/* Engraved Brushed Silver Plaque */}
          <div className="mt-4 rounded-2xl border border-zinc-400/50 bg-gradient-to-br from-[#EAEAEF] via-[#CFCFD6] to-[#B6B6BE] px-5 py-7 text-[#1D1D20] shadow-inner">
            <p className="italic font-serif-display text-sm text-[#2A2A2D]">Dear {recipient}</p>
            <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.32em]">
              SAVE THE DATE FOR THE WEDDING OF
            </p>
            <h1
              className="mt-3 text-4xl @sm:text-5xl text-[#1D1D20]"
              style={{ fontFamily: "'Pinyon Script', cursive" }}
            >
              {config.hero.primaryName}{' '}
              <span className="font-serif-display italic text-2xl">&amp;</span>{' '}
              {config.hero.secondaryName}
            </h1>
            <p className="mt-2 text-xs tracking-[0.2em] uppercase text-[#2A2A2D]">
              {config.hero.displayDate}
            </p>

            <button
              type="button"
              onClick={triggerPrint}
              className="mt-5 rounded-full border border-[#1D1D20]/65 bg-[#1D1D20] px-6 py-2 text-[10px] font-semibold uppercase tracking-[0.28em] text-white hover:bg-black transition-colors cursor-pointer"
            >
              {printing ? 'PRINTING STRIP...' : printed ? 'PRINT AGAIN' : 'TAP TO PRINT STRIP'}
            </button>
          </div>

          {/* Dispensing Slot */}
          <div className="mt-5 mx-auto h-3 w-52 rounded-full bg-black border border-zinc-700 shadow-inner" />

          {/* Sliding 3-Frame B&W Photo Booth Strip */}
          {(printing || printed) && (
            <motion.div
              initial={{ y: -180, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto mt-2 w-52 bg-[#F8F8F6] p-3 pb-5 text-[#1A1A1A] shadow-2xl space-y-2.5"
            >
              {stripPhotos.map((p) => (
                <div key={p.id} className="aspect-square w-full overflow-hidden bg-zinc-300">
                  <img
                    src={p.src}
                    alt=""
                    className="h-full w-full object-cover grayscale contrast-115"
                  />
                </div>
              ))}
              <div className="pt-1 text-center">
                <p
                  className="text-xl leading-none"
                  style={{ fontFamily: "'Pinyon Script', cursive" }}
                >
                  {config.hero.primaryName} &amp; {config.hero.secondaryName}
                </p>
                <p className="mt-1 text-[9px] uppercase tracking-[0.24em] text-zinc-500">
                  {config.hero.displayDate}
                </p>
              </div>
            </motion.div>
          )}
        </motion.div>

        <div className="mt-8 w-full">
          <SaveOurDatePill config={config} dark />
        </div>
      </section>

      <VenueMapBlock config={config} dark />
      <RsvpSection config={config} guestName={guestName} slug={slug} />
    </div>
  );
}

/* ==================== 5. COLOMBO 3D PAPER POP-UP CARD (#60 colombo-popup) ==================== */
function ColomboPopupExperience({
  config,
  guestName,
  slug,
  recipient,
}: {
  config: EventConfig;
  guestName: string;
  slug: string;
  recipient: string;
}) {
  const [unfolded, setUnfolded] = useState(true);
  const [yaw, setYaw] = useState(-6);

  useEffect(() => {
    setUnfolded(true);
  }, []);

  return (
    <div
      className="min-h-screen text-[#1A1A1A] overflow-x-hidden"
      style={{
        background: 'radial-gradient(circle at 50% 24%, #C4C4C4 0%, #969696 70%, #7C7C7C 100%)',
      }}
    >
      <section className="py-12 px-5 max-w-xl mx-auto text-center">
        <p className="italic font-serif-display text-lg text-[#2B2B2B]">Dear {recipient}</p>
        <p className="mt-1 text-[10px] uppercase tracking-[0.34em] text-[#3B3B3B]">
          DRAG OR TILT THE 3D COLOMBO POP-UP CARD
        </p>

        {/* Interactive 3D Paper Pop-Up Stage Matching 60-colombo-popup! */}
        <div
          className="relative mx-auto mt-6 h-[390px] w-full max-w-[380px] select-none flex items-center justify-center"
          style={{ perspective: '1200px' }}
        >
          <div
            style={{
              transformStyle: 'preserve-3d',
              transform: `rotateX(-22deg) rotateY(${yaw}deg)`,
              transition: 'transform 0.35s ease-out',
            }}
            className="relative w-72 @sm:w-80 h-60"
          >
            {/* Plane 1 (Back Wall): Paper Sky, Save the Date Script & Colombo Lotus Tower Cutout */}
            <div
              style={{
                transformOrigin: '50% 100%',
                transform: `translateZ(-40px) rotateX(${unfolded ? 0 : -85}deg)`,
                transition: 'transform 1s cubic-bezier(0.3, 1.4, 0.5, 1) 0.1s',
              }}
              className="absolute inset-x-0 bottom-8 h-52 rounded-t-md border border-black/15 bg-gradient-to-b from-[#F7F7F5] to-[#E6E6E2] shadow-xl flex flex-col items-center pt-4 px-3"
            >
              <span
                className="text-3xl text-[#1A1A1A] leading-none"
                style={{ fontFamily: "'Pinyon Script', cursive" }}
              >
                Save the Date
              </span>
              <span className="mt-1 text-[8px] uppercase tracking-[0.34em] text-[#555]">
                COLOMBO · SRI LANKA
              </span>
              {/* Paper-Cut Colombo Skyline & Lotus Tower */}
              <svg
                viewBox="0 0 300 95"
                className="mt-auto w-full h-24 text-[#CFCFCB]"
                fill="currentColor"
              >
                <path d="M0 95 L0 70 L38 70 L38 48 L66 48 L66 70 L138 70 L144 34 L136 25 L148 14 L150 2 L152 14 L164 25 L156 34 L162 70 L225 70 L225 44 L262 44 L262 70 L300 70 L300 95 Z" />
              </svg>
            </div>

            {/* Plane 2 (Middle Pop-Up Cutout): Colonial Arcade & Palms */}
            <div
              style={{
                transformOrigin: '50% 100%',
                transform: `translateZ(15px) rotateX(${unfolded ? 0 : -88}deg)`,
                transition: 'transform 1s cubic-bezier(0.3, 1.4, 0.5, 1) 0.38s',
              }}
              className="pointer-events-none absolute inset-x-6 bottom-8 h-32 flex items-end justify-center"
            >
              <div className="w-full h-24 rounded-t-lg border border-black/15 bg-[#EFEFEB] shadow-md flex items-center justify-around px-4">
                {[0, 1, 2, 3].map((arch) => (
                  <span
                    key={arch}
                    className="h-14 w-8 rounded-t-full bg-[#D8D8D2] border border-black/10"
                  />
                ))}
              </div>
            </div>

            {/* Plane 3 (Front Pop-Up Plaque): Couple Names & Date */}
            <div
              style={{
                transformOrigin: '50% 100%',
                transform: `translateZ(68px) rotateX(${unfolded ? 0 : -89}deg)`,
                transition: 'transform 1s cubic-bezier(0.3, 1.4, 0.5, 1) 0.65s',
              }}
              className="pointer-events-none absolute inset-x-10 bottom-8 h-20 rounded-t-xl border border-black/20 bg-white shadow-lg flex flex-col items-center justify-center px-3"
            >
              <p className="font-serif-display text-base font-semibold text-[#1A1A1A] truncate max-w-full">
                {config.hero.primaryName} &amp; {config.hero.secondaryName}
              </p>
              <p className="text-[9px] uppercase tracking-[0.22em] text-[#555]">
                {config.hero.displayDate}
              </p>
            </div>

            {/* Paper Base Floor Hinged Forward */}
            <div
              style={{
                transformOrigin: '50% 0%',
                transform: 'rotateX(76deg)',
              }}
              className="absolute inset-x-0 top-[calc(100%-2rem)] h-36 rounded-b-md border border-black/15 bg-[#EDEDEA] shadow-2xl"
            />
          </div>
        </div>

        {/* Interactive Rotation Slider + Replay Fold */}
        <div className="mt-2 flex items-center justify-center gap-3">
          <input
            type="range"
            min={-28}
            max={28}
            value={yaw}
            onChange={(e) => setYaw(Number(e.target.value))}
            aria-label="Rotate 3D pop-up card"
            className="w-40 accent-zinc-900 cursor-pointer"
          />
          <button
            type="button"
            onClick={() => {
              setUnfolded(false);
              window.setTimeout(() => setUnfolded(true), 450);
            }}
            className="inline-flex items-center gap-1 rounded-full bg-white/85 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-900 shadow-xs cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" /> Pop Fold
          </button>
        </div>

        <div className="mt-6">
          <SaveOurDatePill config={config} />
        </div>
      </section>

      <div className="bg-[#F4F4F2] border-t border-black/10">
        <VenueMapBlock config={config} />
        <RsvpSection config={config} guestName={guestName} slug={slug} />
      </div>
    </div>
  );
}
