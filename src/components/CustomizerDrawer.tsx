import { useState, type ChangeEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Copy,
  Download,
  Heart,
  Image as ImageIcon,
  Link2,
  MapPin,
  Palette,
  Plus,
  RotateCcw,
  Sliders,
  Sparkles,
  Trash2,
  Type,
  Upload,
  X,
} from 'lucide-react';
import { THEME_PALETTES } from '../config/presets';
import type { EventConfig, EventType, ThemeId } from '../types/event';
import {
  buildShareableUrl,
  downloadTextFile,
  exportConfigAsTs,
} from '../utils/configExport';

interface CustomizerDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  config: EventConfig;
  guestName: string;
  onGuestNameChange: (name: string) => void;
  onUpdateConfig: (updater: (prev: EventConfig) => EventConfig) => void;
  onSwitchPreset: (type: EventType) => void;
  onSetTheme: (themeId: ThemeId) => void;
  onReset: () => void;
}

type TabId = 'style' | 'details' | 'venue' | 'photos' | 'export';

const inputCls =
  'w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-xs text-[var(--color-ink)] focus:border-[var(--color-accent)] focus:outline-none';
const labelCls = 'block text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)] mb-1';

export function CustomizerDrawer({
  isOpen,
  onClose,
  config,
  guestName,
  onGuestNameChange,
  onUpdateConfig,
  onSwitchPreset,
  onSetTheme,
  onReset,
}: CustomizerDrawerProps) {
  const [activeTab, setActiveTab] = useState<TabId>('style');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [importError, setImportError] = useState('');
  const [newPhotoUrl, setNewPhotoUrl] = useState('');
  const [newPhotoCaption, setNewPhotoCaption] = useState('');

  const markCopied = (key: string) => {
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 2200);
  };

  const handleImageFileUpload = (
    e: ChangeEvent<HTMLInputElement>,
    onResult: (dataUrl: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onResult(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleImportJson = (e: ChangeEvent<HTMLInputElement>) => {
    setImportError('');
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as EventConfig;
        if (!parsed.hero || !parsed.venue) {
          throw new Error('Missing required fields');
        }
        onUpdateConfig(() => parsed);
      } catch {
        setImportError('Invalid invitation JSON file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleCopyTs = async () => {
    await navigator.clipboard.writeText(exportConfigAsTs(config));
    markCopied('ts');
  };

  const handleCopyShareLink = async () => {
    const { url } = buildShareableUrl(config);
    await navigator.clipboard.writeText(url);
    markCopied('share');
  };

  const handleCopyPersonalizedGuestLink = async () => {
    const base = `${window.location.origin}${window.location.pathname}`;
    const params = new URLSearchParams();
    params.set('preset', config.eventType);
    if (guestName.trim()) {
      params.set('guest', guestName.trim());
    }
    await navigator.clipboard.writeText(`${base}?${params.toString()}`);
    markCopied('guest-link');
  };

  const tabs: Array<{ id: TabId; label: string; icon: typeof Palette }> = [
    { id: 'style', label: 'Theme', icon: Palette },
    { id: 'details', label: 'Names', icon: Type },
    { id: 'venue', label: 'Venue', icon: MapPin },
    { id: 'photos', label: 'Photos', icon: ImageIcon },
    { id: 'export', label: 'Export', icon: Download },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            key="customizer-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs"
          />

          {/* Slide-over Studio Drawer */}
          <motion.aside
            key="customizer-panel"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 320 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-md bg-[var(--color-surface)] border-l border-[var(--color-border)] shadow-2xl flex flex-col"
            aria-label="Live Invitation Customizer"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--color-border)]">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
                  <Sliders className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-[var(--color-ink)]">
                    Invitation Studio
                  </h2>
                  <p className="text-[11px] text-[var(--color-muted)]">
                    Live preview — changes update instantly
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close customizer"
                className="rounded-full p-2 text-[var(--color-muted)] hover:bg-[var(--color-surface-alt)] hover:text-[var(--color-ink)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Tab Bar */}
            <div className="grid grid-cols-5 border-b border-[var(--color-border)] bg-[var(--color-surface-alt)]/50 px-2 pt-2">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex flex-col items-center gap-1 py-2 text-[10px] font-medium uppercase tracking-wider border-b-2 transition-colors cursor-pointer ${
                      active
                        ? 'border-[var(--color-accent)] text-[var(--color-accent)]'
                        : 'border-transparent text-[var(--color-muted)] hover:text-[var(--color-ink)]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              {activeTab === 'style' && (
                <>
                  {/* Event Type Preset */}
                  <div>
                    <label className={labelCls}>Event Template Preset</label>
                    <div className="grid grid-cols-2 gap-2.5 mt-1.5">
                      <button
                        type="button"
                        onClick={() => onSwitchPreset('wedding')}
                        className={`flex items-center justify-center gap-2 rounded-xl border py-3 px-3 text-xs font-medium transition-all cursor-pointer ${
                          config.eventType === 'wedding'
                            ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)]/50 text-[var(--color-ink)]'
                            : 'border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-muted)]'
                        }`}
                      >
                        <Heart className="h-3.5 w-3.5 text-[var(--color-accent)]" />
                        Wedding
                      </button>
                      <button
                        type="button"
                        onClick={() => onSwitchPreset('birthday')}
                        className={`flex items-center justify-center gap-2 rounded-xl border py-3 px-3 text-xs font-medium transition-all cursor-pointer ${
                          config.eventType === 'birthday'
                            ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)]/50 text-[var(--color-ink)]'
                            : 'border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-muted)]'
                        }`}
                      >
                        <Sparkles className="h-3.5 w-3.5 text-[var(--color-accent)]" />
                        Birthday
                      </button>
                    </div>
                  </div>

                  {/* Theme Palette Picker */}
                  <div>
                    <label className={labelCls}>Editorial Color Palette</label>
                    <div className="space-y-2 mt-1.5">
                      {Object.values(THEME_PALETTES).map((palette) => {
                        const selected = config.themeId === palette.id;
                        return (
                          <button
                            key={palette.id}
                            type="button"
                            onClick={() => onSetTheme(palette.id)}
                            className={`w-full flex items-center justify-between gap-3 rounded-xl border p-3 text-left transition-all cursor-pointer ${
                              selected
                                ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)]/40'
                                : 'border-[var(--color-border)] bg-[var(--color-bg)] hover:border-[var(--color-accent)]/50'
                            }`}
                          >
                            <div>
                              <div className="text-xs font-semibold text-[var(--color-ink)]">
                                {palette.name}
                              </div>
                              <div className="text-[11px] text-[var(--color-muted)]">
                                {palette.description}
                              </div>
                            </div>
                            <div className="flex items-center -space-x-1.5 shrink-0">
                              {palette.swatches.map((hex) => (
                                <span
                                  key={hex}
                                  className="h-5 w-5 rounded-full border border-black/15"
                                  style={{ backgroundColor: hex }}
                                />
                              ))}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Personalized Guest Name Preview */}
                  <div>
                    <label htmlFor="cust-guest" className={labelCls}>
                      Personalize Guest Preview (?guest=...)
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="cust-guest"
                        type="text"
                        value={guestName}
                        onChange={(e) => onGuestNameChange(e.target.value)}
                        placeholder="e.g. Sarah & Daniel"
                        className={inputCls}
                      />
                      <button
                        type="button"
                        onClick={handleCopyPersonalizedGuestLink}
                        title="Copy personalized invite link for this guest"
                        className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-alt)] px-3 text-[11px] font-medium hover:border-[var(--color-accent)] cursor-pointer"
                      >
                        {copiedKey === 'guest-link' ? (
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                        ) : (
                          <Link2 className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                    <p className="mt-1 text-[10px] text-[var(--color-muted)]">
                      Send each guest a bespoke URL like <code>?guest=Sarah%20%26%20Daniel</code> to greet them on the envelope & hero.
                    </p>
                  </div>

                  {/* Section Toggles */}
                  <div>
                    <label className={labelCls}>Visible Sections</label>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      {(
                        [
                          ['envelope', 'Envelope Intro'],
                          ['story', 'Story / Highlights'],
                          ['schedule', 'Schedule'],
                          ['venue', 'Venue & Map'],
                          ['gallery', 'Photo Gallery'],
                          ['dressCode', 'Dress Code'],
                          ['registry', 'Registry / Gifts'],
                          ['faq', 'FAQ'],
                          ['rsvp', 'RSVP Form'],
                          ['music', 'Ambient Music'],
                        ] as const
                      ).map(([sectionKey, label]) => {
                        const enabled = config[sectionKey].enabled;
                        return (
                          <label
                            key={sectionKey}
                            className="flex items-center justify-between rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-xs cursor-pointer"
                          >
                            <span className="text-[var(--color-ink)]">{label}</span>
                            <input
                              type="checkbox"
                              checked={enabled}
                              onChange={(e) =>
                                onUpdateConfig((prev) => ({
                                  ...prev,
                                  [sectionKey]: {
                                    ...prev[sectionKey],
                                    enabled: e.target.checked,
                                  },
                                }))
                              }
                              className="accent-[var(--color-accent)] h-3.5 w-3.5"
                            />
                          </label>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}

              {activeTab === 'details' && (
                <div className="space-y-4">
                  <div>
                    <label className={labelCls}>Eyebrow Label</label>
                    <input
                      type="text"
                      value={config.hero.eyebrow}
                      onChange={(e) =>
                        onUpdateConfig((prev) => ({
                          ...prev,
                          hero: { ...prev.hero, eyebrow: e.target.value },
                        }))
                      }
                      className={inputCls}
                    />
                  </div>

                  <div className="grid grid-cols-12 gap-2.5">
                    <div className="col-span-5">
                      <label className={labelCls}>
                        {config.eventType === 'wedding' ? 'Partner 1' : 'Celebrant Name'}
                      </label>
                      <input
                        type="text"
                        value={config.hero.primaryName}
                        onChange={(e) =>
                          onUpdateConfig((prev) => ({
                            ...prev,
                            hero: { ...prev.hero, primaryName: e.target.value },
                          }))
                        }
                        className={inputCls}
                      />
                    </div>
                    <div className="col-span-2">
                      <label className={labelCls}>Joiner</label>
                      <input
                        type="text"
                        value={config.hero.connector}
                        onChange={(e) =>
                          onUpdateConfig((prev) => ({
                            ...prev,
                            hero: { ...prev.hero, connector: e.target.value },
                          }))
                        }
                        placeholder="&"
                        className={inputCls}
                      />
                    </div>
                    <div className="col-span-5">
                      <label className={labelCls}>Partner 2 (Optional)</label>
                      <input
                        type="text"
                        value={config.hero.secondaryName}
                        onChange={(e) =>
                          onUpdateConfig((prev) => ({
                            ...prev,
                            hero: { ...prev.hero, secondaryName: e.target.value },
                          }))
                        }
                        placeholder="Leave blank for single"
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelCls}>Subtitle / Invitation Line</label>
                    <textarea
                      rows={2}
                      value={config.hero.subtitle}
                      onChange={(e) =>
                        onUpdateConfig((prev) => ({
                          ...prev,
                          hero: { ...prev.hero, subtitle: e.target.value },
                        }))
                      }
                      className={inputCls}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className={labelCls}>Countdown Target (ISO)</label>
                      <input
                        type="datetime-local"
                        value={config.hero.dateISO.slice(0, 16)}
                        onChange={(e) => {
                          const val = e.target.value ? `${e.target.value}:00` : config.hero.dateISO;
                          onUpdateConfig((prev) => ({
                            ...prev,
                            hero: { ...prev.hero, dateISO: val },
                          }));
                        }}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Display Date Text</label>
                      <input
                        type="text"
                        value={config.hero.displayDate}
                        onChange={(e) =>
                          onUpdateConfig((prev) => ({
                            ...prev,
                            hero: { ...prev.hero, displayDate: e.target.value },
                          }))
                        }
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className={labelCls}>Display Time Text</label>
                      <input
                        type="text"
                        value={config.hero.displayTime}
                        onChange={(e) =>
                          onUpdateConfig((prev) => ({
                            ...prev,
                            hero: { ...prev.hero, displayTime: e.target.value },
                          }))
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Short Location Pill</label>
                      <input
                        type="text"
                        value={config.hero.locationShort}
                        onChange={(e) =>
                          onUpdateConfig((prev) => ({
                            ...prev,
                            hero: { ...prev.hero, locationShort: e.target.value },
                          }))
                        }
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className={labelCls}>Monogram / Wax Seal</label>
                      <input
                        type="text"
                        value={config.footer.monogram}
                        onChange={(e) =>
                          onUpdateConfig((prev) => ({
                            ...prev,
                            footer: { ...prev.footer, monogram: e.target.value },
                            envelope: { ...prev.envelope, sealMonogram: e.target.value },
                          }))
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Event Hashtag</label>
                      <input
                        type="text"
                        value={config.footer.hashtag}
                        onChange={(e) =>
                          onUpdateConfig((prev) => ({
                            ...prev,
                            footer: { ...prev.footer, hashtag: e.target.value },
                          }))
                        }
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelCls}>Editorial Quote</label>
                    <textarea
                      rows={2}
                      value={config.hero.quote}
                      onChange={(e) =>
                        onUpdateConfig((prev) => ({
                          ...prev,
                          hero: { ...prev.hero, quote: e.target.value },
                        }))
                      }
                      className={inputCls}
                    />
                  </div>
                </div>
              )}

              {activeTab === 'venue' && (
                <div className="space-y-4">
                  <div>
                    <label className={labelCls}>Venue Name</label>
                    <input
                      type="text"
                      value={config.venue.name}
                      onChange={(e) =>
                        onUpdateConfig((prev) => ({
                          ...prev,
                          venue: { ...prev.venue, name: e.target.value },
                        }))
                      }
                      className={inputCls}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className={labelCls}>Address Line 1</label>
                      <input
                        type="text"
                        value={config.venue.addressLine1}
                        onChange={(e) =>
                          onUpdateConfig((prev) => ({
                            ...prev,
                            venue: { ...prev.venue, addressLine1: e.target.value },
                          }))
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>City / Postal / Country</label>
                      <input
                        type="text"
                        value={config.venue.addressLine2}
                        onChange={(e) =>
                          onUpdateConfig((prev) => ({
                            ...prev,
                            venue: { ...prev.venue, addressLine2: e.target.value },
                          }))
                        }
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelCls}>Map Search Query (Drives Embedded Map)</label>
                    <input
                      type="text"
                      value={config.venue.mapQuery}
                      onChange={(e) =>
                        onUpdateConfig((prev) => ({
                          ...prev,
                          venue: { ...prev.venue, mapQuery: e.target.value },
                        }))
                      }
                      placeholder="e.g. Villa Aurelia, Siena, Italy"
                      className={inputCls}
                    />
                  </div>

                  <div>
                    <label className={labelCls}>Venue Description</label>
                    <textarea
                      rows={3}
                      value={config.venue.description}
                      onChange={(e) =>
                        onUpdateConfig((prev) => ({
                          ...prev,
                          venue: { ...prev.venue, description: e.target.value },
                        }))
                      }
                      className={inputCls}
                    />
                  </div>

                  <div className="pt-3 border-t border-[var(--color-border)] space-y-3">
                    <div className="text-xs font-semibold text-[var(--color-ink)]">
                      RSVP Settings
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className={labelCls}>RSVP Deadline</label>
                        <input
                          type="text"
                          value={config.rsvp.deadline}
                          onChange={(e) =>
                            onUpdateConfig((prev) => ({
                              ...prev,
                              rsvp: { ...prev.rsvp, deadline: e.target.value },
                            }))
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Max Guests / Party</label>
                        <input
                          type="number"
                          min={1}
                          max={12}
                          value={config.rsvp.maxGuestsPerParty}
                          onChange={(e) =>
                            onUpdateConfig((prev) => ({
                              ...prev,
                              rsvp: {
                                ...prev.rsvp,
                                maxGuestsPerParty: Math.max(1, Number(e.target.value) || 1),
                              },
                            }))
                          }
                          className={inputCls}
                        />
                      </div>
                    </div>

                    <div>
                      <label className={labelCls}>Webhook / Formspree Endpoint (Optional)</label>
                      <input
                        type="url"
                        value={config.rsvp.webhookUrl}
                        onChange={(e) =>
                          onUpdateConfig((prev) => ({
                            ...prev,
                            rsvp: { ...prev.rsvp, webhookUrl: e.target.value },
                          }))
                        }
                        placeholder="https://formspree.io/f/your-id"
                        className={inputCls}
                      />
                    </div>

                    <div>
                      <label className={labelCls}>Meal Options (one per line)</label>
                      <textarea
                        rows={4}
                        value={config.rsvp.mealOptions.join('\n')}
                        onChange={(e) =>
                          onUpdateConfig((prev) => ({
                            ...prev,
                            rsvp: {
                              ...prev.rsvp,
                              mealOptions: e.target.value
                                .split('\n')
                                .map((s) => s.trim())
                                .filter(Boolean),
                            },
                          }))
                        }
                        className={inputCls}
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'photos' && (
                <div className="space-y-5">
                  {/* Hero Image */}
                  <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className={labelCls}>Hero Background Photo</span>
                      <label className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--color-accent)] cursor-pointer hover:underline">
                        <Upload className="h-3 w-3" />
                        Upload
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleImageFileUpload(e, (dataUrl) =>
                              onUpdateConfig((prev) => ({
                                ...prev,
                                hero: { ...prev.hero, backgroundImage: dataUrl },
                              }))
                            )
                          }
                        />
                      </label>
                    </div>
                    <img
                      src={config.hero.backgroundImage}
                      alt="Hero preview"
                      className="h-24 w-full rounded-lg object-cover border border-[var(--color-border)]"
                    />
                    <input
                      type="text"
                      value={config.hero.backgroundImage.startsWith('data:') ? '(Uploaded local photo)' : config.hero.backgroundImage}
                      onChange={(e) =>
                        onUpdateConfig((prev) => ({
                          ...prev,
                          hero: { ...prev.hero, backgroundImage: e.target.value },
                        }))
                      }
                      placeholder="https://... or ./images/my-photo.jpg"
                      className={inputCls}
                    />
                  </div>

                  {/* Venue Image */}
                  <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className={labelCls}>Venue Spotlight Photo</span>
                      <label className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--color-accent)] cursor-pointer hover:underline">
                        <Upload className="h-3 w-3" />
                        Upload
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleImageFileUpload(e, (dataUrl) =>
                              onUpdateConfig((prev) => ({
                                ...prev,
                                venue: { ...prev.venue, image: dataUrl },
                              }))
                            )
                          }
                        />
                      </label>
                    </div>
                    <img
                      src={config.venue.image}
                      alt="Venue preview"
                      className="h-24 w-full rounded-lg object-cover border border-[var(--color-border)]"
                    />
                    <input
                      type="text"
                      value={config.venue.image.startsWith('data:') ? '(Uploaded local photo)' : config.venue.image}
                      onChange={(e) =>
                        onUpdateConfig((prev) => ({
                          ...prev,
                          venue: { ...prev.venue, image: e.target.value },
                        }))
                      }
                      placeholder="https://... or ./images/venue.jpg"
                      className={inputCls}
                    />
                  </div>

                  {/* Gallery Manager */}
                  <div className="space-y-2.5">
                    <div className={labelCls}>Gallery Photos ({config.gallery.photos.length})</div>
                    <div className="space-y-2">
                      {config.gallery.photos.map((photo) => (
                        <div
                          key={photo.id}
                          className="flex items-center gap-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-2"
                        >
                          <img
                            src={photo.src}
                            alt={photo.alt}
                            className="h-12 w-12 rounded-lg object-cover shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <input
                              type="text"
                              value={photo.caption}
                              onChange={(e) =>
                                onUpdateConfig((prev) => ({
                                  ...prev,
                                  gallery: {
                                    ...prev.gallery,
                                    photos: prev.gallery.photos.map((p) =>
                                      p.id === photo.id ? { ...p, caption: e.target.value } : p
                                    ),
                                  },
                                }))
                              }
                              className="w-full bg-transparent text-xs text-[var(--color-ink)] focus:outline-none truncate"
                              placeholder="Caption..."
                            />
                            <div className="text-[10px] text-[var(--color-muted)] truncate">
                              {photo.src.startsWith('data:') ? 'Uploaded image' : photo.src}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateConfig((prev) => ({
                                ...prev,
                                gallery: {
                                  ...prev.gallery,
                                  photos: prev.gallery.photos.filter((p) => p.id !== photo.id),
                                },
                              }))
                            }
                            aria-label="Remove photo"
                            className="p-1.5 text-[var(--color-muted)] hover:text-red-500 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>

                    {/* Add Photo */}
                    <div className="rounded-xl border border-dashed border-[var(--color-border)] p-3 space-y-2">
                      <input
                        type="text"
                        value={newPhotoUrl}
                        onChange={(e) => setNewPhotoUrl(e.target.value)}
                        placeholder="Paste image URL (https://...)"
                        className={inputCls}
                      />
                      <input
                        type="text"
                        value={newPhotoCaption}
                        onChange={(e) => setNewPhotoCaption(e.target.value)}
                        placeholder="Photo caption (optional)"
                        className={inputCls}
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            if (!newPhotoUrl.trim()) return;
                            onUpdateConfig((prev) => ({
                              ...prev,
                              gallery: {
                                ...prev.gallery,
                                photos: [
                                  ...prev.gallery.photos,
                                  {
                                    id: `gal-${Date.now()}`,
                                    src: newPhotoUrl.trim(),
                                    alt: newPhotoCaption.trim() || 'Celebration gallery photo',
                                    caption: newPhotoCaption.trim(),
                                  },
                                ],
                              },
                            }));
                            setNewPhotoUrl('');
                            setNewPhotoCaption('');
                          }}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[var(--color-ink)] py-2 text-[11px] font-medium text-[var(--color-bg)] hover:bg-[var(--color-accent)] hover:text-white cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          Add URL
                        </button>
                        <label className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-alt)] py-2 text-[11px] font-medium text-[var(--color-ink)] hover:border-[var(--color-accent)] cursor-pointer">
                          <Upload className="h-3.5 w-3.5" />
                          Upload File
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              handleImageFileUpload(e, (dataUrl) =>
                                onUpdateConfig((prev) => ({
                                  ...prev,
                                  gallery: {
                                    ...prev.gallery,
                                    photos: [
                                      ...prev.gallery.photos,
                                      {
                                        id: `gal-${Date.now()}`,
                                        src: dataUrl,
                                        alt: newPhotoCaption.trim() || 'Uploaded celebration photo',
                                        caption: newPhotoCaption.trim() || 'A treasured moment',
                                      },
                                    ],
                                  },
                                }))
                              )
                            }
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'export' && (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4 space-y-3">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-ink)]">
                      Publish Permanently to Code
                    </h3>
                    <p className="text-xs leading-relaxed text-[var(--color-muted)]">
                      Export your customization as <code>event.ts</code> and replace{' '}
                      <code>src/config/event.ts</code> in this repository before deploying.
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          downloadTextFile('event.ts', exportConfigAsTs(config), 'text/typescript')
                        }
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--color-ink)] px-3 py-2.5 text-xs font-medium text-[var(--color-bg)] hover:bg-[var(--color-accent)] hover:text-white cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Download event.ts
                      </button>
                      <button
                        type="button"
                        onClick={handleCopyTs}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2.5 text-xs font-medium hover:border-[var(--color-accent)] cursor-pointer"
                      >
                        {copiedKey === 'ts' ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Copy
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4 space-y-3">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-ink)]">
                      Share Live Preview Link
                    </h3>
                    <p className="text-xs leading-relaxed text-[var(--color-muted)]">
                      Generate a self-contained link with your current names, venue, dates, and theme encoded in the URL hash.
                    </p>
                    <button
                      type="button"
                      onClick={handleCopyShareLink}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2.5 text-xs font-medium hover:border-[var(--color-accent)] cursor-pointer"
                    >
                      {copiedKey === 'share' ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                          Shareable Link Copied!
                        </>
                      ) : (
                        <>
                          <Link2 className="h-3.5 w-3.5 text-[var(--color-accent)]" />
                          Copy Shareable Preview URL
                        </>
                      )}
                    </button>
                  </div>

                  <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4 space-y-3">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-ink)]">
                      JSON Backup & Restore
                    </h3>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          downloadTextFile(
                            `${config.eventType}-invitation.json`,
                            JSON.stringify(config, null, 2),
                            'application/json'
                          )
                        }
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] py-2.5 text-xs font-medium hover:border-[var(--color-accent)] cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Export JSON
                      </button>
                      <label className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] py-2.5 text-xs font-medium hover:border-[var(--color-accent)] cursor-pointer">
                        <Upload className="h-3.5 w-3.5" />
                        Import JSON
                        <input
                          type="file"
                          accept="application/json"
                          className="hidden"
                          onChange={handleImportJson}
                        />
                      </label>
                    </div>
                    {importError && <p className="text-[11px] text-red-500">{importError}</p>}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between px-5 py-3.5 border-t border-[var(--color-border)] bg-[var(--color-surface-alt)]/50">
              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center gap-1.5 text-xs text-[var(--color-muted)] hover:text-[var(--color-ink)] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Preset
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full bg-[var(--color-ink)] px-5 py-2 text-xs font-medium uppercase tracking-[0.16em] text-[var(--color-bg)] hover:bg-[var(--color-accent)] hover:text-white cursor-pointer"
              >
                Done
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

