import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { InvitationEngine } from './components/InvitationEngine';
import { TemplateBrowser } from './components/TemplateBrowser';
import {
  getTemplateById,
  normalizeTemplateId,
  resolveCustomizedTemplate,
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

type PublicRouteKind =
  | { mode: 'catalog' }
  | { mode: 'sample'; templateId: string }
  | { mode: 'customer' };

function parsePublicRoute(): PublicRouteKind {
  if (typeof window === 'undefined') return { mode: 'customer' };

  const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
  const hash = window.location.hash.toLowerCase();
  const params = new URLSearchParams(window.location.search);

  // 1. Dedicated 60-Template Showcase Page: /templates, #/templates, or ?gallery=1
  if (
    pathname === '/templates' ||
    hash === '#/templates' ||
    params.get('gallery') === '1'
  ) {
    return { mode: 'catalog' };
  }

  // 2. Live Template Sample Preview: /samples/<slug> or ?template=<slug>
  if (pathname.startsWith('/samples/')) {
    const rawSlug = decodeURIComponent(pathname.slice('/samples/'.length).split('/')[0] || '');
    return { mode: 'sample', templateId: normalizeTemplateId(rawSlug) };
  }
  const queryTemplate = params.get('template');
  if (queryTemplate) {
    return { mode: 'sample', templateId: normalizeTemplateId(queryTemplate) };
  }

  // 3. Real Customer Invitation (/i/<slug>, /<slug>, /?event=<slug>, or /)
  return { mode: 'customer' };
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

  const [publicRoute, setPublicRoute] = useState<PublicRouteKind>(parsePublicRoute);

  useEffect(() => {
    const syncRoute = () => setPublicRoute(parsePublicRoute());
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  const activeTemplate = useMemo(() => {
    if (publicRoute.mode === 'sample') {
      return getTemplateById(publicRoute.templateId);
    }
    return resolveCustomizedTemplate(
      getTemplateById(normalizeTemplateId(config.themeId)),
      config
    );
  }, [config, publicRoute]);

  const [urlGuest, setUrlGuest] = useState<GuestContext>(() =>
    parseGuestFromUrl(guestName || 'Honoured Guest')
  );
  const [demoGuestActive, setDemoGuestActive] = useState<boolean>(
    () => parseGuestFromUrl().hasExplicitGuest
  );

  const effectiveGuest: GuestContext = useMemo(() => {
    if (urlGuest.hasExplicitGuest) return urlGuest;
    if (publicRoute.mode === 'sample' && demoGuestActive) {
      return {
        name: 'Mr. & Mrs. Silva',
        seats: 2,
        hasExplicitGuest: true,
      };
    }
    if (guestName?.trim()) {
      return {
        name: guestName.trim(),
        seats: 2,
        hasExplicitGuest: true,
      };
    }
    return {
      name: 'Honoured Guest',
      seats: 2,
      hasExplicitGuest: false,
    };
  }, [demoGuestActive, guestName, publicRoute.mode, urlGuest]);

  const [gateOpen, setGateOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    if (checkIsStudioRoute() || params.get('skipIntro') === 'true') {
      return true;
    }
    if (publicRoute.mode === 'customer' && !config.envelope.enabled) {
      return true;
    }
    return activeTemplate.gate === 'direct-scroll';
  });

  // Ensure direct-scroll templates or envelope-disabled customer events open automatically
  useEffect(() => {
    const skipIntro =
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('skipIntro') === 'true';
    if (skipIntro || activeTemplate.gate === 'direct-scroll') {
      setGateOpen(true);
    } else if (publicRoute.mode === 'customer' && !config.envelope.enabled) {
      setGateOpen(true);
    }
  }, [activeTemplate.gate, config.envelope.enabled, publicRoute.mode]);

  const [musicPlaying, setMusicPlaying] = useState(false);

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
    if (!isStudioMode && !isClientPortalMode && publicRoute.mode === 'customer') {
      void trackInvitationEvent(slug, 'page_view', effectiveGuest.name);
    }
  }, [isStudioMode, isClientPortalMode, publicRoute.mode, slug, effectiveGuest.name]);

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
      const ok = await ambientAudio.start(
        publicRoute.mode === 'customer' ? config.music.audioUrl : ''
      );
      setMusicPlaying(ok);
    }
  }, [config.music.audioUrl, publicRoute.mode]);

  const handleUnlockGate = useCallback(
    async (playAudio: boolean) => {
      setGateOpen(true);
      if (!isStudioMode && publicRoute.mode === 'customer') {
        void trackInvitationEvent(slug, 'envelope_open', effectiveGuest.name);
      }
      const allowMusic =
        publicRoute.mode === 'customer'
          ? config.music.enabled && activeTemplate.features.music
          : activeTemplate.features.music;

      if (playAudio && allowMusic && !ambientAudio.getPlaying()) {
        const ok = await ambientAudio.start(
          publicRoute.mode === 'customer' ? config.music.audioUrl : ''
        );
        setMusicPlaying(ok);
      }
    },
    [
      activeTemplate.features.music,
      config.music.audioUrl,
      config.music.enabled,
      effectiveGuest.name,
      isStudioMode,
      publicRoute.mode,
      slug,
    ]
  );

  const handleSelectSampleTemplate = useCallback((nextId: string, replayGate = true) => {
    const resolved = getTemplateById(nextId);
    const nextUrl = new URL(window.location.origin + `/samples/${resolved.id}`);
    const currentParams = new URLSearchParams(window.location.search);
    if (currentParams.get('skipIntro') === 'true') {
      nextUrl.searchParams.set('skipIntro', 'true');
    }
    if (currentParams.get('guest')) {
      nextUrl.searchParams.set('guest', currentParams.get('guest')!);
    }
    if (currentParams.get('seats')) {
      nextUrl.searchParams.set('seats', currentParams.get('seats')!);
    }
    window.history.pushState({}, '', nextUrl.toString());
    setPublicRoute({ mode: 'sample', templateId: resolved.id });
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });

    if (currentParams.get('skipIntro') === 'true' || resolved.gate === 'direct-scroll') {
      setGateOpen(true);
    } else if (replayGate) {
      setGateOpen(false);
    }
  }, []);

  const handleOpenCatalogPage = useCallback(() => {
    ambientAudio.stop();
    setMusicPlaying(false);
    window.history.pushState({}, '', '/templates');
    setPublicRoute({ mode: 'catalog' });
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const handleToggleDemoGuest = useCallback(() => {
    const url = new URL(window.location.href);
    if (demoGuestActive || urlGuest.hasExplicitGuest) {
      url.searchParams.delete('guest');
      url.searchParams.delete('seats');
      window.history.replaceState({}, '', url.toString());
      setUrlGuest({ name: 'Honoured Guest', seats: 2, hasExplicitGuest: false });
      setDemoGuestActive(false);
    } else {
      url.searchParams.set('guest', 'Mr. & Mrs. Silva');
      url.searchParams.set('seats', '2');
      window.history.replaceState({}, '', url.toString());
      setUrlGuest(parseGuestFromUrl());
      setDemoGuestActive(true);
    }
  }, [demoGuestActive, urlGuest.hasExplicitGuest]);

  // 1. Agency Super Admin Studio (#/admin or #/studio)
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

  // 2. Client Self-Service Portal (#/client or #/portal)
  if (isClientPortalMode) {
    return (
      <Suspense fallback={null}>
        <ClientPortal initialSlug={slug} onExitPortal={exitClientPortal} />
      </Suspense>
    );
  }

  // 3. Dedicated 60-Template Public Showcase Page (/templates)
  if (publicRoute.mode === 'catalog') {
    return (
      <TemplateBrowser
        mode="page"
        activeTemplate={activeTemplate}
        onSelectTemplate={handleSelectSampleTemplate}
        onOpenCatalogPage={handleOpenCatalogPage}
        onReplayGate={() => {}}
        demoGuestActive={demoGuestActive}
        onToggleDemoGuest={handleToggleDemoGuest}
      />
    );
  }

  // 4. Serene Preloader While Hydrating Real Customer Slug From Supabase
  if (publicRoute.mode === 'customer' && isInitialHydrating) {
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

  // Customer routes merge live Supabase `config`; Sample routes showcase authentic archetype content
  const resolvedContent =
    publicRoute.mode === 'sample'
      ? resolveInvitationContent(activeTemplate, null, true)
      : resolveInvitationContent(activeTemplate, config, false);

  return (
    <>
      {publicRoute.mode === 'sample' && (
        <TemplateBrowser
          mode="sample-bar"
          activeTemplate={activeTemplate}
          onSelectTemplate={handleSelectSampleTemplate}
          onOpenCatalogPage={handleOpenCatalogPage}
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

      <InvitationEngine
        template={activeTemplate}
        content={resolvedContent}
        guest={effectiveGuest}
        slug={publicRoute.mode === 'customer' ? slug : 'sample'}
        gateOpen={gateOpen}
        onUnlockGate={(withMusic) => void handleUnlockGate(withMusic)}
        musicPlaying={musicPlaying}
        musicEnabled={publicRoute.mode === 'customer' ? config.music.enabled : true}
        onToggleMusic={() => void handleToggleMusic()}
      />
    </>
  );
}
