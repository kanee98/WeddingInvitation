import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { InvitationEngine } from './components/InvitationEngine';
import { TemplateBrowser } from './components/TemplateBrowser';
import {
  getTemplateById,
  normalizeTemplateId,
  resolveInvitationContent,
} from './data/templates';
import { checkIsStudioRoute, useEventConfig } from './hooks/useEventConfig';
import type { GuestContext } from './types/invitation';
import { ambientAudio } from './utils/ambientAudio';
import { trackInvitationEvent } from './utils/supabaseClient';
import { parseGuestFromUrl } from './utils/themeVars';

const SuperAdminDashboard = lazy(() =>
  import('./components/SuperAdminDashboard').then((m) => ({ default: m.SuperAdminDashboard }))
);
const ClientPortal = lazy(() =>
  import('./components/ClientPortal').then((m) => ({ default: m.ClientPortal }))
);

function readInitialTemplateFromUrl(fallbackThemeId: string): {
  id: string;
  explicitUrlParam: boolean;
} {
  if (typeof window === 'undefined') {
    return { id: normalizeTemplateId(fallbackThemeId), explicitUrlParam: false };
  }
  const params = new URLSearchParams(window.location.search);
  const raw = params.get('template') ?? params.get('theme');
  if (raw) {
    return { id: normalizeTemplateId(raw), explicitUrlParam: true };
  }
  return { id: normalizeTemplateId(fallbackThemeId), explicitUrlParam: false };
}

