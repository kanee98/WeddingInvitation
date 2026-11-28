import { useCallback, useEffect, useState } from 'react';
import { eventConfig as defaultConfig } from '../config/event';
import { EVENT_PRESETS, THEME_PALETTES } from '../config/presets';
import type { EventConfig, EventType, ThemeId } from '../types/event';
import { parseConfigFromUrlHash } from '../utils/configExport';

const STORAGE_KEY = 'invitation_studio_config_v1';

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

function loadInitialConfig(): EventConfig {
  // 1. URL hash config takes top priority (for shared preview links)
  const fromUrl = parseConfigFromUrlHash();
  if (fromUrl) {
    const basePreset = fromUrl.eventType ? EVENT_PRESETS[fromUrl.eventType] : defaultConfig;
    return mergeDeepConfig(basePreset, fromUrl);
  }

  // 2. Check query param ?preset=birthday or ?preset=wedding
  const params = new URLSearchParams(window.location.search);
  const presetParam = params.get('preset');
  if (presetParam === 'birthday' || presetParam === 'wedding') {
    return structuredClone(EVENT_PRESETS[presetParam]);
  }

  // 3. LocalStorage saved customization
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
  const [guestName, setGuestName] = useState<string>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('guest')?.trim() || '';
  });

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

  // Persist changes to localStorage
  const persistConfig = useCallback((next: EventConfig) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Handle quota exceeded gracefully (e.g. very large uploaded images)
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
      if (window.location.hash.startsWith('#config=')) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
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
    if (window.location.hash.startsWith('#config=')) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  }, [config.eventType]);

  return {
    config,
    guestName,
    setGuestName,
    updateConfig,
    switchPreset,
    setTheme,
    resetToDefault,
    theme: THEME_PALETTES[config.themeId] ?? THEME_PALETTES['ivory-gold'],
  };
}

