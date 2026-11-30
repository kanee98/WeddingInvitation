import { useCallback, useEffect, useState, type CSSProperties } from 'react';
import { eventConfig as defaultConfig } from '../config/event';
import {
  EVENT_PRESETS,
  THEME_PALETTES,
  getThemePalette,
  normalizeThemeId,
} from '../config/presets';
import { buildStarterConfigForTemplate } from '../config/designTemplates';
import type {
  ClientPermissions,
  CustomThemeColors,
  EventConfig,
  EventType,
  ThemeId,
} from '../types/event';
import { parseConfigFromUrlHash } from '../utils/configExport';
import {
  fetchLiveInvitation,
  getActiveEventSlug,
  loadSavedPasscode,
  normalizeEventSlug,
} from '../utils/supabaseClient';

export function getThemeCssProperties(
  themeId: ThemeId,
  customColors?: CustomThemeColors
): CSSProperties {
  const palette = getThemePalette(themeId);
  const mergedVars: Record<string, string> = {
    ...(palette.vars as Record<string, string>),
  };
  if (customColors?.bg) mergedVars['--color-bg'] = customColors.bg;
  if (customColors?.surface) mergedVars['--color-surface'] = customColors.surface;
  if (customColors?.accent) {
    mergedVars['--color-accent'] = customColors.accent;
    mergedVars['--color-accent-soft'] = `color-mix(in srgb, ${customColors.accent} 18%, ${mergedVars['--color-bg']})`;
  }
  if (customColors?.ink) mergedVars['--color-ink'] = customColors.ink;
  if (customColors?.seal) mergedVars['--color-seal'] = customColors.seal;

  return {
    ...mergedVars,
    '--font-serif': palette.fonts?.serif ?? "'Cormorant Garamond', Georgia, serif",
    '--font-script': palette.fonts?.script ?? "'Great Vibes', cursive",
    '--font-sans': palette.fonts?.sans ?? "'Plus Jakarta Sans', system-ui, sans-serif",
  } as CSSProperties;
}

const DRAFT_KEY_PREFIX = 'invitation_studio_draft_v4:';
const LIVE_CACHE_PREFIX = 'invitation_live_cache_v2:';
const LOCAL_PUBLISHED_PREFIX = 'invitation_published_local_v1:';

function readLocalPublished(slug: string): EventConfig | null {
  try {
    const raw = window.localStorage.getItem(
      `${LOCAL_PUBLISHED_PREFIX}${normalizeEventSlug(slug)}`
    );
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<EventConfig>;
    const basePreset = parsed.eventType ? EVENT_PRESETS[parsed.eventType] : defaultConfig;
    return mergeDeepConfig(basePreset, parsed);
  } catch {
    return null;
  }
}

function writeLocalPublished(slug: string, cfg: EventConfig): void {
  try {
    window.localStorage.setItem(
      `${LOCAL_PUBLISHED_PREFIX}${normalizeEventSlug(slug)}`,
      JSON.stringify(cfg)
    );
  } catch {
    // Ignore storage quota errors
  }
}

