import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Grid,
  Music,
  RotateCcw,
  Search,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import { INVITATION_TEMPLATES, TEMPLATE_CATEGORIES } from '../data/templates';
import type { GateMechanic, InvitationTemplateConfig, TemplateCategory } from '../types/invitation';

interface TemplateBrowserProps {
  activeTemplate: InvitationTemplateConfig;
  onSelectTemplate: (templateId: string, replayGate?: boolean) => void;
  onReplayGate: () => void;
  demoGuestActive: boolean;
  onToggleDemoGuest: () => void;
}

const GATE_LABELS: Record<GateMechanic, string> = {
  'wax-seal': 'Wax Seal',
  'envelope-flap': '3D Envelope',
  'royal-doors': 'Royal Doors',
  'arch-veil': 'Silk Arch Veil',
  'tactical-briefing': 'Briefing Dossier',
  'direct-scroll': 'Direct Scroll',
};

export function TemplateBrowser({
  activeTemplate,
  onSelectTemplate,
  onReplayGate,
  demoGuestActive,
  onToggleDemoGuest,
}: TemplateBrowserProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState<'all' | TemplateCategory>('all');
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
  }, [category, filterCover, filterGuest, filterMusic, searchQuery]);

  return (
    <>
      {/* Floating Compact Switcher Bar */}
      <div className="fixed inset-x-0 bottom-3 z-50 flex justify-center px-3 pointer-events-none">
        <div className="pointer-events-auto flex w-full max-w-[420px] items-center justify-between gap-1.5 rounded-full border border-white/15 bg-neutral-950/90 px-2.5 py-2 text-white shadow-2xl backdrop-blur-md">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => stepTemplate(-1)}
              aria-label="Previous template"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => stepTemplate(1)}
              aria-label="Next template"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="flex min-w-0 flex-1 items-center justify-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-left transition hover:bg-white/15"
          >
            <Grid className="h-3.5 w-3.5 shrink-0 text-amber-300" />
            <div className="min-w-0">
              <p className="truncate text-[11px] font-semibold leading-tight">
                {String(activeTemplate.order).padStart(2, '0')}/60 · {activeTemplate.name}
              </p>
              <p className="truncate text-[9px] uppercase tracking-[0.18em] text-white/65">
                Browse All 60 Templates
              </p>
            </div>
          </button>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onToggleDemoGuest}
              title="Preview personalized URL guest plaque (?guest=Mr.+&+Mrs.+Silva&seats=2)"
              className={`flex h-8 items-center gap-1 rounded-full px-2.5 text-[10px] font-semibold transition ${
                demoGuestActive
                  ? 'bg-amber-400 text-neutral-950'
                  : 'bg-white/10 text-white/85 hover:bg-white/20'
              }`}
            >
              <UserCheck className="h-3.5 w-3.5" />
              <span className="hidden min-[380px]:inline">Guest</span>
            </button>

            <button
              type="button"
              onClick={onReplayGate}
              title="Replay 3D Cover Gate"
              aria-label="Replay 3D Cover Gate"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-amber-300 transition hover:bg-white/20"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Full 60-Template Catalog Modal */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:p-4"
          >
            <motion.div
              initial={{ y: 40, scale: 0.98, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: 32, scale: 0.98, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 280, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="flex h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-t-3xl border border-white/15 bg-[#0E1117] text-white shadow-2xl sm:h-[86vh] sm:rounded-3xl"
            >
              {/* Header */}
              <div className="border-b border-white/10 px-5 py-4 sm:px-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.26em] text-amber-300">
                      <Sparkles className="h-3 w-3" /> Fusion Labz · Complete 60-Design Collection
                    </p>
                    <h2 className="mt-1 font-serif text-xl font-medium sm:text-2xl">
                      Select an Invitation Suite ({filteredTemplates.length} of 60)
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    aria-label="Close template catalog"
                    className="rounded-full border border-white/15 bg-white/5 p-2 text-white/80 hover:bg-white/15 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Search & Feature Filters */}
                <div className="mt-3.5 flex flex-col gap-2.5 sm:flex-row sm:items-center">
                  <div className="flex flex-1 items-center gap-2 rounded-xl border border-white/12 bg-white/5 px-3.5 py-2">
                    <Search className="h-4 w-4 text-amber-300" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search 60 templates (e.g., Ivory Nilame, Celeste Seal, Emerald Nikah, Kumkum, Wings)..."
                      className="w-full bg-transparent text-xs text-white outline-none placeholder:text-white/45"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        className="text-white/50 hover:text-white"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setFilterCover((v) => !v)}
                      className={`rounded-full border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] transition ${
                        filterCover
                          ? 'border-amber-300 bg-amber-300/20 text-amber-200'
                          : 'border-white/12 bg-white/5 text-white/70 hover:text-white'
                      }`}
                    >
                      Cover Page
                    </button>
                    <button
                      type="button"
                      onClick={() => setFilterGuest((v) => !v)}
                      className={`rounded-full border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] transition ${
                        filterGuest
                          ? 'border-amber-300 bg-amber-300/20 text-amber-200'
                          : 'border-white/12 bg-white/5 text-white/70 hover:text-white'
                      }`}
                    >
                      Guest Names
                    </button>
                    <button
                      type="button"
                      onClick={() => setFilterMusic((v) => !v)}
                      className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] transition ${
                        filterMusic
                          ? 'border-amber-300 bg-amber-300/20 text-amber-200'
                          : 'border-white/12 bg-white/5 text-white/70 hover:text-white'
                      }`}
                    >
                      <Music className="h-2.5 w-2.5" /> Music
                    </button>
                  </div>
                </div>

                {/* Category Tabs */}
                <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1">
                  {TEMPLATE_CATEGORIES.map((cat) => {
                    const active = category === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setCategory(cat.id)}
                        className={`shrink-0 rounded-full px-3.5 py-1.5 text-[11px] font-semibold transition ${
                          active
                            ? 'bg-amber-300 text-neutral-950'
                            : 'bg-white/6 text-white/75 hover:bg-white/12 hover:text-white'
                        }`}
                      >
                        {cat.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Template Cards Grid */}
              <div className="flex-1 overflow-y-auto p-5 sm:p-6">
                {filteredTemplates.length === 0 ? (
                  <div className="flex h-48 flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 text-center">
                    <p className="text-sm text-white/70">No templates match your current filter.</p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setCategory('all');
                        setFilterCover(false);
                        setFilterGuest(false);
                        setFilterMusic(false);
                      }}
                      className="mt-3 rounded-full bg-amber-300 px-4 py-1.5 text-xs font-semibold text-neutral-950"
                    >
                      Reset Filters
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3.5 min-[520px]:grid-cols-2 lg:grid-cols-3">
                    {filteredTemplates.map((item) => {
                      const isSelected = item.id === activeTemplate.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            onSelectTemplate(item.id, true);
                            setDrawerOpen(false);
                          }}
                          className={`group flex flex-col overflow-hidden rounded-2xl border text-left transition ${
                            isSelected
                              ? 'border-amber-300 ring-2 ring-amber-300/40'
                              : 'border-white/12 hover:border-white/30'
                          } bg-white/[0.03]`}
                        >
                          {/* Miniature Stationery Swatch Header */}
                          <div
                            className="relative flex h-28 w-full items-center justify-center overflow-hidden border-b border-white/10"
                            style={{
                              background: `linear-gradient(145deg, ${item.palette.envelope} 0%, ${item.palette.canvas} 100%)`,
                            }}
                          >
                            <div
                              className="pointer-events-none absolute inset-2 rounded-xl border"
                              style={{ borderColor: `${item.palette.accent}55` }}
                            />

                            {/* Mini Wax Seal / Medallion */}
                            <img
                              src={item.ornaments.waxSeal}
                              alt=""
                              aria-hidden="true"
                              className="h-14 w-14 object-contain drop-shadow-md transition-transform duration-300 group-hover:scale-108"
                              style={{ filter: item.ornaments.sealFilter }}
                            />

                            <span className="absolute top-2.5 left-3 rounded-full bg-black/55 px-2 py-0.5 text-[9px] font-semibold tracking-wider text-white backdrop-blur-xs">
                              #{String(item.order).padStart(2, '0')}
                            </span>

                            <span className="absolute top-2.5 right-3 rounded-full bg-black/55 px-2.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-amber-200 backdrop-blur-xs">
                              {GATE_LABELS[item.gate]}
                            </span>

                            {isSelected && (
                              <span className="absolute bottom-2 right-3 inline-flex items-center gap-1 rounded-full bg-amber-300 px-2 py-0.5 text-[9px] font-bold uppercase text-neutral-950">
                                <Check className="h-2.5 w-2.5" /> Active
                              </span>
                            )}
                          </div>

                          {/* Card Info */}
                          <div className="flex flex-1 flex-col justify-between p-3.5">
                            <div>
                              <div className="flex items-center justify-between gap-2">
                                <h3 className="font-serif text-base font-medium text-white">
                                  {item.name}
                                </h3>
                                <div className="flex items-center gap-1">
                                  <span
                                    className="h-3 w-3 rounded-full border border-white/25"
                                    style={{ backgroundColor: item.palette.canvas }}
                                  />
                                  <span
                                    className="h-3 w-3 rounded-full border border-white/25"
                                    style={{ backgroundColor: item.palette.accent }}
                                  />
                                  <span
                                    className="h-3 w-3 rounded-full border border-white/25"
                                    style={{ backgroundColor: item.palette.seal }}
                                  />
                                </div>
                              </div>
                              <p className="mt-1 line-clamp-2 text-xs text-white/65">
                                {item.tagline}
                              </p>
                            </div>

                            <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-white/55">
                              <span className="rounded-md bg-white/8 px-2 py-0.5">
                                {item.archetype}
                              </span>
                              {item.tier === 'signature' && (
                                <span className="rounded-md bg-amber-300/15 px-2 py-0.5 text-amber-200">
                                  Signature
                                </span>
                              )}
                              {item.features.bilingual && (
                                <span className="rounded-md bg-emerald-400/15 px-2 py-0.5 text-emerald-200">
                                  {item.features.bilingual}
                                </span>
                              )}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
