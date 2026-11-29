import { useEffect, useState, type ChangeEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BarChart3,
  BookOpen,
  Check,
  CloudUpload,
  Copy,
  Download,
  ExternalLink,
  Heart,
  Image as ImageIcon,
  Link2,
  MapPin,
  MessageCircle,
  Palette,
  Plus,
  RefreshCw,
  RotateCcw,
  Share2,
  ShieldCheck,
  Sliders,
  Sparkles,
  Trash2,
  Type,
  Upload,
  X,
} from 'lucide-react';
import { THEME_PALETTES, getThemePalette, normalizeThemeId } from '../config/presets';
import { resolveThemeArtwork } from '../config/themeArtworks';
import { DESIGN_TEMPLATE_STARTERS } from '../config/designTemplates';
import type {
  EventConfig,
  EventType,
  IntroStyle,
  LayoutVariant,
  ParticleStyle,
  ScheduleIcon,
  TemplateStyleCategory,
  ThemeId,
} from '../types/event';
import {
  buildShareableUrl,
  downloadTextFile,
  exportConfigAsTs,
} from '../utils/configExport';
import {
  buildWhatsappRsvpUrl,
  isDemoWhatsappNumber,
  openWhatsappUrl,
} from '../utils/whatsappRsvp';
import { ambientAudio, isWebpageAudioUrl } from '../utils/ambientAudio';
import {
  DEFAULT_CLIENT_PERMISSIONS,
  type CloudRemoteState,
} from '../hooks/useEventConfig';
import {
  SUPABASE_SETUP_SQL,
  buildClientPortalUrl,
  buildInvitationLiveUrl,
  deleteLiveInvitation,
  listLiveInvitations,
  loadSavedPasscode,
  migrateConfigDataUrlsToSupabase,
  normalizeEventSlug,
  saveLiveInvitation,
  savePasscode,
  uploadMediaToSupabase,
  type InvitationSummary,
} from '../utils/supabaseClient';
import { loadSavedRsvps } from './RsvpSection';
import { LiveDashboardTab } from './LiveDashboardTab';

interface CustomizerDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  config: EventConfig;
  eventSlug: string;
  remoteState: CloudRemoteState;
  onSwitchSlug: (slug: string) => Promise<void>;
  onCloudSaved: (savedConfig: EventConfig, savedSlug: string, updatedAt?: string) => void;
  onDiscardDraft: () => Promise<void>;
  guestName: string;
  onGuestNameChange: (name: string) => void;
  onUpdateConfig: (updater: (prev: EventConfig) => EventConfig) => void;
  onSwitchPreset: (type: EventType) => void;
  onSetTheme: (themeId: ThemeId) => void;
  onReset: () => void;
  embedded?: boolean;
  externalPasscode?: string;
  onExternalPasscodeChange?: (next: string) => void;
  externalClientPin?: string;
  onExternalClientPinChange?: (next: string) => void;
  sessionAuthenticated?: boolean;
}

