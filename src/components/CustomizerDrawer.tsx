import { useState, type ChangeEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Heart,
  Image as ImageIcon,
  Link2,
  MapPin,
  Palette,
  Plus,
  RotateCcw,
  Send,
  Share2,
  Sliders,
  Sparkles,
  Trash2,
  Type,
  Upload,
  X,
} from 'lucide-react';
import { THEME_PALETTES } from '../config/presets';
import type {
  EventConfig,
  EventType,
  ScheduleIcon,
  ThemeId,
} from '../types/event';
import {
  buildShareableUrl,
  downloadTextFile,
  exportConfigAsTs,
} from '../utils/configExport';
import {
  GOOGLE_APPS_SCRIPT_CODE,
  submitRsvpToDestinations,
} from '../utils/googleSheets';
import { loadSavedRsvps } from './RsvpSection';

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

type TabId = 'style' | 'hero' | 'story' | 'venue' | 'photos' | 'sheets' | 'publish';

const SCHEDULE_ICONS: ScheduleIcon[] = [
  'ceremony',
  'cocktail',
  'dinner',
  'toast',
  'cake',
  'music',
  'sparkle',
  'camera',
];

const inputCls =
  'w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-xs text-[var(--color-ink)] focus:border-[var(--color-accent)] focus:outline-none';