function readLiveSnapshot(slug: string): EventConfig | null {
  try {
    const raw = window.sessionStorage.getItem(`${LIVE_CACHE_PREFIX}${normalizeEventSlug(slug)}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<EventConfig>;
    const basePreset = parsed.eventType ? EVENT_PRESETS[parsed.eventType] : defaultConfig;
    return mergeDeepConfig(basePreset, parsed);
  } catch {
    return null;
  }
}

function writeLiveSnapshot(slug: string, cfg: EventConfig): void {
  try {
    window.sessionStorage.setItem(
      `${LIVE_CACHE_PREFIX}${normalizeEventSlug(slug)}`,
      JSON.stringify(cfg)
    );
  } catch {
    // Ignore storage quota errors
  }
}

export type CloudSyncStatus =
  | 'loading'
  | 'live'
  | 'not-found'
  | 'unconfigured'
  | 'local-only'
  | 'error';

export interface CloudRemoteState {
  status: CloudSyncStatus;
  updatedAt?: string;
  error?: string;
  hasLocalDraft: boolean;
}

function getDraftKey(slug: string): string {
  return `${DRAFT_KEY_PREFIX}${normalizeEventSlug(slug)}`;
}

function readLocalDraft(slug: string): EventConfig | null {
  try {
    const raw = window.localStorage.getItem(getDraftKey(slug));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<EventConfig>;
    const basePreset = parsed.eventType ? EVENT_PRESETS[parsed.eventType] : defaultConfig;
    return mergeDeepConfig(basePreset, parsed);
  } catch {
    return null;
  }
}

function clearLocalDraft(slug: string): void {
  try {
    window.localStorage.removeItem(getDraftKey(slug));
  } catch {
    // Ignore storage errors
  }
}

export const DEFAULT_CLIENT_PERMISSIONS: ClientPermissions = {
  packageName: 'Signature Suite',
  showRsvpStats: true,
  showOpenTracking: true,
  allowCsvExport: true,
  allowGuestLinkGenerator: true,
  allowQuickContentEdits: false,
};

function mergeDeepConfig(base: EventConfig, override?: Partial<EventConfig> | null): EventConfig {
  if (!override) return base;
  const resolvedThemeId = normalizeThemeId(override.themeId ?? base.themeId);
  return {
    ...base,
    ...override,
    themeId: resolvedThemeId,
    layoutVariant: override.layoutVariant,
    introStyle: override.introStyle,
    particleStyle: override.particleStyle,
    clientPermissions: {
      ...DEFAULT_CLIENT_PERMISSIONS,
      ...base.clientPermissions,
      ...override.clientPermissions,
    },
    meta: { ...base.meta, ...override.meta },
    envelope: { ...base.envelope, ...override.envelope },
    hero: { ...base.hero, ...override.hero },
    story: { ...base.story, ...override.story },
    schedule: { ...base.schedule, ...override.schedule },
    venue: { ...base.venue, ...override.venue },
    gallery: { ...base.gallery, ...override.gallery },
    dressCode: { ...base.dressCode, ...override.dressCode },
    registry: { ...base.registry, ...override.registry },
    faq: { ...base.faq, ...override.faq },
    rsvp: { ...base.rsvp, ...override.rsvp },
    music: { ...base.music, ...override.music },
    footer: { ...base.footer, ...override.footer },
  };
}

export type AppPortalMode = 'guest' | 'admin' | 'client';

/**
 * Checks whether the current URL is the secret Super Admin Studio URL.
 * Supported URLs:
 *   - https://yoursite.com/#/studio  (or #/admin)
 *   - https://yoursite.com/?studio=true  (or ?admin=true)
 */
export function checkIsStudioRoute(): boolean {
  const hash = window.location.hash.toLowerCase();
  const params = new URLSearchParams(window.location.search);
  const studioParam = params.get('studio')?.toLowerCase();
  const adminParam = params.get('admin')?.toLowerCase();
  return (
    hash === '#/studio' ||
    hash.startsWith('#/studio?') ||
    hash === '#studio' ||
    hash === '#/admin' ||
    hash.startsWith('#/admin?') ||
    hash === '#admin' ||
    studioParam === 'true' ||
    studioParam === '1' ||
    adminParam === 'true' ||
    adminParam === '1'
  );
}

/**
 * Checks whether the current URL is the private Client Login Portal.
 * Supported URLs:
 *   - https://yoursite.com/#/client  (or #/client?event=slug or #/portal)
 *   - https://yoursite.com/?client=true
 */
export function checkIsClientPortalRoute(): boolean {
  const hash = window.location.hash.toLowerCase();
  const params = new URLSearchParams(window.location.search);
  const clientParam = params.get('client')?.toLowerCase();
  return (
    hash === '#/client' ||
    hash.startsWith('#/client?') ||
    hash === '#/portal' ||
    hash.startsWith('#/portal?') ||
    clientParam === 'true' ||
    clientParam === '1'
  );
}

function hasExplicitUrlOverride(): boolean {
  const params = new URLSearchParams(window.location.search);
  const presetParam = params.get('preset');
  const themeParam = params.get('theme') as ThemeId | null;
  const hasPreset =
    presetParam === 'kandyan-wedding' ||
    presetParam === 'birthday' ||
    presetParam === 'wedding';
  const hasTheme = Boolean(themeParam && themeParam in THEME_PALETTES);
  return Boolean(parseConfigFromUrlHash()) || hasPreset || hasTheme;
}

function loadInitialConfig(initialSlug: string): EventConfig {
  // 1. URL hash config takes top priority (for instant preview links: #config=...)
  const fromUrl = parseConfigFromUrlHash();
  if (fromUrl) {
    const basePreset = fromUrl.eventType ? EVENT_PRESETS[fromUrl.eventType] : defaultConfig;
    return mergeDeepConfig(basePreset, fromUrl);
  }

  // 2. Check query param ?preset=kandyan-wedding, ?preset=birthday, or ?preset=wedding
  const params = new URLSearchParams(window.location.search);
  const presetParam = params.get('preset');
  const themeParam = params.get('theme') as ThemeId | null;
  let initial: EventConfig | null = null;
  if (
    presetParam === 'kandyan-wedding' ||
    presetParam === 'birthday' ||
    presetParam === 'wedding'
  ) {
    initial = structuredClone(EVENT_PRESETS[presetParam]);
  }

  if (themeParam) {
    const resolvedParam = normalizeThemeId(themeParam);
    if (themeParam in THEME_PALETTES || resolvedParam) {
      return buildStarterConfigForTemplate(resolvedParam);
    }
  }

  if (initial) return initial;

  // 3. Inside Studio mode load unsaved draft if present
  if (checkIsStudioRoute()) {
    const draft = readLocalDraft(initialSlug);
    if (draft) return draft;
  }

  // 4. On guest reload, use fast session snapshot or local published snapshot
  const cached = readLiveSnapshot(initialSlug) ?? readLocalPublished(initialSlug);
  if (cached) return cached;

  return structuredClone(defaultConfig);
}

export function useEventConfig() {
  const [slug, setSlug] = useState<string>(getActiveEventSlug);
  const [isStudioMode, setIsStudioMode] = useState<boolean>(checkIsStudioRoute);
  const [isClientPortalMode, setIsClientPortalMode] = useState<boolean>(checkIsClientPortalRoute);
  const [hasInitialSnapshot] = useState<boolean>(
    () =>
      hasExplicitUrlOverride() ||
      checkIsStudioRoute() ||
      checkIsClientPortalRoute() ||
      Boolean(readLiveSnapshot(getActiveEventSlug()))
  );
  const [config, setConfig] = useState<EventConfig>(() => loadInitialConfig(getActiveEventSlug()));
  const [guestName, setGuestName] = useState<string>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('guest')?.trim() || '';
  });
  const [remoteState, setRemoteState] = useState<CloudRemoteState>(() => ({
    status: 'loading',
    hasLocalDraft: checkIsStudioRoute() && Boolean(readLocalDraft(getActiveEventSlug())),
  }));
  const [remoteClientPasscode, setRemoteClientPasscode] = useState<string>('');

  const hydrateFromCloud = useCallback(
    async (targetSlug: string, ignoreDraft = false) => {
      const normalized = normalizeEventSlug(targetSlug);
      const studioActive = checkIsStudioRoute();
      const hasDraft = !ignoreDraft && studioActive && Boolean(readLocalDraft(normalized));

      setRemoteState((prev) => ({
        ...prev,
        status: 'loading',
        error: undefined,
        hasLocalDraft: hasDraft,
      }));

      const savedPass = studioActive ? loadSavedPasscode() : '';
      const res = await fetchLiveInvitation(normalized, savedPass);

      if (res.localOnly) {
        const localSaved = readLocalPublished(normalized);
        if (localSaved && !hasDraft) {
          setConfig(localSaved);
        }
        setRemoteState({ status: 'local-only', hasLocalDraft: hasDraft });
        return;
      }

      if (!res.configured) {
        const localSaved = readLocalPublished(normalized);
        if (localSaved && !hasDraft) {
          setConfig(localSaved);
        }
        setRemoteState({
          status: 'unconfigured',
          error: res.error,
          hasLocalDraft: hasDraft,
        });
        return;
      }

      if (res.error) {
        setRemoteState({
          status: 'error',
          error: res.error,
          hasLocalDraft: hasDraft,
        });
        return;
      }

      if (typeof res.clientPasscode === 'string') {
        setRemoteClientPasscode(res.clientPasscode);
      } else {
        setRemoteClientPasscode('');
      }

      if (res.found && res.config) {
        const basePreset = res.config.eventType
          ? EVENT_PRESETS[res.config.eventType]
          : defaultConfig;
        const hydrated = mergeDeepConfig(basePreset, res.config);
        writeLiveSnapshot(normalized, hydrated);

        if (!hasExplicitUrlOverride() && !hasDraft) {
          setConfig(hydrated);
        }

        setRemoteState({
          status: 'live',
          updatedAt: res.updatedAt,
          hasLocalDraft: hasDraft,
        });
        return;
      }

      if (!hasExplicitUrlOverride() && !hasDraft && ignoreDraft) {
        setConfig(structuredClone(defaultConfig));
      }

      setRemoteState({
        status: 'not-found',
        hasLocalDraft: hasDraft,
      });
    },
    []
  );

  // Initial load from Supabase on mount
  useEffect(() => {
    void hydrateFromCloud(slug);
  }, [slug, hydrateFromCloud]);

  // Listen for hash/popstate changes (toggling #/studio, #/admin, #/client, or ?event=...)
  useEffect(() => {
    const onLocationChange = () => {
      setIsStudioMode(checkIsStudioRoute());
      setIsClientPortalMode(checkIsClientPortalRoute());
      const urlSlug = getActiveEventSlug();
      if (urlSlug !== slug) {
        setSlug(urlSlug);
      }
    };
    window.addEventListener('hashchange', onLocationChange);
    window.addEventListener('popstate', onLocationChange);
    return () => {
      window.removeEventListener('hashchange', onLocationChange);
      window.removeEventListener('popstate', onLocationChange);
    };
  }, [slug]);

  // Sync CSS variables cleanly: in Studio mode keep :root clean for SaaS admin UI
  useEffect(() => {
    const safeThemeId = normalizeThemeId(config.themeId);
    const palette = getThemePalette(safeThemeId);
    const root = document.documentElement;
    if (!isStudioMode && !isClientPortalMode) {
      const resolved = getThemeCssProperties(safeThemeId, config.customColors);
      Object.entries(resolved as Record<string, string>).forEach(([key, value]) => {
        if (value) root.style.setProperty(key, value);
      });
      root.dataset.themeMode = palette.mode;
      root.dataset.designMotif = palette.motif ?? 'heart-pearl';
      root.dataset.layoutVariant = config.layoutVariant ?? palette.layoutVariant;
      root.dataset.cardShape = palette.cardShape ?? 'classic';
    } else if (isStudioMode) {
      Object.keys(palette.vars).forEach((key) => root.style.removeProperty(key));
      root.style.removeProperty('--font-serif');
      root.style.removeProperty('--font-script');
      root.style.removeProperty('--font-sans');
      delete root.dataset.themeMode;
      delete root.dataset.designMotif;
      delete root.dataset.layoutVariant;
      delete root.dataset.cardShape;
    }

    document.title = isStudioMode
      ? `Super Admin Studio — ${slug}`
      : isClientPortalMode
        ? 'Client Portal'
        : config.meta.pageTitle || `${config.hero.primaryName} — Invitation`;

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && config.meta.description) {
      metaDesc.setAttribute('content', config.meta.description);
    }
  }, [
    isStudioMode,
    isClientPortalMode,
    slug,
    config.themeId,
    config.layoutVariant,
    config.customColors,
    config.meta.pageTitle,
    config.meta.description,
    config.hero.primaryName,
  ]);

  const persistDraft = useCallback(
    (next: EventConfig) => {
      try {
        window.localStorage.setItem(getDraftKey(slug), JSON.stringify(next));
        setRemoteState((prev) => ({ ...prev, hasLocalDraft: true }));
      } catch {
        // Handle quota exceeded gracefully
      }
    },
    [slug]
  );

  const updateConfig = useCallback(
    (updater: (prev: EventConfig) => EventConfig) => {
      setConfig((prev) => {
        const next = updater(prev);
        persistDraft(next);
        return next;
      });
    },
    [persistDraft]
  );

  const switchPreset = useCallback(
    (type: EventType) => {
      const next = structuredClone(EVENT_PRESETS[type]);
      setConfig(next);
      persistDraft(next);
    },
    [persistDraft]
  );

  const setTheme = useCallback(
    (rawThemeId: ThemeId) => {
      const themeId = normalizeThemeId(rawThemeId);
      const palette = getThemePalette(themeId);
      const starter = buildStarterConfigForTemplate(themeId);

      updateConfig((prev) => {
        const usingDefaultHeroImg =
          prev.hero.backgroundImage === './images/kandyan-hero.jpg' ||
          prev.hero.backgroundImage === './images/wedding-hero.jpg' ||
          prev.hero.backgroundImage === './images/birthday-hero.jpg';

        const nextHeroImg = usingDefaultHeroImg
          ? palette.eventCategory === 'birthday'
            ? './images/birthday-hero.jpg'
            : palette.styleCategory === 'traditional'
              ? './images/kandyan-hero.jpg'
              : './images/wedding-hero.jpg'
          : prev.hero.backgroundImage;

        return {
          ...prev,
          eventType: starter.eventType,
          themeId,
          layoutVariant: undefined,
          introStyle: undefined,
          particleStyle: undefined,
          customColors: undefined,
          envelope: {
            ...prev.envelope,
            enabled: themeId !== 'find-your-seat',
            headline: '',
            buttonLabel: '',
          },
          hero: {
            ...prev.hero,
            backgroundImage: nextHeroImg,
          },
        };
      });
    },
    [updateConfig]
  );

  const resetToDefault = useCallback(() => {
    const fresh = structuredClone(EVENT_PRESETS[config.eventType]);
    setConfig(fresh);
    clearLocalDraft(slug);
    setRemoteState((prev) => ({ ...prev, hasLocalDraft: false }));
  }, [config.eventType, slug]);

  const syncSlugToUrl = useCallback((nextSlug: string) => {
    const normalized = normalizeEventSlug(nextSlug);
    const params = new URLSearchParams(window.location.search);
    params.delete('slug');
    if (normalized === 'main') {
      params.delete('event');
    } else {
      params.set('event', normalized);
    }
    const query = params.toString() ? `?${params.toString()}` : '';
    const nextUrl = `${window.location.pathname}${query}${window.location.hash}`;
    window.history.replaceState(null, '', nextUrl);
  }, []);

  const switchEventSlug = useCallback(
    async (nextSlugRaw: string) => {
      const normalized = normalizeEventSlug(nextSlugRaw);
      syncSlugToUrl(normalized);
      setSlug(normalized);
      const existingDraft = readLocalDraft(normalized);
      if (existingDraft) {
        setConfig(existingDraft);
      }
      await hydrateFromCloud(normalized, !existingDraft);
    },
    [hydrateFromCloud, syncSlugToUrl]
  );

  const markCloudSaved = useCallback(
    (savedConfig: EventConfig, savedSlug: string, updatedAt?: string) => {
      const normalized = normalizeEventSlug(savedSlug);
      clearLocalDraft(slug);
      clearLocalDraft(normalized);
      writeLiveSnapshot(normalized, savedConfig);
      writeLocalPublished(normalized, savedConfig);
      setConfig(savedConfig);
      if (normalized !== slug) {
        syncSlugToUrl(normalized);
        setSlug(normalized);
      }
      setRemoteState({
        status: 'live',
        updatedAt,
        hasLocalDraft: false,
      });
    },
    [slug, syncSlugToUrl]
  );

  const discardDraftAndReloadLive = useCallback(async () => {
    clearLocalDraft(slug);
    await hydrateFromCloud(slug, true);
  }, [hydrateFromCloud, slug]);

  const exitStudioPreview = useCallback(() => {
    const cleanSlug = normalizeEventSlug(slug);
    window.history.pushState(null, '', `/i/${encodeURIComponent(cleanSlug)}`);
    setIsStudioMode(false);
  }, [slug]);

  const exitClientPortal = useCallback(() => {
    const cleanSlug = normalizeEventSlug(slug);
    window.history.pushState(null, '', `/i/${encodeURIComponent(cleanSlug)}`);
    setIsClientPortalMode(false);
  }, [slug]);

  return {
    config,
    slug,
    remoteState,
    isInitialHydrating: remoteState.status === 'loading' && !hasInitialSnapshot,
    remoteClientPasscode,
    setRemoteClientPasscode,
    hydrateFromCloud,
    switchEventSlug,
    markCloudSaved,
    discardDraftAndReloadLive,
    isStudioMode,
    isClientPortalMode,
    exitStudioPreview,
    exitClientPortal,
    guestName,
    setGuestName,
    updateConfig,
    switchPreset,
    setTheme,
    resetToDefault,
    theme: getThemePalette(config.themeId),
  };
}
