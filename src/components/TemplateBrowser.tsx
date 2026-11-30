import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  Music,
  RotateCcw,
  Search,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import { INVITATION_TEMPLATES, TEMPLATE_CATEGORIES } from '../data/templates';
import type {
  InvitationTemplateConfig,
  LayoutArchitecture,
  TemplateCategory,
} from '../types/invitation';

interface TemplateBrowserProps {
  mode: 'page' | 'sample-bar';
  activeTemplate: InvitationTemplateConfig;
  onSelectTemplate: (templateId: string, replayGate?: boolean) => void;
  onOpenCatalogPage: () => void;
  onReplayGate: () => void;
  demoGuestActive: boolean;
  onToggleDemoGuest: () => void;
}

const LAYOUT_BADGES: Record<LayoutArchitecture, string> = {
  'mandala-lotus': 'Mandala Lotus',
  'sky-journey': 'Aerial Flight',
  'rose-postcard': '3D Postcard',
  'kovil-mandapam': 'Temple Mandapam',
  'nikah-arabesque': 'Mughal Arch',
  'tactical-dossier': 'SLAF Briefing',
  'storybook-seal': 'Embossed Suite',
};

export function TemplateBrowser({
  mode,
  activeTemplate,
  onSelectTemplate,
  onOpenCatalogPage,
  onReplayGate,
  demoGuestActive,
  onToggleDemoGuest,
}: TemplateBrowserProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState<'all' | TemplateCategory>('all');
  const [tierFilter, setTierFilter] = useState<'all' | 'signature' | 'essential'>('all');
  const [filterCover, setFilterCover] = useState(false);
  const [filterGuest, setFilterGuest] = useState(false);
  const [filterMusic, setFilterMusic] = useState(false);

  const currentIdx = INVITATION_TEMPLATES.findIndex((t) => t.id === activeTemplate.id);
  const safeIdx = currentIdx >= 0 ? currentIdx : 0;

  const stepTemplate = (delta: number) => {
    const nextIdx = (safeIdx + delta + INVITATION_TEMPLATES.length) % INVITATION_TEMPLATES.length;
    onSelectTemplate(INVITATION_TEMPLATES[nextIdx].id, true);
  };

  const filteredTemplates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return INVITATION_TEMPLATES.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (tierFilter !== 'all' && item.tier !== tierFilter) return false;
      if (filterCover && !item.features.coverPage) return false;
      if (filterGuest && !item.features.guestNames) return false;
      if (filterMusic && !item.features.music) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.tagline.toLowerCase().includes(q) ||
        item.archetype.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [category, tierFilter, filterCover, filterGuest, filterMusic, searchQuery]);

  /* ==================== COMPACT TOP SAMPLE BAR (`/samples/<slug>`) ==================== */
  if (mode === 'sample-bar') {
    return (
      <div className="pointer-events-none fixed inset-x-0 top-3 z-[60] mx-auto flex max-w-[430px] items-center justify-between px-3">
        <button
          type="button"
          onClick={onOpenCatalogPage}
          title="Back to All 60 Templates"
          className="pointer-events-auto inline-flex h-9 items-center gap-1.5 rounded-full border border-black/10 bg-white/90 px-3 text-xs font-semibold text-neutral-800 shadow-md backdrop-blur-md transition hover:bg-white cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Templates</span>
        </button>

        <div className="pointer-events-auto inline-flex items-center gap-1 rounded-full border border-black/10 bg-white/90 px-2 py-1 text-xs font-medium text-neutral-800 shadow-md backdrop-blur-md">
          <button
            type="button"
            onClick={() => stepTemplate(-1)}
            aria-label="Previous sample"
            className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-black/5 cursor-pointer"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <span className="px-1.5 text-[11px] font-semibold tabular-nums">
            {activeTemplate.order}/60
          </span>
          <button
            type="button"
            onClick={() => stepTemplate(1)}
            aria-label="Next sample"
            className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-black/5 cursor-pointer"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onToggleDemoGuest}
            title="Toggle Demo Guest (?guest=Mr. & Mrs. Silva)"
            className={`flex h-7 items-center gap-1 rounded-full px-2 text-[10px] font-semibold transition cursor-pointer ${
              demoGuestActive ? 'bg-amber-600 text-white' : 'hover:bg-black/5 text-neutral-700'
            }`}
          >
            <UserCheck className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={onReplayGate}
            title="Replay Opening Cover"
            className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-black/5 text-amber-700 cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
        </div>
      </div>
    );
  }

  /* ==================== FULL-PAGE `/templates` CATALOG SHOWCASE ==================== */
  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1E1A16] font-sans">
      {/* Sticky Luxury Header */}
      <header className="sticky top-0 z-30 border-b border-black/8 bg-[#FAF8F5]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.26em] text-amber-800">
              <Sparkles className="h-3 w-3" /> Fusion Labz · Bespoke Digital Invitations
            </p>
            <h1 className="mt-0.5 font-serif text-2xl font-medium sm:text-3xl">
              60 Signature &amp; Essential Templates
            </h1>
          </div>

          <a
            href="/#/admin"
            className="rounded-full border border-neutral-300 bg-white px-4 py-2 text-xs font-semibold text-neutral-800 shadow-2xs hover:bg-neutral-50"
          >
            Studio Login
          </a>
        </div>

        {/* Filters Bar */}
        <div className="mx-auto max-w-6xl px-4 pb-4 sm:px-6 space-y-3">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="flex flex-1 items-center gap-2 rounded-xl border border-neutral-200 bg-white px-3.5 py-2 shadow-2xs">
              <Search className="h-4 w-4 text-amber-700" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search 60 templates (e.g., Mandala Lotus, Sky to Shangri-La, Rose Getaway, Mandapam, Wings)..."
                className="w-full bg-transparent text-xs text-neutral-900 outline-none placeholder:text-neutral-400"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-neutral-400 hover:text-neutral-700 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  ['all', 'All Tiers'],
                  ['signature', 'Signature'],
                  ['essential', 'Essential'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTierFilter(id)}
                  className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition cursor-pointer ${
                    tierFilter === id
                      ? 'bg-neutral-900 text-white'
                      : 'border border-neutral-200 bg-white text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  {label}
                </button>
              ))}

              <button
                type="button"
                onClick={() => setFilterCover((v) => !v)}
                className={`rounded-full border px-3 py-1.5 text-[11px] font-medium transition cursor-pointer ${
                  filterCover
                    ? 'border-amber-700 bg-amber-50 text-amber-900'
                    : 'border-neutral-200 bg-white text-neutral-600'
                }`}
              >
                Cover Page
              </button>
              <button
                type="button"
                onClick={() => setFilterGuest((v) => !v)}
                className={`rounded-full border px-3 py-1.5 text-[11px] font-medium transition cursor-pointer ${
                  filterGuest
                    ? 'border-amber-700 bg-amber-50 text-amber-900'
                    : 'border-neutral-200 bg-white text-neutral-600'
                }`}
              >
                Guest Names
              </button>
              <button
                type="button"
                onClick={() => setFilterMusic((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-[11px] font-medium transition cursor-pointer ${
                  filterMusic
                    ? 'border-amber-700 bg-amber-50 text-amber-900'
                    : 'border-neutral-200 bg-white text-neutral-600'
                }`}
              >
                <Music className="h-3 w-3" /> Music
              </button>
            </div>
          </div>

          {/* Category Pills */}
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {TEMPLATE_CATEGORIES.map((cat) => {
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-amber-800 text-white shadow-2xs'
                      : 'border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Catalog Grid */}
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="grid grid-cols-1 gap-5 min-[520px]:grid-cols-2 lg:grid-cols-3">
          {filteredTemplates.map((item) => {
            const isSelected = item.id === activeTemplate.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTemplate(item.id, true)}
                className={`group flex flex-col overflow-hidden rounded-3xl border bg-white text-left shadow-xs transition hover:-translate-y-0.5 hover:shadow-xl cursor-pointer ${
                  isSelected ? 'border-amber-700 ring-2 ring-amber-700/25' : 'border-neutral-200'
                }`}
              >
                {/* Visual Preview Header */}
                <div
                  className="relative flex h-48 w-full items-center justify-center overflow-hidden border-b border-black/5"
                  style={{
                    background:
                      item.layout === 'sky-journey'
                        ? 'url(/assets/themes/sky-cabin-window.webp) center/cover no-repeat'
                        : item.layout === 'rose-postcard'
                          ? 'url(/assets/themes/rose-waterfront-convertible.webp) center/cover no-repeat'
                          : `linear-gradient(145deg, ${item.palette.envelope} 0%, ${item.palette.canvas} 100%)`,
                  }}
                >
                  {item.layout === 'mandala-lotus' ? (
                    <img
                      src="/assets/themes/lotus-couple.png"
                      alt=""
                      className="h-40 w-auto object-contain drop-shadow-md transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : item.layout === 'kovil-mandapam' ? (
                    <>
                      <img
                        src="/assets/themes/mandapam-pillars.png"
                        alt=""
                        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-90"
                      />
                      <img
                        src="/assets/themes/vilakku-lamp.png"
                        alt=""
                        className="relative z-10 h-24 w-auto object-contain drop-shadow-md"
                      />
                    </>
                  ) : item.layout === 'sky-journey' || item.layout === 'rose-postcard' ? (
                    <div className="absolute inset-0 bg-black/15" />
                  ) : (
                    <img
                      src={item.ornaments.waxSeal}
                      alt=""
                      className="h-20 w-20 object-contain drop-shadow-lg transition-transform duration-300 group-hover:scale-108"
                      style={{ filter: item.ornaments.sealFilter }}
                    />
                  )}

                  <span className="absolute top-3 left-3 rounded-full bg-black/60 px-2.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs">
                    #{String(item.order).padStart(2, '0')}
                  </span>

                  <span className="absolute top-3 right-3 rounded-full bg-black/60 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-amber-200 backdrop-blur-xs">
                    {LAYOUT_BADGES[item.layout]}
                  </span>

                  {isSelected && (
                    <span className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-bold uppercase text-neutral-950">
                      <Check className="h-3 w-3" /> Selected
                    </span>
                  )}
                </div>

                {/* Card Details */}
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-serif text-lg font-medium text-neutral-900">
                        {item.name}
                      </h2>
                      <div className="flex items-center gap-1">
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-black/15"
                          style={{ backgroundColor: item.palette.canvas }}
                        />
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-black/15"
                          style={{ backgroundColor: item.palette.accent }}
                        />
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-black/15"
                          style={{ backgroundColor: item.palette.seal }}
                        />
                      </div>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-neutral-600">
                      {item.tagline}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-neutral-100 pt-3">
                    <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-neutral-500">
                      <span>{item.archetype}</span>
                      {item.tier === 'signature' && (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-amber-900">
                          Signature
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-semibold text-amber-800 group-hover:underline">
                      Live Sample →
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </main>
    </div>
  );
}
