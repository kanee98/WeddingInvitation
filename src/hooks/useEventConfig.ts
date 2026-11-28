import { useCallback, useEffect, useState } from 'react';
import { eventConfig as defaultConfig } from '../config/event';
import { EVENT_PRESETS, THEME_PALETTES } from '../config/presets';
import type { EventConfig, EventType, ThemeId } from '../types/event';
import { parseConfigFromUrlHash } from '../utils/configExport';

const STORAGE_KEY = 'invitation_studio_config_v3';

function mergeDeepConfig(base: EventConfig, override?: Partial<EventConfig> | null): EventConfig {
  if (!override) return base;
  return {
    ...base,
    ...override,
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

/**
 * Checks whether the current URL is the secret Designer/Host Studio URL.
 * Supported secret URLs:
 *   - https://yoursite.com/#/studio
 *   - https://yoursite.com/?studio=true  (or ?studio=1)
 * Regular guests visiting `/` NEVER see any studio UI or buttons.
 */
export function checkIsStudioRoute(): boolean {
  const hash = window.location.hash.toLowerCase();
  const params = new URLSearchParams(window.location.search);
  const studioParam = params.get('studio')?.toLowerCase();
  return (
    hash === '#/studio' ||
    hash.startsWith('#/studio?') ||
    hash === '#studio' ||
    studioParam === 'true' ||
    studioParam === '1'
  );
}

function loadInitialConfig(): EventConfig {
  // 1. URL hash config takes top priority (for shared client preview links: #config=...)
  const fromUrl = parseConfigFromUrlHash();
  if (fromUrl) {
    const basePreset = fromUrl.eventType ? EVENT_PRESETS[fromUrl.eventType] : defaultConfig;
    return mergeDeepConfig(basePreset, fromUrl);
  }

  // 2. Check query param ?preset=kandyan-wedding, ?preset=birthday, or ?preset=wedding
  const params = new URLSearchParams(window.location.search);
  const presetParam = params.get('preset');
  if (
    presetParam === 'kandyan-wedding' ||
    presetParam === 'birthday' ||
    presetParam === 'wedding'
  ) {
    return structuredClone(EVENT_PRESETS[presetParam]);
  }

  // 3. LocalStorage saved customization (when editing in Studio on same browser)
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<EventConfig>;
      const basePreset = parsed.eventType ? EVENT_PRESETS[parsed.eventType] : defaultConfig;
      return mergeDeepConfig(basePreset, parsed);
    }
  } catch {
    // Ignore invalid storage
  }

  return structuredClone(defaultConfig);
}

export function useEventConfig() {
  const [config, setConfig] = useState<EventConfig>(loadInitialConfig);
  const [isStudioMode, setIsStudioMode] = useState<boolean>(checkIsStudioRoute);
  const [guestName, setGuestName] = useState<string>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('guest')?.trim() || '';
  });

  // Listen for hash changes so navigating to/from #/studio toggles Studio seamlessly
  useEffect(() => {
    const onLocationChange = () => {
      setIsStudioMode(checkIsStudioRoute());
    };
    window.addEventListener('hashchange', onLocationChange);
    window.addEventListener('popstate', onLocationChange);
    return () => {
      window.removeEventListener('hashchange', onLocationChange);
      window.removeEventListener('popstate', onLocationChange);
    };
  }, []);

  // Sync CSS theme variables and document metadata whenever config changes
  useEffect(() => {
    const palette = THEME_PALETTES[config.themeId] ?? THEME_PALETTES['ivory-gold'];
    const root = document.documentElement;
    Object.entries(palette.vars).forEach(([key, value]) => {
      root.style.setProperty(key, value);
    });
    root.dataset.themeMode = palette.mode;
    document.title = config.meta.pageTitle || `${config.hero.primaryName} — Invitation`;

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && config.meta.description) {
      metaDesc.setAttribute('content', config.meta.description);
    }
  }, [config.themeId, config.meta.pageTitle, config.meta.description, config.hero.primaryName]);

  const persistConfig = useCallback((next: EventConfig) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Handle quota exceeded gracefully
    }
  }, []);

  const updateConfig = useCallback(
    (updater: (prev: EventConfig) => EventConfig) => {
      setConfig((prev) => {
        const next = updater(prev);
        persistConfig(next);
        return next;
      });
    },
    [persistConfig]
  );

  const switchPreset = useCallback(
    (type: EventType) => {
      const next = structuredClone(EVENT_PRESETS[type]);
      setConfig(next);
      persistConfig(next);
    },
    [persistConfig]
  );

  const setTheme = useCallback(
    (themeId: ThemeId) => {
      updateConfig((prev) => ({ ...prev, themeId }));
    },
    [updateConfig]
  );

  const resetToDefault = useCallback(() => {
    const fresh = structuredClone(EVENT_PRESETS[config.eventType]);
    setConfig(fresh);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, [config.eventType]);

  const exitStudioPreview = useCallback(() => {
    if (window.location.hash.toLowerCase().startsWith('#/studio') || window.location.hash.toLowerCase() === '#studio') {
      window.history.pushState(null, '', window.location.pathname + window.location.search);
    }
    setIsStudioMode(false);
  }, []);

  return {
    config,
    isStudioMode,
    exitStudioPreview,
    guestName,
    setGuestName,
    updateConfig,
    switchPreset,
    setTheme,
    resetToDefault,
    theme: THEME_PALETTES[config.themeId] ?? THEME_PALETTES['ivory-gold'],
  };
}