const labelCls =
  'block text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)] mb-1';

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
  const [showScriptCode, setShowScriptCode] = useState(false);
  const [testPingState, setTestPingState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [inviteRecipientInput, setInviteRecipientInput] = useState('');

  const markCopied = (key: string) => {
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 2400);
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

  const handleSendTestRsvp = async () => {
    if (!config.rsvp.googleSheetWebAppUrl.trim() && !config.rsvp.webhookUrl.trim()) {
      setTestPingState('error');
      return;
    }
    setTestPingState('sending');
    try {
      await submitRsvpToDestinations(
        config,
        {
          id: `test-${Date.now()}`,
          submittedAt: new Date().toISOString(),
          fullName: '[TEST] Studio Verification Guest',
          email: 'studio-test@example.com',
          phone: '+1 (555) 010-9999',
          attending: 'yes',
          guestCount: 2,
          mealPreference: config.rsvp.mealOptions[0] || 'Standard Menu',
          dietaryNotes: 'No allergies (Test Entry)',
          songRequest: 'September — Earth, Wind & Fire',
          message: 'Live connection verified from Invitation Studio!',
        },
        true
      );
      setTestPingState('sent');
      window.setTimeout(() => setTestPingState('idle'), 4000);
    } catch {
      setTestPingState('error');
    }
  };

  const handleExportLocalCsv = () => {
    const saved = loadSavedRsvps();
    const header = [
      'Submitted At',
      'Name',
      'Attending',
      'Party Count',
      'Phone',
      'Email',
      'Meal Preference',
      'Dietary Notes',
      'Song Request',
      'Message',
    ];
    const rows = saved.map((r) => [
      r.submittedAt,
      r.fullName,
      r.attending,
      String(r.guestCount),
      r.phone || '',
      r.email,
      r.mealPreference,
      r.dietaryNotes,
      r.songRequest,
      r.message,
    ]);
    const csv = [header, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    downloadTextFile('rsvp-backup.csv', csv, 'text/csv;charset=utf-8');
  };

  const buildCleanGuestUrl = (forGuestName?: string, includeEncodedConfig = false): string => {
    const base = `${window.location.origin}${window.location.pathname}`;
    const params = new URLSearchParams();
    if (forGuestName?.trim()) {
      params.set('guest', forGuestName.trim());
    }
    const query = params.toString() ? `?${params.toString()}` : '';
    if (includeEncodedConfig) {
      const { url } = buildShareableUrl(config);
      const hashPart = url.includes('#') ? url.slice(url.indexOf('#')) : '';
      return `${base}${query}${hashPart}`;
    }
    return `${base}${query}`;
  };

  const tabs: Array<{ id: TabId; label: string; icon: typeof Palette }> = [
    { id: 'style', label: 'Theme', icon: Palette },
    { id: 'hero', label: 'Names', icon: Type },
    { id: 'story', label: 'Timeline', icon: BookOpen },
    { id: 'venue', label: 'Venue', icon: MapPin },
    { id: 'photos', label: 'Photos', icon: ImageIcon },
    { id: 'sheets', label: 'Sheets', icon: FileSpreadsheet },
    { id: 'publish', label: 'Share', icon: Share2 },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            key="customizer-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs"
          />

          <motion.aside
            key="customizer-panel"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 320 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-lg bg-[var(--color-surface)] border-l border-[var(--color-border)] shadow-2xl flex flex-col"
            aria-label="Private Invitation Studio"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--color-border)]">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
                  <Sliders className="h-4 w-4" />
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-semibold text-[var(--color-ink)]">
                      Private Invitation Studio
                    </h2>
                    <span className="rounded-full bg-[var(--color-accent-soft)] px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-[var(--color-accent)]">
                      Hidden URL
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--color-muted)]">
                    Customize for Wedding or Birthday & connect Google Sheets
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Minimize studio panel"
                className="rounded-full p-2 text-[var(--color-muted)] hover:bg-[var(--color-surface-alt)] hover:text-[var(--color-ink)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* 7-Tab Bar */}
            <div className="grid grid-cols-7 border-b border-[var(--color-border)] bg-[var(--color-surface-alt)]/50 px-1 pt-1.5">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex flex-col items-center gap-1 py-2 text-[9px] font-semibold uppercase tracking-wider border-b-2 transition-colors cursor-pointer ${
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
              {/* ==================== TAB 1: THEME & SECTIONS ==================== */}
              {activeTab === 'style' && (
                <>
                  <div>
                    <label className={labelCls}>Occasion Preset</label>
                    <div className="grid grid-cols-3 gap-2 mt-1.5">
                      <button
                        type="button"
                        onClick={() => onSwitchPreset('kandyan-wedding')}
                        className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 px-2 text-[11px] font-medium transition-all cursor-pointer ${
                          config.eventType === 'kandyan-wedding'
                            ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)]/50 text-[var(--color-ink)]'
                            : 'border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-muted)]'
                        }`}
                      >
                        <Heart className="h-3 w-3 text-[var(--color-accent)] shrink-0" />
                        Kandyan
                      </button>
                      <button
                        type="button"
                        onClick={() => onSwitchPreset('wedding')}
                        className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 px-2 text-[11px] font-medium transition-all cursor-pointer ${
                          config.eventType === 'wedding'
                            ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)]/50 text-[var(--color-ink)]'
                            : 'border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-muted)]'
                        }`}
                      >
                        Western
                      </button>
                      <button
                        type="button"
                        onClick={() => onSwitchPreset('birthday')}
                        className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 px-2 text-[11px] font-medium transition-all cursor-pointer ${
                          config.eventType === 'birthday'
                            ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)]/50 text-[var(--color-ink)]'
                            : 'border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-muted)]'
                        }`}
                      >
                        <Sparkles className="h-3 w-3 text-[var(--color-accent)] shrink-0" />
                        Birthday
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className={labelCls}>Stationery Color Palette</label>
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

                  <div>
                    <label className={labelCls}>Enabled Invitation Cards</label>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      {(
                        [
                          ['envelope', '3D Envelope Intro'],
                          ['story', 'Story / Chapters'],
                          ['schedule', 'Event Itinerary'],
                          ['venue', 'Venue & Map'],
                          ['gallery', 'Photo Gallery'],
                          ['dressCode', 'Dress Code'],
                          ['registry', 'Registry / Wishes'],
                          ['faq', 'Guest Q&A'],
                          ['rsvp', 'RSVP Reply Card'],
                          ['music', 'Ambient Music'],
                        ] as const
                      ).map(([sectionKey, label]) => (
                        <label
                          key={sectionKey}
                          className="flex items-center justify-between rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-xs cursor-pointer"
                        >
                          <span className="text-[var(--color-ink)]">{label}</span>
                          <input
                            type="checkbox"
                            checked={config[sectionKey].enabled}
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
                      ))}
                    </div>
                  </div>

                  {config.music.enabled && (
                    <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3.5 space-y-2.5">
                      <div className="text-xs font-semibold text-[var(--color-ink)]">
                        Ambient Soundtrack
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className={labelCls}>Track Title</label>
                          <input
                            type="text"
                            value={config.music.trackTitle}
                            onChange={(e) =>
                              onUpdateConfig((prev) => ({
                                ...prev,
                                music: { ...prev.music, trackTitle: e.target.value },
                              }))
                            }
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Custom MP3 URL (Optional)</label>
                          <input
                            type="url"
                            value={config.music.audioUrl}
                            onChange={(e) =>
                              onUpdateConfig((prev) => ({
                                ...prev,
                                music: { ...prev.music, audioUrl: e.target.value },
                              }))
                            }
                            placeholder="Blank = built-in harp"
                            className={inputCls}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* ==================== TAB 2: HERO, ENVELOPE & NAMES ==================== */}
              {activeTab === 'hero' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className={labelCls}>Browser Tab Title</label>
                      <input
                        type="text"
                        value={config.meta.pageTitle}
                        onChange={(e) =>
                          onUpdateConfig((prev) => ({
                            ...prev,
                            meta: { ...prev.meta, pageTitle: e.target.value },
                          }))
                        }
                        className={inputCls}
                      />
                    </div>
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
                  </div>

                  <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3.5 space-y-3">
                    <div className="text-xs font-semibold text-[var(--color-ink)]">
                      Envelope Opening Card
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className={labelCls}>Envelope Headline</label>
                        <input
                          type="text"
                          value={config.envelope.headline}
                          onChange={(e) =>
                            onUpdateConfig((prev) => ({
                              ...prev,
                              envelope: { ...prev.envelope, headline: e.target.value },
                            }))
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Default Guest Greeting</label>
                        <input
                          type="text"
                          value={config.envelope.recipientDefault}
                          onChange={(e) =>
                            onUpdateConfig((prev) => ({
                              ...prev,
                              envelope: { ...prev.envelope, recipientDefault: e.target.value },
                            }))
                          }
                          className={inputCls}
                        />
                      </div>
                    </div>
                    <div>
                      <label className={labelCls}>Envelope Subline</label>
                      <input
                        type="text"
                        value={config.envelope.subline}
                        onChange={(e) =>
                          onUpdateConfig((prev) => ({
                            ...prev,
                            envelope: { ...prev.envelope, subline: e.target.value },
                          }))
                        }
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelCls}>Hero Eyebrow</label>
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
                        {config.eventType !== 'birthday' ? 'First Name' : 'Celebrant Name'}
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
                      <label className={labelCls}>Second Name</label>
                      <input
                        type="text"
                        value={config.hero.secondaryName}
                        onChange={(e) =>
                          onUpdateConfig((prev) => ({
                            ...prev,
                            hero: { ...prev.hero, secondaryName: e.target.value },
                          }))
                        }
                        placeholder="Empty for birthday"
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelCls}>Invitation Wording / Subtitle</label>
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
                      <label className={labelCls}>Event Start (Countdown)</label>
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
                      <label className={labelCls}>Event End (Calendar)</label>
                      <input
                        type="datetime-local"
                        value={config.hero.endDateISO.slice(0, 16)}
                        onChange={(e) => {
                          const val = e.target.value
                            ? `${e.target.value}:00`
                            : config.hero.endDateISO;
                          onUpdateConfig((prev) => ({
                            ...prev,
                            hero: { ...prev.hero, endDateISO: val },
                          }));
                        }}
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className={labelCls}>Display Date</label>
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
                    <div>
                      <label className={labelCls}>Display Time</label>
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
                  </div>

                  <div>
                    <label className={labelCls}>Short Destination Line</label>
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

                  <div className="grid grid-cols-12 gap-2.5">
                    <div className="col-span-8">
                      <label className={labelCls}>Epigraph Quote</label>
                      <input
                        type="text"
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
                    <div className="col-span-4">
                      <label className={labelCls}>Quote Author</label>
                      <input
                        type="text"
                        value={config.hero.quoteAuthor}
                        onChange={(e) =>
                          onUpdateConfig((prev) => ({
                            ...prev,
                            hero: { ...prev.hero, quoteAuthor: e.target.value },
                          }))
                        }
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[var(--color-border)] space-y-3">
                    <div className="text-xs font-semibold text-[var(--color-ink)]">
                      Footer & Concierge Contact
                    </div>
                    <div>
                      <label className={labelCls}>Closing Line</label>
                      <input
                        type="text"
                        value={config.footer.closingLine}
                        onChange={(e) =>
                          onUpdateConfig((prev) => ({
                            ...prev,
                            footer: { ...prev.footer, closingLine: e.target.value },
                          }))
                        }
                        className={inputCls}
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className={labelCls}>Hashtag</label>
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
                      <div>
                        <label className={labelCls}>Contact Email</label>
                        <input
                          type="email"
                          value={config.footer.contactEmail}
                          onChange={(e) =>
                            onUpdateConfig((prev) => ({
                              ...prev,
                              footer: { ...prev.footer, contactEmail: e.target.value },
                            }))
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Contact Phone</label>
                        <input
                          type="text"
                          value={config.footer.contactPhone}
                          onChange={(e) =>
                            onUpdateConfig((prev) => ({
                              ...prev,
                              footer: { ...prev.footer, contactPhone: e.target.value },
                            }))
                          }
                          className={inputCls}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ==================== TAB 3: STORY & ITINERARY ==================== */}
              {activeTab === 'story' && (
                <div className="space-y-6">
                  {/* Story Chapters */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[var(--color-ink)]">
                        Story / Milestone Chapters
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateConfig((prev) => ({
                            ...prev,
                            story: {
                              ...prev.story,
                              chapters: [
                                ...prev.story.chapters,
                                {
                                  id: `ch-${Date.now()}`,
                                  year: '2026',
                                  title: 'A New Chapter',
                                  description: 'Share a meaningful highlight or memory here.',
                                  image: prev.hero.backgroundImage,
                                  imageAlt: 'Celebration moment',
                                },
                              ],
                            },
                          }))
                        }
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--color-accent)] hover:underline cursor-pointer"
                      >
                        <Plus className="h-3 w-3" /> Add Chapter
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={config.story.title}
                        onChange={(e) =>
                          onUpdateConfig((prev) => ({
                            ...prev,
                            story: { ...prev.story, title: e.target.value },
                          }))
                        }
                        placeholder="Section title"
                        className={inputCls}
                      />
                      <input
                        type="text"
                        value={config.story.eyebrow}
                        onChange={(e) =>
                          onUpdateConfig((prev) => ({
                            ...prev,
                            story: { ...prev.story, eyebrow: e.target.value },
                          }))
                        }
                        placeholder="Eyebrow"
                        className={inputCls}
                      />
                    </div>

                    {config.story.chapters.map((ch) => (
                      <div
                        key={ch.id}
                        className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <input
                            type="text"
                            value={ch.year}
                            onChange={(e) =>
                              onUpdateConfig((prev) => ({
                                ...prev,
                                story: {
                                  ...prev.story,
                                  chapters: prev.story.chapters.map((c) =>
                                    c.id === ch.id ? { ...c, year: e.target.value } : c
                                  ),
                                },
                              }))
                            }
                            placeholder="Year / Label"
                            className="w-28 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-1 text-[11px]"
                          />
                          <input
                            type="text"
                            value={ch.title}
                            onChange={(e) =>
                              onUpdateConfig((prev) => ({
                                ...prev,
                                story: {
                                  ...prev.story,
                                  chapters: prev.story.chapters.map((c) =>
                                    c.id === ch.id ? { ...c, title: e.target.value } : c
                                  ),
                                },
                              }))
                            }
                            placeholder="Chapter title"
                            className="flex-1 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-1 text-xs font-medium"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateConfig((prev) => ({
                                ...prev,
                                story: {
                                  ...prev.story,
                                  chapters: prev.story.chapters.filter((c) => c.id !== ch.id),
                                },
                              }))
                            }
                            className="p-1 text-[var(--color-muted)] hover:text-red-500 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <textarea
                          rows={2}
                          value={ch.description}
                          onChange={(e) =>
                            onUpdateConfig((prev) => ({
                              ...prev,
                              story: {
                                ...prev.story,
                                chapters: prev.story.chapters.map((c) =>
                                  c.id === ch.id ? { ...c, description: e.target.value } : c
                                ),
                              },
                            }))
                          }
                          className={inputCls}
                        />
                        <div className="flex items-center gap-2">
                          <img
                            src={ch.image}
                            alt={ch.title}
                            className="h-9 w-9 rounded-md object-cover shrink-0 border border-[var(--color-border)]"
                          />
                          <input
                            type="text"
                            value={ch.image.startsWith('data:') ? '(Uploaded photo)' : ch.image}
                            onChange={(e) =>
                              onUpdateConfig((prev) => ({
                                ...prev,
                                story: {
                                  ...prev.story,
                                  chapters: prev.story.chapters.map((c) =>
                                    c.id === ch.id ? { ...c, image: e.target.value } : c
                                  ),
                                },
                              }))
                            }
                            placeholder="Image URL"
                            className={inputCls}
                          />
                          <label className="shrink-0 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-2 text-[10px] font-medium cursor-pointer hover:border-[var(--color-accent)]">
                            Upload
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) =>
                                handleImageFileUpload(e, (dataUrl) =>
                                  onUpdateConfig((prev) => ({
                                    ...prev,
                                    story: {
                                      ...prev.story,
                                      chapters: prev.story.chapters.map((c) =>
                                        c.id === ch.id ? { ...c, image: dataUrl } : c
                                      ),
                                    },
                                  }))
                                )
                              }
                            />
                          </label>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Schedule / Itinerary */}
                  <div className="pt-4 border-t border-[var(--color-border)] space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[var(--color-ink)]">
                        Order of Events / Itinerary
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateConfig((prev) => ({
                            ...prev,
                            schedule: {
                              ...prev.schedule,
                              items: [
                                ...prev.schedule.items,
                                {
                                  id: `sch-${Date.now()}`,
                                  time: '8:00 PM',
                                  title: 'Evening Celebration',
                                  location: 'Main Hall',
                                  description: 'Cocktails, music, and merriment.',
                                  icon: 'sparkle',
                                },
                              ],
                            },
                          }))
                        }
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--color-accent)] hover:underline cursor-pointer"
                      >
                        <Plus className="h-3 w-3" /> Add Event
                      </button>
                    </div>

                    {config.schedule.items.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3 space-y-2"
                      >
                        <div className="grid grid-cols-12 gap-2 items-center">
                          <input
                            type="text"
                            value={item.time}
                            onChange={(e) =>
                              onUpdateConfig((prev) => ({
                                ...prev,
                                schedule: {
                                  ...prev.schedule,
                                  items: prev.schedule.items.map((s) =>
                                    s.id === item.id ? { ...s, time: e.target.value } : s
                                  ),
                                },
                              }))
                            }
                            placeholder="4:30 PM"
                            className="col-span-3 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-1 text-[11px]"
                          />
                          <input
                            type="text"
                            value={item.title}
                            onChange={(e) =>
                              onUpdateConfig((prev) => ({
                                ...prev,
                                schedule: {
                                  ...prev.schedule,
                                  items: prev.schedule.items.map((s) =>
                                    s.id === item.id ? { ...s, title: e.target.value } : s
                                  ),
                                },
                              }))
                            }
                            placeholder="Event title"
                            className="col-span-5 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-1 text-xs font-medium"
                          />
                          <select
                            value={item.icon}
                            onChange={(e) =>
                              onUpdateConfig((prev) => ({
                                ...prev,
                                schedule: {
                                  ...prev.schedule,
                                  items: prev.schedule.items.map((s) =>
                                    s.id === item.id
                                      ? { ...s, icon: e.target.value as ScheduleIcon }
                                      : s
                                  ),
                                },
                              }))
                            }
                            className="col-span-3 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-1.5 py-1 text-[11px]"
                          >
                            {SCHEDULE_ICONS.map((ic) => (
                              <option key={ic} value={ic}>
                                {ic}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateConfig((prev) => ({
                                ...prev,
                                schedule: {
                                  ...prev.schedule,
                                  items: prev.schedule.items.filter((s) => s.id !== item.id),
                                },
                              }))
                            }
                            className="col-span-1 flex justify-end text-[var(--color-muted)] hover:text-red-500 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <div className="grid grid-cols-12 gap-2">
                          <input
                            type="text"
                            value={item.location}
                            onChange={(e) =>
                              onUpdateConfig((prev) => ({
                                ...prev,
                                schedule: {
                                  ...prev.schedule,
                                  items: prev.schedule.items.map((s) =>
                                    s.id === item.id ? { ...s, location: e.target.value } : s
                                  ),
                                },
                              }))
                            }
                            placeholder="Location"
                            className="col-span-4 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-1 text-[11px]"
                          />
                          <input
                            type="text"
                            value={item.description}
                            onChange={(e) =>
                              onUpdateConfig((prev) => ({
                                ...prev,
                                schedule: {
                                  ...prev.schedule,
                                  items: prev.schedule.items.map((s) =>
                                    s.id === item.id ? { ...s, description: e.target.value } : s
                                  ),
                                },
                              }))
                            }
                            placeholder="Short description"
                            className="col-span-8 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-1 text-[11px]"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ==================== TAB 4: VENUE, DRESS CODE & FAQ ==================== */}
              {activeTab === 'venue' && (
                <div className="space-y-5">
                  <div className="space-y-3">
                    <div className="text-xs font-semibold text-[var(--color-ink)]">
                      Venue & Directions
                    </div>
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
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className={labelCls}>Street Address</label>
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
                        <label className={labelCls}>City / Region</label>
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
                      <label className={labelCls}>Google Map Query</label>
                      <input
                        type="text"
                        value={config.venue.mapQuery}
                        onChange={(e) =>
                          onUpdateConfig((prev) => ({
                            ...prev,
                            venue: { ...prev.venue, mapQuery: e.target.value },
                          }))
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Venue Description</label>
                      <textarea
                        rows={2}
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
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className={labelCls}>Arrival / Parking</label>
                        <textarea
                          rows={2}
                          value={config.venue.parkingNote}
                          onChange={(e) =>
                            onUpdateConfig((prev) => ({
                              ...prev,
                              venue: { ...prev.venue, parkingNote: e.target.value },
                            }))
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Accommodations</label>
                        <textarea
                          rows={2}
                          value={config.venue.accommodationNote}
                          onChange={(e) =>
                            onUpdateConfig((prev) => ({
                              ...prev,
                              venue: { ...prev.venue, accommodationNote: e.target.value },
                            }))
                          }
                          className={inputCls}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Dress Code */}
                  <div className="pt-4 border-t border-[var(--color-border)] space-y-3">
                    <div className="text-xs font-semibold text-[var(--color-ink)]">
                      Dress Code & Color Swatches
                    </div>
                    <input
                      type="text"
                      value={config.dressCode.title}
                      onChange={(e) =>
                        onUpdateConfig((prev) => ({
                          ...prev,
                          dressCode: { ...prev.dressCode, title: e.target.value },
                        }))
                      }
                      placeholder="Dress Code Title"
                      className={inputCls}
                    />
                    <textarea
                      rows={2}
                      value={config.dressCode.description}
                      onChange={(e) =>
                        onUpdateConfig((prev) => ({
                          ...prev,
                          dressCode: { ...prev.dressCode, description: e.target.value },
                        }))
                      }
                      className={inputCls}
                    />
                    <div className="flex flex-wrap gap-2">
                      {config.dressCode.palette.map((sw, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-2 py-1"
                        >
                          <input
                            type="color"
                            value={sw.hex}
                            onChange={(e) =>
                              onUpdateConfig((prev) => ({
                                ...prev,
                                dressCode: {
                                  ...prev.dressCode,
                                  palette: prev.dressCode.palette.map((p, i) =>
                                    i === idx ? { ...p, hex: e.target.value } : p
                                  ),
                                },
                              }))
                            }
                            className="h-5 w-5 rounded cursor-pointer border-0 bg-transparent"
                          />
                          <input
                            type="text"
                            value={sw.name}
                            onChange={(e) =>
                              onUpdateConfig((prev) => ({
                                ...prev,
                                dressCode: {
                                  ...prev.dressCode,
                                  palette: prev.dressCode.palette.map((p, i) =>
                                    i === idx ? { ...p, name: e.target.value } : p
                                  ),
                                },
                              }))
                            }
                            className="w-20 bg-transparent text-[11px] focus:outline-none"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* FAQs */}
                  <div className="pt-4 border-t border-[var(--color-border)] space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[var(--color-ink)]">
                        Guest FAQs
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateConfig((prev) => ({
                            ...prev,
                            faq: {
                              ...prev.faq,
                              items: [
                                ...prev.faq.items,
                                {
                                  id: `faq-${Date.now()}`,
                                  question: 'New Question?',
                                  answer: 'Helpful details for your guests.',
                                },
                              ],
                            },
                          }))
                        }
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--color-accent)] hover:underline cursor-pointer"
                      >
                        <Plus className="h-3 w-3" /> Add Q&A
                      </button>
                    </div>
                    {config.faq.items.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-2.5 space-y-1.5"
                      >
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={item.question}
                            onChange={(e) =>
                              onUpdateConfig((prev) => ({
                                ...prev,
                                faq: {
                                  ...prev.faq,
                                  items: prev.faq.items.map((f) =>
                                    f.id === item.id ? { ...f, question: e.target.value } : f
                                  ),
                                },
                              }))
                            }
                            className="flex-1 bg-transparent text-xs font-medium focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateConfig((prev) => ({
                                ...prev,
                                faq: {
                                  ...prev.faq,
                                  items: prev.faq.items.filter((f) => f.id !== item.id),
                                },
                              }))
                            }
                            className="text-[var(--color-muted)] hover:text-red-500 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <textarea
                          rows={2}
                          value={item.answer}
                          onChange={(e) =>
                            onUpdateConfig((prev) => ({
                              ...prev,
                              faq: {
                                ...prev.faq,
                                items: prev.faq.items.map((f) =>
                                  f.id === item.id ? { ...f, answer: e.target.value } : f
                                ),
                              },
                            }))
                          }
                          className={inputCls}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ==================== TAB 5: PHOTOS ==================== */}
              {activeTab === 'photos' && (
                <div className="space-y-5">
                  <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className={labelCls}>Hero Portrait</span>
                      <label className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--color-accent)] cursor-pointer hover:underline">
                        <Upload className="h-3 w-3" /> Upload Photo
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
                      value={
                        config.hero.backgroundImage.startsWith('data:')
                          ? '(Uploaded local photo)'
                          : config.hero.backgroundImage
                      }
                      onChange={(e) =>
                        onUpdateConfig((prev) => ({
                          ...prev,
                          hero: { ...prev.hero, backgroundImage: e.target.value },
                        }))
                      }
                      placeholder="https://... or ./images/photo.jpg"
                      className={inputCls}
                    />
                  </div>

                  <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className={labelCls}>Venue Arched Portrait</span>
                      <label className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--color-accent)] cursor-pointer hover:underline">
                        <Upload className="h-3 w-3" /> Upload Photo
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
                      value={
                        config.venue.image.startsWith('data:')
                          ? '(Uploaded local photo)'
                          : config.venue.image
                      }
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

                  <div className="space-y-2.5">
                    <div className={labelCls}>Gallery Moments ({config.gallery.photos.length})</div>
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
                                    alt: newPhotoCaption.trim() || 'Celebration moment',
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
                          <Plus className="h-3.5 w-3.5" /> Add URL
                        </button>
                        <label className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-alt)] py-2 text-[11px] font-medium text-[var(--color-ink)] hover:border-[var(--color-accent)] cursor-pointer">
                          <Upload className="h-3.5 w-3.5" /> Upload File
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
                                        alt: newPhotoCaption.trim() || 'Celebration moment',
                                        caption: newPhotoCaption.trim() || 'A cherished moment',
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

              {/* ==================== TAB 6: GOOGLE SHEETS LIVE RSVP ==================== */}
              {activeTab === 'sheets' && (
                <div className="space-y-4">
                  {/* Live Google Sheets Connection Card */}
                  <div className="rounded-2xl border border-[var(--color-accent)]/40 bg-[var(--color-accent-soft)]/25 p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-ink)]">
                          Google Sheets Live RSVP Sync
                        </h3>
                        <p className="mt-1 text-[11px] leading-relaxed text-[var(--color-muted)]">
                          Every guest confirmation lands directly in your Google Sheet (with an auto-calculated Summary Dashboard tab) ready to share with your client.
                        </p>
                      </div>
                      <FileSpreadsheet className="h-5 w-5 text-[var(--color-accent)] shrink-0" />
                    </div>

                    {/* Step-by-step quick setup */}
                    <ol className="text-[11px] text-[var(--color-muted)] space-y-1 list-decimal list-inside bg-[var(--color-surface)]/80 rounded-xl p-3 border border-[var(--color-border)]">
                      <li>Create a blank Google Sheet for your client.</li>
                      <li>
                        Click <strong>Extensions → Apps Script</strong>, paste our receiver script, and click <strong>Save</strong>.
                      </li>
                      <li>
                        Click <strong>Deploy → New deployment → Web app</strong> (Execute as: <em>Me</em>, Access: <em>Anyone</em>) and copy the <code>/exec</code> URL below.
                      </li>
                      <li>
                        Share the Google Sheet itself (<em>Anyone with link can View</em>) with your client!
                      </li>
                    </ol>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          await navigator.clipboard.writeText(GOOGLE_APPS_SCRIPT_CODE);
                          markCopied('gs-script');
                        }}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--color-ink)] px-3 py-2.5 text-xs font-medium text-[var(--color-bg)] hover:bg-[var(--color-accent)] hover:text-white cursor-pointer"
                      >
                        {copiedKey === 'gs-script' ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                            Apps Script Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Copy Google Apps Script
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowScriptCode((s) => !s)}
                        className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5 text-xs font-medium hover:border-[var(--color-accent)] cursor-pointer"
                      >
                        {showScriptCode ? 'Hide Code' : 'View Code'}
                      </button>
                    </div>

                    {showScriptCode && (
                      <pre className="max-h-44 overflow-auto rounded-xl bg-[#181512] p-3 text-[10px] text-[#f5efe6] leading-relaxed">
                        {GOOGLE_APPS_SCRIPT_CODE}
                      </pre>
                    )}

                    {/* 1. Web App Endpoint URL */}
                    <div>
                      <label className={labelCls}>
                        1. Google Apps Script Web App URL (Receives RSVPs)
                      </label>
                      <input
                        type="url"
                        value={config.rsvp.googleSheetWebAppUrl}
                        onChange={(e) =>
                          onUpdateConfig((prev) => ({
                            ...prev,
                            rsvp: { ...prev.rsvp, googleSheetWebAppUrl: e.target.value },
                          }))
                        }
                        placeholder="https://script.google.com/macros/s/.../exec"
                        className={inputCls}
                      />
                    </div>

                    {/* 2. Client Shareable Google Sheet URL */}
                    <div>
                      <label className={labelCls}>
                        2. Client Google Sheet Link (Shareable View Link for Client)
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="url"
                          value={config.rsvp.googleSheetViewUrl}
                          onChange={(e) =>
                            onUpdateConfig((prev) => ({
                              ...prev,
                              rsvp: { ...prev.rsvp, googleSheetViewUrl: e.target.value },
                            }))
                          }
                          placeholder="https://docs.google.com/spreadsheets/d/..."
                          className={inputCls}
                        />
                        {config.rsvp.googleSheetViewUrl.trim() && (
                          <>
                            <button
                              type="button"
                              onClick={async () => {
                                await navigator.clipboard.writeText(
                                  config.rsvp.googleSheetViewUrl.trim()
                                );
                                markCopied('sheet-link');
                              }}
                              title="Copy Google Sheet link for client"
                              className="shrink-0 inline-flex items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 hover:border-[var(--color-accent)] cursor-pointer"
                            >
                              {copiedKey === 'sheet-link' ? (
                                <Check className="h-3.5 w-3.5 text-emerald-600" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                            </button>
                            <a
                              href={config.rsvp.googleSheetViewUrl.trim()}
                              target="_blank"
                              rel="noreferrer"
                              title="Open Client Google Sheet"
                              className="shrink-0 inline-flex items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 hover:border-[var(--color-accent)]"
                            >
                              <ExternalLink className="h-3.5 w-3.5 text-[var(--color-accent)]" />
                            </a>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Test Connection Button */}
                    <button
                      type="button"
                      onClick={handleSendTestRsvp}
                      disabled={testPingState === 'sending'}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--color-accent)] bg-[var(--color-surface)] py-2.5 text-xs font-semibold text-[var(--color-accent)] hover:bg-[var(--color-accent)] hover:text-white transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <Send className="h-3.5 w-3.5" />
                      {testPingState === 'sending'
                        ? 'Sending Sample Row to Google Sheet...'
                        : testPingState === 'sent'
                          ? 'Test Row Sent! Check Your Google Sheet'
                          : 'Send Test RSVP Row to Google Sheet'}
                    </button>
                    {testPingState === 'error' && (
                      <p className="text-[11px] text-red-500">
                        Paste your Google Apps Script Web App URL above first, then click Test.
                      </p>
                    )}
                  </div>

                  {/* RSVP Form Field Customization */}
                  <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4 space-y-3">
                    <div className="text-xs font-semibold text-[var(--color-ink)]">
                      RSVP Form Fields & Menu Options
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className={labelCls}>Reply Deadline</label>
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
                        <label className={labelCls}>Max Party Size</label>
                        <input
                          type="number"
                          min={1}
                          max={15}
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

                    <div className="grid grid-cols-2 gap-2">
                      <label className="flex items-center justify-between rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-xs cursor-pointer">
                        <span>Ask Phone / WhatsApp</span>
                        <input
                          type="checkbox"
                          checked={config.rsvp.askPhone}
                          onChange={(e) =>
                            onUpdateConfig((prev) => ({
                              ...prev,
                              rsvp: { ...prev.rsvp, askPhone: e.target.checked },
                            }))
                          }
                          className="accent-[var(--color-accent)]"
                        />
                      </label>
                      <label className="flex items-center justify-between rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-xs cursor-pointer">
                        <span>Ask Song Request</span>
                        <input
                          type="checkbox"
                          checked={config.rsvp.askSongRequest}
                          onChange={(e) =>
                            onUpdateConfig((prev) => ({
                              ...prev,
                              rsvp: { ...prev.rsvp, askSongRequest: e.target.checked },
                            }))
                          }
                          className="accent-[var(--color-accent)]"
                        />
                      </label>
                    </div>

                    <div>
                      <label className={labelCls}>
                        Menu / Entrée Options (One per line — leave empty to hide)
                      </label>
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

                    <div>
                      <label className={labelCls}>Confirmation Message</label>
                      <textarea
                        rows={2}
                        value={config.rsvp.confirmationMessage}
                        onChange={(e) =>
                          onUpdateConfig((prev) => ({
                            ...prev,
                            rsvp: { ...prev.rsvp, confirmationMessage: e.target.value },
                          }))
                        }
                        className={inputCls}
                      />
                    </div>

                    <div className="pt-2 border-t border-[var(--color-border)] flex items-center justify-between">
                      <span className="text-[11px] text-[var(--color-muted)]">
                        Browser Backup RSVPs ({loadSavedRsvps().length})
                      </span>
                      <button
                        type="button"
                        onClick={handleExportLocalCsv}
                        className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--color-accent)] hover:underline cursor-pointer"
                      >
                        <Download className="h-3 w-3" /> Export Local CSV
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* ==================== TAB 7: PUBLISH & CLIENT DELIVERY ==================== */}
              {activeTab === 'publish' && (
                <div className="space-y-4">
                  {/* 1. Production Code Export */}
                  <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4 space-y-3">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-ink)]">
                      1. Deploy Client Site (Recommended for Clients)
                    </h3>
                    <p className="text-xs leading-relaxed text-[var(--color-muted)]">
                      Download <code>event.ts</code>, drop it into <code>src/config/event.ts</code>, and deploy to Vercel / Netlify / Cloudflare Pages. Guests visiting <code>/</code> will see ONLY the pure luxury invitation.
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          downloadTextFile('event.ts', exportConfigAsTs(config), 'text/typescript')
                        }
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--color-ink)] px-3 py-2.5 text-xs font-medium text-[var(--color-bg)] hover:bg-[var(--color-accent)] hover:text-white cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5" /> Download event.ts
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await navigator.clipboard.writeText(exportConfigAsTs(config));
                          markCopied('ts');
                        }}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2.5 text-xs font-medium hover:border-[var(--color-accent)] cursor-pointer"
                      >
                        {copiedKey === 'ts' ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-600" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" /> Copy Code
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* 2. Personalized Guest Link Generator */}
                  <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4 space-y-3">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-ink)]">
                      2. Personalized Guest Link Generator
                    </h3>
                    <p className="text-xs leading-relaxed text-[var(--color-muted)]">
                      Address the envelope & hero directly to a specific guest or family (e.g. for WhatsApp invitations).
                    </p>
                    <input
                      type="text"
                      value={inviteRecipientInput || guestName}
                      onChange={(e) => {
                        setInviteRecipientInput(e.target.value);
                        onGuestNameChange(e.target.value);
                      }}
                      placeholder="e.g. Priya & Aarav Sharma"
                      className={inputCls}
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          const url = buildCleanGuestUrl(inviteRecipientInput || guestName, false);
                          await navigator.clipboard.writeText(url);
                          markCopied('clean-guest');
                        }}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5 text-[11px] font-medium hover:border-[var(--color-accent)] cursor-pointer"
                      >
                        {copiedKey === 'clean-guest' ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-600" /> Copied!
                          </>
                        ) : (
                          <>
                            <Link2 className="h-3.5 w-3.5 text-[var(--color-accent)]" /> Clean URL
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          const url = buildCleanGuestUrl(inviteRecipientInput || guestName, true);
                          await navigator.clipboard.writeText(url);
                          markCopied('instant-share');
                        }}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5 text-[11px] font-medium hover:border-[var(--color-accent)] cursor-pointer"
                      >
                        {copiedKey === 'instant-share' ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-600" /> Preview Copied!
                          </>
                        ) : (
                          <>
                            <Share2 className="h-3.5 w-3.5 text-[var(--color-accent)]" /> Instant Preview Link
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* 3. Multi-Client JSON Save/Load */}
                  <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4 space-y-3">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-ink)]">
                      3. Save / Load Client Project File (.json)
                    </h3>
                    <p className="text-xs text-[var(--color-muted)]">
                      Keep a `.json` file per client so you can reload and update any client's invitation anytime.
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          downloadTextFile(
                            `${config.hero.primaryName.toLowerCase().replace(/\s+/g, '-')}-invitation.json`,
                            JSON.stringify(config, null, 2),
                            'application/json'
                          )
                        }
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] py-2.5 text-xs font-medium hover:border-[var(--color-accent)] cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5" /> Save Client JSON
                      </button>
                      <label className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] py-2.5 text-xs font-medium hover:border-[var(--color-accent)] cursor-pointer">
                        <Upload className="h-3.5 w-3.5" /> Load Client JSON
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

            {/* Studio Footer */}
            <div className="flex items-center justify-between px-5 py-3.5 border-t border-[var(--color-border)] bg-[var(--color-surface-alt)]/50">
              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center gap-1.5 text-xs text-[var(--color-muted)] hover:text-[var(--color-ink)] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset Preset
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full bg-[var(--color-ink)] px-5 py-2 text-xs font-medium uppercase tracking-[0.16em] text-[var(--color-bg)] hover:bg-[var(--color-accent)] hover:text-white cursor-pointer"
              >
                Inspect Canvas
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