export default function App() {
  const {
    config,
    slug,
    remoteState,
    isInitialHydrating,
    remoteClientPasscode,
    setRemoteClientPasscode,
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
  } = useEventConfig();

  const initialSelection = useMemo(
    () => readInitialTemplateFromUrl(config.themeId),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(initialSelection.id);
  const [userBrowsingCatalog, setUserBrowsingCatalog] = useState<boolean>(
    initialSelection.explicitUrlParam
  );

  // Sync template when cloud config hydrates for a published client slug (unless ?template= was explicitly passed)
  useEffect(() => {
    if (!userBrowsingCatalog) {
      setSelectedTemplateId(normalizeTemplateId(config.themeId));
    }
  }, [config.themeId, userBrowsingCatalog]);

  const activeTemplate = useMemo(
    () => getTemplateById(selectedTemplateId),
    [selectedTemplateId]
  );

  const [urlGuest, setUrlGuest] = useState<GuestContext>(() =>
    parseGuestFromUrl(guestName || 'Honoured Guest')
  );
  const [demoGuestActive, setDemoGuestActive] = useState<boolean>(
    () => parseGuestFromUrl().hasExplicitGuest
  );

  const effectiveGuest: GuestContext = useMemo(() => {
    if (urlGuest.hasExplicitGuest) return urlGuest;
    if (demoGuestActive) {
      return {
        name: 'Mr. & Mrs. Silva',
        seats: 2,
        hasExplicitGuest: true,
      };
    }
    return {
      name: guestName || 'Honoured Family & Guest',
      seats: 2,
      hasExplicitGuest: false,
    };
  }, [demoGuestActive, guestName, urlGuest]);

  const [gateOpen, setGateOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    if (checkIsStudioRoute() || params.get('skipIntro') === 'true') {
      return true;
    }
    return activeTemplate.gate === 'direct-scroll';
  });

  const [musicPlaying, setMusicPlaying] = useState(false);

  // Restart audio cleanly if track URL changes while playing
  useEffect(() => {
    if (
      musicPlaying &&
      config.music.enabled &&
      ambientAudio.getActiveUrl() !== config.music.audioUrl.trim()
    ) {
      void ambientAudio.start(config.music.audioUrl).then((ok) => setMusicPlaying(ok));
    }
  }, [config.music.audioUrl, config.music.enabled, musicPlaying]);

  useEffect(() => {
    if (!isStudioMode && !isClientPortalMode) {
      void trackInvitationEvent(slug, 'page_view', effectiveGuest.name);
    }
  }, [isStudioMode, isClientPortalMode, slug, effectiveGuest.name]);

  useEffect(() => {
    return () => {
      ambientAudio.stop();
    };
  }, []);

  const handleToggleMusic = useCallback(async () => {
    if (ambientAudio.getPlaying()) {
      ambientAudio.stop();
      setMusicPlaying(false);
    } else {
      const ok = await ambientAudio.start(config.music.audioUrl);
      setMusicPlaying(ok);
    }
  }, [config.music.audioUrl]);

  const handleUnlockGate = useCallback(
    async (playAudio: boolean) => {
      setGateOpen(true);
      if (!isStudioMode) {
        void trackInvitationEvent(slug, 'envelope_open', effectiveGuest.name);
      }
      if (playAudio && activeTemplate.features.music && !ambientAudio.getPlaying()) {
        const ok = await ambientAudio.start(config.music.audioUrl);
        setMusicPlaying(ok);
      }
    },
    [activeTemplate.features.music, config.music.audioUrl, effectiveGuest.name, isStudioMode, slug]
  );

  const handleSelectTemplate = useCallback((nextId: string, replayGate = true) => {
    const resolved = getTemplateById(nextId);
    setSelectedTemplateId(resolved.id);
    setUserBrowsingCatalog(true);

    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('template', resolved.id);
      window.history.replaceState({}, '', url.toString());
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }

    const skipIntro =
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('skipIntro') === 'true';

    if (skipIntro || resolved.gate === 'direct-scroll') {
      setGateOpen(true);
    } else if (replayGate) {
      setGateOpen(false);
    }
  }, []);

  const handleToggleDemoGuest = useCallback(() => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    if (demoGuestActive || urlGuest.hasExplicitGuest) {
      url.searchParams.delete('guest');
      url.searchParams.delete('seats');
      window.history.replaceState({}, '', url.toString());
      setUrlGuest({ name: 'Honoured Family & Guest', seats: 2, hasExplicitGuest: false });
      setDemoGuestActive(false);
    } else {
      url.searchParams.set('guest', 'Mr. & Mrs. Silva');
      url.searchParams.set('seats', '2');
      window.history.replaceState({}, '', url.toString());
      setUrlGuest(parseGuestFromUrl());
      setDemoGuestActive(true);
    }
  }, [demoGuestActive, urlGuest.hasExplicitGuest]);

  // Agency Super Admin Studio (#/admin or #/studio)
  if (isStudioMode) {
    return (
      <Suspense fallback={null}>
        <SuperAdminDashboard
          config={config}
          slug={slug}
          remoteState={remoteState}
          remoteClientPasscode={remoteClientPasscode}
          onRemoteClientPasscodeChange={setRemoteClientPasscode}
          onSwitchSlug={switchEventSlug}
          onCloudSaved={markCloudSaved}
          onDiscardDraft={discardDraftAndReloadLive}
          guestName={guestName}
          onGuestNameChange={setGuestName}
          onUpdateConfig={updateConfig}
          onSwitchPreset={switchPreset}
          onSetTheme={setTheme}
          onReset={resetToDefault}
          onExitStudio={exitStudioPreview}
        />
      </Suspense>
    );
  }

  // Client Self-Service Portal (#/client or #/portal)
  if (isClientPortalMode) {
    return (
      <Suspense fallback={null}>
        <ClientPortal initialSlug={slug} onExitPortal={exitClientPortal} />
      </Suspense>
    );
  }

  if (isInitialHydrating && slug !== 'main') {
    return (
      <div className="flex min-h-[100svh] items-center justify-center bg-[#FAF7F2] text-[#6B5A45]">
        <div className="flex flex-col items-center gap-4 px-6 text-center">
          <span className="h-10 w-10 animate-spin rounded-full border-2 border-[#B89450]/35 border-t-[#B89450]" />
          <p className="font-serif text-sm tracking-[0.18em] text-[#7A6852] uppercase italic">
            Preparing Your Invitation
          </p>
        </div>
      </div>
    );
  }

  // Use each template's culturally authentic archetype defaults when browsing the 60-template showcase,
  // and merge live Supabase client EventConfig when viewing a dedicated client event slug (`?event=...`).
  const isDedicatedClientEvent = slug !== 'main' && !userBrowsingCatalog;
  const resolvedContent = resolveInvitationContent(
    activeTemplate,
    isDedicatedClientEvent ? config : null,
    !isDedicatedClientEvent
  );

  const showCatalogBar =
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('hideBrowser') !== 'true' &&
        (!isDedicatedClientEvent ||
          new URLSearchParams(window.location.search).get('gallery') === '1')
      : true;

  return (
    <>
      <InvitationEngine
        template={activeTemplate}
        content={resolvedContent}
        guest={effectiveGuest}
        slug={slug}
        gateOpen={gateOpen}
        onUnlockGate={(withMusic) => void handleUnlockGate(withMusic)}
        onReplayGate={() => {
          window.scrollTo({ top: 0, behavior: 'smooth' });
          setGateOpen(false);
        }}
        musicPlaying={musicPlaying}
        musicEnabled={config.music.enabled}
        onToggleMusic={() => void handleToggleMusic()}
      />

      {showCatalogBar && (
        <TemplateBrowser
          activeTemplate={activeTemplate}
          onSelectTemplate={handleSelectTemplate}
          onReplayGate={() => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
            if (activeTemplate.gate !== 'direct-scroll') {
              setGateOpen(false);
            }
          }}
          demoGuestActive={effectiveGuest.hasExplicitGuest}
          onToggleDemoGuest={handleToggleDemoGuest}
        />
      )}
    </>
  );
}