type TabId =
  | 'style'
  | 'hero'
  | 'story'
  | 'venue'
  | 'photos'
  | 'whatsapp'
  | 'live'
  | 'publish';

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
  eventSlug,
  remoteState,
  onSwitchSlug,
  onCloudSaved,
  onDiscardDraft,
  guestName,
  onGuestNameChange,
  onUpdateConfig,
  onSwitchPreset,
  onSetTheme,
  onReset,
  embedded = false,
  externalPasscode,
  onExternalPasscodeChange,
  externalClientPin,
  onExternalClientPinChange,
  sessionAuthenticated = false,
}: CustomizerDrawerProps) {
  const [activeTab, setActiveTab] = useState<TabId>('style');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [importError, setImportError] = useState('');
  const [newPhotoUrl, setNewPhotoUrl] = useState('');
  const [newPhotoCaption, setNewPhotoCaption] = useState('');
  const [inviteRecipientInput, setInviteRecipientInput] = useState('');

  const [targetSlugInput, setTargetSlugInput] = useState(eventSlug);
  const [internalPasscode, setInternalPasscode] = useState(loadSavedPasscode);
  const [internalClientPin, setInternalClientPin] = useState('');
  const studioPasscode = externalPasscode !== undefined ? externalPasscode : internalPasscode;
  const clientPasscodeInput =
    externalClientPin !== undefined ? externalClientPin : internalClientPin;

  const setClientPasscodeInput = (next: string) => {
    if (onExternalClientPinChange) {
      onExternalClientPinChange(next);
    } else {
      setInternalClientPin(next);
    }
  };
  const [themeCategoryFilter, setThemeCategoryFilter] = useState<
    'all' | 'birthday' | TemplateStyleCategory
  >('all');
  const [themeTierFilter, setThemeTierFilter] = useState<'all' | 'essential' | 'signature'>('all');
  const [themeSearchQuery, setThemeSearchQuery] = useState('');
  const [savingLive, setSavingLive] = useState(false);
  const [saveStatus, setSaveStatus] = useState('');
  const [saveError, setSaveError] = useState('');
  const [savedLiveUrl, setSavedLiveUrl] = useState('');
  const [liveList, setLiveList] = useState<InvitationSummary[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [showSetupGuide, setShowSetupGuide] = useState(false);

  useEffect(() => {
    setTargetSlugInput(eventSlug);
  }, [eventSlug]);

  const refreshLiveList = async () => {
    setLoadingList(true);
    const res = await listLiveInvitations(studioPasscode);
    if (res.configured) {
      setLiveList(res.invitations);
      const activeMatch = res.invitations.find((item) => item.slug === eventSlug);
      if (activeMatch && typeof activeMatch.clientPasscode === 'string' && !clientPasscodeInput) {
        setClientPasscodeInput(activeMatch.clientPasscode);
      }
    }
    setLoadingList(false);
  };

  useEffect(() => {
    if (isOpen && activeTab === 'publish') {
      void refreshLiveList();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, activeTab, eventSlug]);

  const updatePasscode = (next: string) => {
    if (onExternalPasscodeChange) {
      onExternalPasscodeChange(next);
    } else {
      setInternalPasscode(next);
      savePasscode(next);
    }
  };

  const generateClientPin = () => {
    const cleanPrefix = normalizeEventSlug(targetSlugInput || eventSlug)
      .replace(/[^a-z0-9]/g, '')
      .slice(0, 4)
      .toUpperCase();
    const rand = Math.floor(1000 + Math.random() * 9000);
    setClientPasscodeInput(`${cleanPrefix || 'WED'}${rand}`);
  };

  const handleSaveLive = async () => {
    setSaveError('');
    setSavedLiveUrl('');
    const normalizedSlug = normalizeEventSlug(targetSlugInput || eventSlug);
    if (!sessionAuthenticated && !studioPasscode.trim()) {
      setSaveError('Sign in or enter your Super Admin Passcode first.');
      return;
    }

    setSavingLive(true);
    setSaveStatus('Checking media uploads...');
    try {
      const { cleanedConfig, uploadedCount } = await migrateConfigDataUrlsToSupabase(
        config,
        normalizedSlug,
        studioPasscode,
        (msg) => setSaveStatus(msg)
      );

      setSaveStatus('Saving live invitation & client portal settings to Supabase...');
      const result = await saveLiveInvitation(
        normalizedSlug,
        cleanedConfig,
        studioPasscode,
        undefined,
        clientPasscodeInput
      );

      onCloudSaved(cleanedConfig, result.slug, result.updatedAt);
      setTargetSlugInput(result.slug);
      const liveUrl = buildInvitationLiveUrl(result.slug);
      setSavedLiveUrl(liveUrl);
      setSaveStatus(
        `Saved live to Supabase!${
          uploadedCount > 0 ? ` (${uploadedCount} file(s) uploaded to Storage)` : ''
        }${
          result.schemaMigrationRecommended
            ? ' Tip: Run updated supabase/schema.sql in Supabase SQL Editor.'
            : ' Every phone & browser now sees this update immediately.'
        }`
      );
      void refreshLiveList();
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : 'Failed to save invitation to Supabase.'
      );
      setSaveStatus('');
    } finally {
      setSavingLive(false);
    }
  };

  const handleSwitchTargetSlug = async (slugToOpen: string) => {
    setSaveError('');
    setSaveStatus('');
    const clean = normalizeEventSlug(slugToOpen);
    setTargetSlugInput(clean);
    await onSwitchSlug(clean);
  };

  const handleDeleteSlug = async (slugToDelete: string) => {
    if (!sessionAuthenticated && !studioPasscode.trim()) {
      setSaveError('Super Admin authentication is required to delete a cloud invitation.');
      return;
    }
    setSaveError('');
    try {
      await deleteLiveInvitation(slugToDelete, studioPasscode);
      if (eventSlug === slugToDelete) {
        await handleSwitchTargetSlug('main');
      }
      await refreshLiveList();
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Failed to delete invitation.');
    }
  };

  const markCopied = (key: string) => {
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 2400);
  };

  const readOrUploadMediaFile = async (
    file: File,
    onResult: (urlOrDataUrl: string) => void
  ) => {
    const canCloudUpload =
      (sessionAuthenticated || studioPasscode.trim().length > 0) &&
      remoteState.status !== 'local-only' &&
      remoteState.status !== 'unconfigured';

    if (canCloudUpload) {
      try {
        const activeSlug = normalizeEventSlug(targetSlugInput || eventSlug);
        const publicUrl = await uploadMediaToSupabase(file, activeSlug, studioPasscode);
        onResult(publicUrl);
        return;
      } catch {
        // Fall back cleanly to browser Data URL so editing stays uninterrupted
      }
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onResult(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleImageFileUpload = (
    e: ChangeEvent<HTMLInputElement>,
    onResult: (dataUrl: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    void readOrUploadMediaFile(file, onResult);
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
    if (eventSlug && eventSlug !== 'main') {
      params.set('event', eventSlug);
    }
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
    { id: 'whatsapp', label: 'RSVP', icon: MessageCircle },
    { id: 'live', label: 'Live', icon: BarChart3 },
    { id: 'publish', label: 'Share', icon: Share2 },
  ];

  const panelContent = (
    <div
      className={
        embedded
          ? 'h-full w-full flex flex-col bg-[var(--color-surface)]'
          : 'fixed right-0 top-0 bottom-0 z-50 w-full max-w-lg bg-[var(--color-surface)] border-l border-[var(--color-border)] shadow-2xl flex flex-col'
      }
      aria-label="Super Admin Invitation Studio"
    >
      {!embedded && (
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--color-border)]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
              <Sliders className="h-4 w-4" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold text-[var(--color-ink)]">
                  Super Admin Studio
                </h2>
                <span className="rounded-full bg-[var(--color-accent-soft)] px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-[var(--color-accent)]">
                  Designer Mode
                </span>
              </div>
              <p className="text-[11px] text-[var(--color-muted)]">
                Customize for Wedding or Birthday &amp; configure WhatsApp RSVP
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
      )}

            {/* 8-Tab Bar */}
            <div className="grid grid-cols-8 border-b border-[var(--color-border)] bg-[var(--color-surface-alt)]/50 px-1 pt-1.5">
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
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <label className={labelCls} style={{ marginBottom: 0 }}>
                        Invitation Templates ({Object.keys(THEME_PALETTES).length} Exact Designs)
                      </label>
                      <div className="flex items-center gap-1">
                        {(
                          [
                            { id: 'all', label: 'All 60' },
                            { id: 'essential', label: 'Essential 53' },
                            { id: 'signature', label: 'Signature 7' },
                          ] as const
                        ).map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => setThemeTierFilter(t.id)}
                            className={`rounded-md px-2 py-0.5 text-[9px] font-semibold border cursor-pointer ${
                              themeTierFilter === t.id
                                ? 'border-[var(--color-ink)] bg-[var(--color-ink)] text-[var(--color-bg)]'
                                : 'border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-muted)]'
                            }`}
                          >
                            {t.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Search Bar */}
                    <input
                      type="search"
                      value={themeSearchQuery}
                      onChange={(e) => setThemeSearchQuery(e.target.value)}
                      placeholder="Search 60 templates (e.g. Nilame, Seal, Nikah, Mandapam, Wings, Pop-Up)..."
                      className={`${inputCls} mb-2`}
                    />

                    {/* Exact invitation.lk Style Category Filter */}
                    <div className="flex flex-wrap gap-1.5 mb-2.5">
                      {(
                        [
                          { id: 'all', label: 'All Styles (60)' },
                          { id: 'traditional', label: 'Traditional (7)' },
                          { id: 'seal-envelope', label: 'Seal & Envelope (24)' },
                          { id: 'floral', label: 'Floral (3)' },
                          { id: 'modern', label: 'Modern (12)' },
                          { id: 'hindu-tamil', label: 'Hindu & Tamil (6)' },
                          { id: 'islamic', label: 'Islamic (6)' },
                          { id: 'church', label: 'Church (2)' },
                          { id: 'birthday', label: 'Birthday (1)' },
                        ] as const
                      ).map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setThemeCategoryFilter(cat.id)}
                          className={`rounded-full px-2.5 py-1 text-[10px] font-semibold border transition-colors cursor-pointer ${
                            themeCategoryFilter === cat.id
                              ? 'border-[var(--color-accent)] bg-[var(--color-accent)] text-white'
                              : 'border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-muted)] hover:text-[var(--color-ink)]'
                          }`}
                        >
                          {cat.label}
                        </button>
                      ))}
                    </div>

                    <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                      {Object.values(THEME_PALETTES)
                        .sort((a, b) => a.order - b.order)
                        .filter((p) => {
                          if (themeTierFilter !== 'all' && p.tier !== themeTierFilter) return false;
                          if (themeCategoryFilter === 'birthday') {
                            if (p.eventCategory !== 'birthday') return false;
                          } else if (
                            themeCategoryFilter !== 'all' &&
                            p.styleCategory !== themeCategoryFilter
                          ) {
                            return false;
                          }
                          if (themeSearchQuery.trim()) {
                            const q = themeSearchQuery.trim().toLowerCase();
                            return (
                              p.name.toLowerCase().includes(q) ||
                              p.description.toLowerCase().includes(q) ||
                              p.id.toLowerCase().includes(q) ||
                              p.styleCategory.toLowerCase().includes(q)
                            );
                          }
                          return true;
                        })
                        .map((palette) => {
                          const selected = normalizeThemeId(config.themeId) === palette.id;
                          const thumbArtwork = resolveThemeArtwork({
                            themeId: palette.id,
                            layoutVariant: palette.layoutVariant,
                          });
                          return (
                            <button
                              key={palette.id}
                              type="button"
                              onClick={() => onSetTheme(palette.id)}
                              className={`w-full flex items-center justify-between gap-3 rounded-xl border p-3 text-left transition-all cursor-pointer ${
                                selected
                                  ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)]/40 shadow-xs'
                                  : 'border-[var(--color-border)] bg-[var(--color-bg)] hover:border-[var(--color-accent)]/50'
                              }`}
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <span
                                  className="relative h-12 w-9 shrink-0 rounded-md border border-black/15 bg-cover bg-center shadow-xs flex items-center justify-center"
                                  style={{
                                    backgroundColor: palette.vars['--color-envelope'],
                                    backgroundImage: thumbArtwork.heroTextureUrl
                                      ? `url(${thumbArtwork.heroTextureUrl})`
                                      : `url(${thumbArtwork.cardTextureUrl})`,
                                  }}
                                >
                                  <img
                                    src={thumbArtwork.waxSealUrl}
                                    alt=""
                                    className="h-5 w-5 object-contain drop-shadow-xs"
                                  />
                                </span>
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className="text-[10px] font-mono text-[var(--color-muted)]">
                                      #{String(palette.order).padStart(2, '0')}
                                    </span>
                                    <span className="text-xs font-semibold text-[var(--color-ink)]">
                                      {palette.name}
                                    </span>
                                    {palette.tier === 'signature' && (
                                      <span className="rounded-full bg-amber-100 border border-amber-300 px-1.5 py-0.5 text-[9px] font-semibold text-amber-900">
                                        Signature
                                      </span>
                                    )}
                                    {palette.hasCoverPage && (
                                      <span className="rounded-full bg-[var(--color-surface)] border border-[var(--color-border)] px-1.5 py-0.5 text-[9px] font-medium text-[var(--color-muted)]">
                                        Cover
                                      </span>
                                    )}
                                  </div>
                                  <div className="mt-0.5 text-[11px] text-[var(--color-muted)]">
                                    {palette.description}
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center -space-x-1.5 shrink-0">
                                {palette.swatches.map((hex, idx) => (
                                  <span
                                    key={`${palette.id}-${idx}-${hex}`}
                                    className="h-5 w-5 rounded-full border border-black/15"
                                    style={{ backgroundColor: hex }}
                                  />
                                ))}
                              </div>
                            </button>
                          );
                        })}
                    </div>

                    {DESIGN_TEMPLATE_STARTERS[normalizeThemeId(config.themeId)] && (
                      <div className="mt-2.5 rounded-xl border border-[var(--color-accent)]/40 bg-[var(--color-accent-soft)]/30 p-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-[11px] font-semibold text-[var(--color-ink)]">
                            {DESIGN_TEMPLATE_STARTERS[normalizeThemeId(config.themeId)].label}
                          </div>
                          <div className="text-[10px] text-[var(--color-muted)]">
                            {DESIGN_TEMPLATE_STARTERS[normalizeThemeId(config.themeId)].tagline}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateConfig((prev) =>
                              DESIGN_TEMPLATE_STARTERS[
                                normalizeThemeId(config.themeId)
                              ].applyStarter(prev)
                            )
                          }
                          className="shrink-0 rounded-lg bg-[var(--color-ink)] px-2.5 py-1.5 text-[10px] font-semibold text-[var(--color-bg)] hover:bg-[var(--color-accent)] hover:text-white cursor-pointer"
                        >
                          Load Wording
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Layout, Envelope Animation & Particle Effects */}
                  <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3.5 space-y-3">
                    <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-ink)]">
                      Layout, Cover &amp; Particle Animations
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className={labelCls}>Invitation Page Architecture</label>
                        <select
                          value={
                            config.layoutVariant ??
                            getThemePalette(config.themeId).layoutVariant
                          }
                          onChange={(e) =>
                            onUpdateConfig((prev) => ({
                              ...prev,
                              layoutVariant: e.target.value as LayoutVariant,
                            }))
                          }
                          className={inputCls}
                        >
                          <option value="storybook-hearth">Heart-Seal &amp; Story-Book Suite</option>
                          <option value="mandala-bilingual">Mandalaa Lotus (සිං/EN) &amp; Heritage</option>
                          <option value="chapel-rose">Chapel Vows &amp; Rose Window</option>
                          <option value="foiled-seal-atelier">Foiled Peony, Zari &amp; Nikah Atelier</option>
                          <option value="sky-shangrila">Sky to Shangri-La Flight Journey</option>
                          <option value="ceylon-monarch">Ceylon Border, Lace &amp; Twine</option>
                          <option value="mandapam-kovil">Mandapam Pillars &amp; Sindoor Arch</option>
                          <option value="watercolor-editorial">Watercolour, Mihrab &amp; Noir</option>
                          <option value="lucky-slot">Lucky Day Slot Machine</option>
                          <option value="seat-companion">Find Your Seat Companion App</option>
                          <option value="palm-drive">Palm Drive Vintage Car Scroll</option>
                          <option value="wings-of-honour">Wings of Honour SLAF Flypast</option>
                          <option value="confetti-birthday">Confetti Pop Birthday Poster</option>
                          <option value="noir-photobooth">Noir Photobooth Printing Strip</option>
                          <option value="colombo-popup">Colombo 3D Paper Pop-Up</option>
                        </select>
                      </div>
                      <div>
                        <label className={labelCls}>Cover / Opening Animation</label>
                        <select
                          value={
                            config.introStyle ??
                            getThemePalette(config.themeId).introStyle
                          }
                          onChange={(e) =>
                            onUpdateConfig((prev) => ({
                              ...prev,
                              introStyle: e.target.value as IntroStyle,
                              envelope: {
                                ...prev.envelope,
                                enabled: e.target.value !== 'none',
                              },
                            }))
                          }
                          className={inputCls}
                        >
                          <option value="heart-seal-gate">Pearl / Ruby Heart Seal Envelope</option>
                          <option value="four-flap-seal">4-Flap Embossed Wax-Seal Envelope</option>
                          <option value="mandala-bilingual">Mandalaa Lotus Bilingual Gate</option>
                          <option value="chapel-doors">Swinging Chapel Doors on Light</option>
                          <option value="rustic-twine">Jute Twine / Silk Ribbon Untie</option>
                          <option value="classified-dossier">SLAF Top Secret Mission Dossier</option>
                          <option value="gift-box-pop">Birthday Surprise Gift Box Pop</option>
                          <option value="top-flap-foil">3D Top-Flap Foil / Oval Envelope</option>
                          <option value="velvet-curtain">Parting Crimson Velvet Curtains</option>
                          <option value="none">Direct Open (No Cover Gate)</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className={labelCls}>Floating Petals &amp; Shimmer Effect</label>
                      <select
                        value={config.particleStyle ?? 'rose-lotus'}
                        onChange={(e) =>
                          onUpdateConfig((prev) => ({
                            ...prev,
                            particleStyle: e.target.value as ParticleStyle,
                          }))
                        }
                        className={inputCls}
                      >
                        <option value="rose-lotus">Rose &amp; Lotus Flower Petals</option>
                        <option value="gold-dust">Golden Sunburst Shimmer Dust</option>
                        <option value="jasmine-white">Ivory Jasmine Blossoms</option>
                        <option value="none">Clean (No Particles)</option>
                      </select>
                    </div>
                  </div>

                  {/* Custom Color Overrides */}
                  <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-ink)]">
                        Customize Theme Colors
                      </span>
                      {config.customColors && Object.keys(config.customColors).length > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateConfig((prev) => ({ ...prev, customColors: undefined }))
                          }
                          className="text-[10px] font-medium text-[var(--color-accent)] hover:underline cursor-pointer"
                        >
                          Reset Colors
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-5 gap-2">
                      {(
                        [
                          ['bg', 'Canvas', '--color-bg'],
                          ['surface', 'Card', '--color-surface'],
                          ['accent', 'Accent', '--color-accent'],
                          ['ink', 'Ink', '--color-ink'],
                          ['seal', 'Seal', '--color-seal'],
                        ] as const
                      ).map(([cKey, cLabel, cssVar]) => {
                        const baseHex =
                          config.customColors?.[cKey] ??
                          getThemePalette(config.themeId).vars[cssVar] ??
                          '#9C7A4C';
                        return (
                          <label
                            key={cKey}
                            className="flex flex-col items-center gap-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-1.5 cursor-pointer"
                          >
                            <input
                              type="color"
                              value={baseHex.startsWith('#') ? baseHex : '#9C7A4C'}
                              onChange={(e) =>
                                onUpdateConfig((prev) => ({
                                  ...prev,
                                  customColors: {
                                    ...prev.customColors,
                                    [cKey]: e.target.value,
                                  },
                                }))
                              }
                              className="h-6 w-full cursor-pointer rounded border-0 bg-transparent p-0"
                            />
                            <span className="text-[9px] font-medium text-[var(--color-muted)]">
                              {cLabel}
                            </span>
                          </label>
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
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[var(--color-ink)]">
                          Ambient Soundtrack
                        </span>
                        <div className="flex items-center gap-2.5">
                          <label className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--color-accent)] cursor-pointer hover:underline">
                            <Upload className="h-3 w-3" />
                            Upload MP3
                            <input
                              type="file"
                              accept="audio/*"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                const cleanTitle = file.name.replace(/\.[^.]+$/, '');
                                void readOrUploadMediaFile(file, (audioUrl) => {
                                  onUpdateConfig((prev) => ({
                                    ...prev,
                                    music: {
                                      ...prev.music,
                                      trackTitle: cleanTitle || prev.music.trackTitle,
                                      audioUrl,
                                    },
                                  }));
                                });
                                e.target.value = '';
                              }}
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              if (ambientAudio.getPlaying()) {
                                ambientAudio.stop();
                              } else {
                                void ambientAudio.start(config.music.audioUrl);
                              }
                            }}
                            className="rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-0.5 text-[10px] font-medium hover:border-[var(--color-accent)] cursor-pointer"
                          >
                            Test Audio
                          </button>
                        </div>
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
                          <label className={labelCls}>Direct .MP3 Path / URL</label>
                          <input
                            type="text"
                            value={
                              config.music.audioUrl.startsWith('data:')
                                ? '(Uploaded local audio file)'
                                : config.music.audioUrl
                            }
                            onChange={(e) =>
                              onUpdateConfig((prev) => ({
                                ...prev,
                                music: { ...prev.music, audioUrl: e.target.value },
                              }))
                            }
                            placeholder="./audio/song.mp3 or https://.../song.mp3"
                            className={inputCls}
                          />
                        </div>
                      </div>

                      {isWebpageAudioUrl(config.music.audioUrl) && (
                        <p className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 py-2 text-[10px] leading-relaxed text-amber-900">
                          <strong>Note:</strong> Links to webpages (like <code>audio.com</code>, <code>youtube.com</code>, or <code>spotify.com</code>) cannot be streamed directly. Download the <code>.mp3</code> and click <strong>Upload MP3</strong> above, or place it in <code>public/audio/song.mp3</code> and enter <code>./audio/song.mp3</code>.
                        </p>
                      )}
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

              {/* ==================== TAB 6: DIRECT WHATSAPP RSVP ==================== */}
              {activeTab === 'whatsapp' && (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-[#1f6f43]/40 bg-[#1f6f43]/8 p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-ink)]">
                          Direct-to-WhatsApp RSVP
                        </h3>
                        <p className="mt-1 text-[11px] leading-relaxed text-[var(--color-muted)]">
                          Guests fill in their name, attendance, headcount, and menu choice, then tap once to send the formatted RSVP straight to your client’s WhatsApp.
                        </p>
                      </div>
                      <MessageCircle className="h-5 w-5 text-[#1f6f43] shrink-0" />
                    </div>

                    {isDemoWhatsappNumber(config.rsvp.whatsappNumber) && (
                      <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-[11px] leading-relaxed text-amber-900">
                        <strong>Note:</strong> While using a sample demo number, WhatsApp opens its contact selector so you can test sending to anyone. Enter your real WhatsApp number below (e.g. <code>077 123 4567</code> or <code>+94 77 123 4567</code>) for direct client delivery.
                      </div>
                    )}

                    <div className="grid grid-cols-12 gap-2.5">
                      <div className="col-span-6">
                        <label className={labelCls}>Primary WhatsApp Number *</label>
                        <input
                          type="tel"
                          value={config.rsvp.whatsappNumber}
                          onChange={(e) =>
                            onUpdateConfig((prev) => ({
                              ...prev,
                              rsvp: { ...prev.rsvp, whatsappNumber: e.target.value },
                            }))
                          }
                          placeholder="+94 77 123 4567"
                          className={inputCls}
                        />
                      </div>
                      <div className="col-span-6">
                        <label className={labelCls}>Side / Host Label</label>
                        <input
                          type="text"
                          value={config.rsvp.whatsappHostLabel || ''}
                          onChange={(e) =>
                            onUpdateConfig((prev) => ({
                              ...prev,
                              rsvp: { ...prev.rsvp, whatsappHostLabel: e.target.value },
                            }))
                          }
                          placeholder="e.g. Bride’s Family"
                          className={inputCls}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-12 gap-2.5">
                      <div className="col-span-6">
                        <label className={labelCls}>2nd WhatsApp (Optional)</label>
                        <input
                          type="tel"
                          value={config.rsvp.secondaryWhatsappNumber || ''}
                          onChange={(e) =>
                            onUpdateConfig((prev) => ({
                              ...prev,
                              rsvp: { ...prev.rsvp, secondaryWhatsappNumber: e.target.value },
                            }))
                          }
                          placeholder="Leave blank for 1 number"
                          className={inputCls}
                        />
                      </div>
                      <div className="col-span-6">
                        <label className={labelCls}>2nd Side Label</label>
                        <input
                          type="text"
                          value={config.rsvp.secondaryWhatsappLabel || ''}
                          onChange={(e) =>
                            onUpdateConfig((prev) => ({
                              ...prev,
                              rsvp: { ...prev.rsvp, secondaryWhatsappLabel: e.target.value },
                            }))
                          }
                          placeholder="e.g. Groom’s Family"
                          className={inputCls}
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const sampleUrl = buildWhatsappRsvpUrl(config.rsvp.whatsappNumber, config, {
                          id: 'sample',
                          submittedAt: new Date().toISOString(),
                          fullName: 'Mr. & Mrs. Perera & Family',
                          email: '',
                          phone: '',
                          attending: 'yes',
                          guestCount: 2,
                          mealPreference: config.rsvp.mealOptions[0] || 'Royal Banquet',
                          dietaryNotes: '',
                          songRequest: '',
                          message: 'Wishing you a blessed marriage!',
                        });
                        openWhatsappUrl(sampleUrl);
                      }}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#1f6f43] py-2.5 text-xs font-semibold text-white hover:brightness-110 transition-all cursor-pointer"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      Test WhatsApp RSVP Message
                    </button>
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

              {/* ==================== TAB 7: LIVE RSVP & OPEN TRACKING ==================== */}
              {activeTab === 'live' && (
                <LiveDashboardTab
                  eventSlug={eventSlug}
                  passcode={studioPasscode}
                  onPasscodeChange={updatePasscode}
                  remoteState={remoteState}
                  onExportLocalCsv={handleExportLocalCsv}
                />
              )}

              {/* ==================== TAB 8: PUBLISH & CLIENT DELIVERY ==================== */}
              {activeTab === 'publish' && (
                <div className="space-y-4">
                  {/* 1. Instant Cloud Sync via Supabase */}
                  <div className="rounded-2xl border border-[var(--color-accent)]/45 bg-[var(--color-accent-soft)]/25 p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-ink)]">
                            1. Save Live to All Devices (Supabase)
                          </h3>
                          {remoteState.status === 'live' && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                              Cloud Live
                            </span>
                          )}
                          {remoteState.status === 'not-found' && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/15 px-2 py-0.5 text-[10px] font-semibold text-sky-800">
                              Ready to Publish
                            </span>
                          )}
                          {(remoteState.status === 'unconfigured' ||
                            remoteState.status === 'local-only') && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                              {remoteState.status === 'local-only'
                                ? 'Local Preview'
                                : 'Needs Env Setup'}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-[11px] leading-relaxed text-[var(--color-muted)]">
                          Saves your invitation &amp; uploaded photos/MP3s directly to Supabase so Incognito tabs and every phone update in <strong>&lt;1 second</strong> with no rebuild!
                        </p>
                      </div>
                      <CloudUpload className="h-5 w-5 text-[var(--color-accent)] shrink-0" />
                    </div>

                    {remoteState.hasLocalDraft && remoteState.status === 'live' && (
                      <div className="flex items-center justify-between gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-900">
                        <span>You have unsaved edits in this browser only.</span>
                        <button
                          type="button"
                          onClick={() => void onDiscardDraft()}
                          className="shrink-0 font-semibold underline cursor-pointer"
                        >
                          Discard Draft
                        </button>
                      </div>
                    )}

                    <div className="grid grid-cols-12 gap-2 items-end">
                      <div className="col-span-8">
                        <label className={labelCls}>
                          Event URL Slug (<code>main</code> = root <code>/</code>)
                        </label>
                        <input
                          type="text"
                          value={targetSlugInput}
                          onChange={(e) => setTargetSlugInput(e.target.value)}
                          placeholder="main"
                          className={inputCls}
                        />
                      </div>
                      <div className="col-span-4">
                        <button
                          type="button"
                          onClick={() => void handleSwitchTargetSlug(targetSlugInput)}
                          className="w-full inline-flex items-center justify-center gap-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-2 text-[11px] font-medium hover:border-[var(--color-accent)] cursor-pointer"
                        >
                          <RefreshCw className="h-3 w-3" /> Load Slug
                        </button>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className={labelCls} style={{ marginBottom: 0 }}>
                          Super Admin Passcode (matches <code>STUDIO_PASSCODE</code> on Vercel)
                        </label>
                        <ShieldCheck className="h-3.5 w-3.5 text-[var(--color-accent)]" />
                      </div>
                      <input
                        type="password"
                        value={studioPasscode}
                        onChange={(e) => updatePasscode(e.target.value)}
                        placeholder="Enter your secret Super Admin passcode"
                        className={inputCls}
                      />
                    </div>

                    {/* Client Portal Access PIN per event */}
                    <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <label className={labelCls} style={{ marginBottom: 0 }}>
                          Client Portal PIN (for couple&apos;s private login)
                        </label>
                        <button
                          type="button"
                          onClick={generateClientPin}
                          className="text-[10px] font-semibold text-[var(--color-accent)] hover:underline cursor-pointer"
                        >
                          Auto-Generate PIN
                        </button>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={clientPasscodeInput}
                          onChange={(e) => setClientPasscodeInput(e.target.value)}
                          placeholder="e.g. KAVINDI27 (leave blank to keep disabled)"
                          className={inputCls}
                        />
                        <button
                          type="button"
                          onClick={async () => {
                            const activeSlug = normalizeEventSlug(targetSlugInput || eventSlug);
                            const portalUrl = buildClientPortalUrl(activeSlug);
                            const info = `Client Portal Login\nURL: ${portalUrl}\nEvent Code: ${activeSlug}\nAccess PIN: ${clientPasscodeInput || '(not set yet)'}`;
                            await navigator.clipboard.writeText(info);
                            markCopied('client-portal-info');
                          }}
                          className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-2 text-[10px] font-medium hover:border-[var(--color-accent)] cursor-pointer"
                        >
                          {copiedKey === 'client-portal-info' ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-600" /> Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" /> Copy Login
                            </>
                          )}
                        </button>
                      </div>
                      <p className="text-[10px] text-[var(--color-muted)]">
                        Give your client their Event Code + PIN to sign in at{' '}
                        <a
                          href={buildClientPortalUrl(normalizeEventSlug(targetSlugInput || eventSlug))}
                          target="_blank"
                          rel="noreferrer"
                          className="underline text-[var(--color-accent)]"
                        >
                          Client Portal (#/client)
                        </a>{' '}
                        and access ONLY the tools enabled below:
                      </p>

                      {/* Dynamic Client Portal Permissions */}
                      <div className="pt-2 border-t border-[var(--color-border)]/70 space-y-2">
                        <div>
                          <label className={labelCls}>Client Package Badge</label>
                          <input
                            type="text"
                            value={
                              config.clientPermissions?.packageName ??
                              DEFAULT_CLIENT_PERMISSIONS.packageName
                            }
                            onChange={(e) =>
                              onUpdateConfig((prev) => ({
                                ...prev,
                                clientPermissions: {
                                  ...DEFAULT_CLIENT_PERMISSIONS,
                                  ...prev.clientPermissions,
                                  packageName: e.target.value,
                                },
                              }))
                            }
                            placeholder="e.g. Royal Bespoke Suite"
                            className={inputCls}
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                          {(
                            [
                              ['showRsvpStats', 'View Live RSVPs & Meals'],
                              ['showOpenTracking', 'View Open & Link Tracking'],
                              ['allowCsvExport', 'Download Guest CSV'],
                              ['allowGuestLinkGenerator', 'Personalized Guest Links'],
                              ['allowQuickContentEdits', 'Edit Safe Event Details'],
                            ] as const
                          ).map(([permKey, permLabel]) => {
                            const perms = {
                              ...DEFAULT_CLIENT_PERMISSIONS,
                              ...config.clientPermissions,
                            };
                            return (
                              <label
                                key={permKey}
                                className="flex items-center justify-between rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1.5 text-[11px] cursor-pointer"
                              >
                                <span className="text-[var(--color-ink)]">{permLabel}</span>
                                <input
                                  type="checkbox"
                                  checked={Boolean(perms[permKey])}
                                  onChange={(e) =>
                                    onUpdateConfig((prev) => ({
                                      ...prev,
                                      clientPermissions: {
                                        ...DEFAULT_CLIENT_PERMISSIONS,
                                        ...prev.clientPermissions,
                                        [permKey]: e.target.checked,
                                      },
                                    }))
                                  }
                                  className="accent-[var(--color-accent)]"
                                />
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleSaveLive}
                      disabled={savingLive}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--color-ink)] py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-bg)] hover:bg-[var(--color-accent)] hover:text-white transition-all disabled:opacity-60 cursor-pointer shadow-sm"
                    >
                      <CloudUpload className="h-4 w-4" />
                      {savingLive ? 'Saving Live to Supabase...' : 'Save Live to All Devices'}
                    </button>

                    {saveStatus && (
                      <div className="rounded-xl border border-emerald-600/30 bg-emerald-500/10 px-3 py-2.5 text-[11px] text-emerald-900 space-y-2">
                        <p>{saveStatus}</p>
                        {savedLiveUrl && (
                          <div className="flex items-center gap-2 flex-wrap">
                            <button
                              type="button"
                              onClick={async () => {
                                await navigator.clipboard.writeText(savedLiveUrl);
                                markCopied('live-url');
                              }}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-2.5 py-1 text-[10px] font-semibold text-white cursor-pointer"
                            >
                              {copiedKey === 'live-url' ? (
                                <>
                                  <Check className="h-3 w-3" /> Copied!
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3 w-3" /> Copy Live Link
                                </>
                              )}
                            </button>
                            <a
                              href={savedLiveUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 font-semibold underline"
                            >
                              Open Guest Page <ExternalLink className="h-3 w-3" />
                            </a>
                          </div>
                        )}
                      </div>
                    )}

                    {saveError && (
                      <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-[11px] text-red-700">
                        {saveError}
                      </p>
                    )}

                    {/* Multi-Client Super Admin Directory */}
                    {liveList.length > 0 && (
                      <div className="pt-2 border-t border-[var(--color-border)]/70 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--color-muted)]">
                            Client Directory ({liveList.length})
                          </span>
                          {loadingList && (
                            <span className="text-[10px] text-[var(--color-muted)]">Syncing...</span>
                          )}
                        </div>
                        <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                          {liveList.map((item) => {
                            const active = item.slug === eventSlug;
                            return (
                              <div
                                key={item.slug}
                                className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-[11px] ${
                                  active
                                    ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)]/45'
                                    : 'border-[var(--color-border)] bg-[var(--color-surface)]'
                                }`}
                              >
                                <button
                                  type="button"
                                  onClick={() => void handleSwitchTargetSlug(item.slug)}
                                  className="min-w-0 text-left flex-1 cursor-pointer"
                                >
                                  <div className="font-semibold text-[var(--color-ink)] truncate">
                                    {item.title || item.slug}
                                  </div>
                                  <div className="text-[10px] text-[var(--color-muted)] flex items-center gap-1.5 flex-wrap">
                                    <code>{item.slug}</code>
                                    {item.themeId && <span>• {item.themeId}</span>}
                                    {item.clientPasscode && (
                                      <span className="text-emerald-700 font-medium">
                                        • PIN: {item.clientPasscode}
                                      </span>
                                    )}
                                  </div>
                                </button>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  <a
                                    href={buildClientPortalUrl(item.slug)}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="rounded-md border border-[var(--color-border)] px-2 py-1 text-[10px] text-[var(--color-accent)] hover:border-[var(--color-accent)]"
                                    title="Open Client Portal"
                                  >
                                    Portal
                                  </a>
                                  {item.slug !== 'main' && (
                                    <button
                                      type="button"
                                      onClick={() => void handleDeleteSlug(item.slug)}
                                      className="p-1 text-[var(--color-muted)] hover:text-red-500 cursor-pointer"
                                      title={`Delete ${item.slug}`}
                                    >
                                      <X className="h-3 w-3" />
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Collapsible 2-Minute Setup Guide */}
                    <div className="pt-1 border-t border-[var(--color-border)]/70">
                      <button
                        type="button"
                        onClick={() => setShowSetupGuide((s) => !s)}
                        className="text-[11px] font-medium text-[var(--color-accent)] hover:underline cursor-pointer"
                      >
                        {showSetupGuide
                          ? 'Hide First-Time Supabase Setup Guide'
                          : 'First-Time Setup? Copy Supabase SQL & 3 Vercel Env Vars'}
                      </button>

                      {showSetupGuide && (
                        <div className="mt-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3 space-y-2.5 text-[11px] text-[var(--color-muted)]">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-[var(--color-ink)]">
                              Step A: Run SQL in Supabase SQL Editor
                            </span>
                            <button
                              type="button"
                              onClick={async () => {
                                await navigator.clipboard.writeText(SUPABASE_SETUP_SQL);
                                markCopied('sql');
                              }}
                              className="inline-flex items-center gap-1 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-1 text-[10px] font-medium text-[var(--color-ink)] hover:border-[var(--color-accent)] cursor-pointer"
                            >
                              {copiedKey === 'sql' ? (
                                <>
                                  <Check className="h-3 w-3 text-emerald-600" /> Copied SQL
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3 w-3" /> Copy SQL
                                </>
                              )}
                            </button>
                          </div>
                          <div>
                            <span className="font-semibold text-[var(--color-ink)] block mb-1">
                              Step B: Add 3 Env Vars in Vercel → Redeploy
                            </span>
                            <ul className="list-disc pl-4 space-y-0.5 font-mono text-[10px] text-[var(--color-ink)]">
                              <li>SUPABASE_URL</li>
                              <li>SUPABASE_SERVICE_ROLE_KEY</li>
                              <li>STUDIO_PASSCODE</li>
                            </ul>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* 2. Manual Code Export */}
                  <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4 space-y-3">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-ink)]">
                      2. Manual Export (event.ts)
                    </h3>
                    <p className="text-xs leading-relaxed text-[var(--color-muted)]">
                      Or download <code>event.ts</code> and replace <code>src/config/event.ts</code> manually before pushing.
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          downloadTextFile('event.ts', exportConfigAsTs(config), 'text/typescript')
                        }
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] px-3 py-2.5 text-xs font-medium text-[var(--color-ink)] hover:border-[var(--color-accent)] cursor-pointer"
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

                  {/* 3. Personalized Guest Link Generator */}
                  <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4 space-y-3">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-ink)]">
                      3. Personalized Guest Link Generator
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

                  {/* 4. Multi-Client JSON Save/Load */}
                  <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4 space-y-3">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-ink)]">
                      4. Save / Load Client Project File (.json)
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
              {!embedded && (
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full bg-[var(--color-ink)] px-5 py-2 text-xs font-medium uppercase tracking-[0.16em] text-[var(--color-bg)] hover:bg-[var(--color-accent)] hover:text-white cursor-pointer"
                >
                  Inspect Canvas
                </button>
              )}
            </div>
    </div>
  );

  if (embedded) {
    return panelContent;
  }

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
            className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-lg"
          >
            {panelContent}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
