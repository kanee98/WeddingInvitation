import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import floralCorner from './assets/botanical-roses-corner.svg';
import { DetailsSection } from './components/DetailsSection';
import { resolveThemeArtwork } from './config/themeArtworks';

const SuperAdminDashboard = lazy(() =>
  import('./components/SuperAdminDashboard').then((m) => ({ default: m.SuperAdminDashboard }))
);
const ClientPortal = lazy(() =>
  import('./components/ClientPortal').then((m) => ({ default: m.ClientPortal }))
);
import { EnvelopeIntro } from './components/EnvelopeIntro';
import { FloatingNav } from './components/FloatingNav';
import { FlowerPetals } from './components/FlowerPetals';
import { Footer } from './components/Footer';
import { GallerySection } from './components/GallerySection';
import { HeroSection } from './components/HeroSection';
import { InvitationCanvasShell } from './components/InvitationCanvasShell';
import { RsvpSection } from './components/RsvpSection';
import { ScheduleSection } from './components/ScheduleSection';
import { StorySection } from './components/StorySection';
import { VenueSection } from './components/VenueSection';
import { checkIsStudioRoute, useEventConfig } from './hooks/useEventConfig';
import { ambientAudio } from './utils/ambientAudio';
import { trackInvitationEvent } from './utils/supabaseClient';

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

  const [envelopeOpened, setEnvelopeOpened] = useState<boolean>(() => {
    const params = new URLSearchParams(window.location.search);
    if (checkIsStudioRoute() || params.get('skipIntro') === 'true') {
      return true;
    }
    return !config.envelope.enabled;
  });

  // Defer mounting the full long-scroll invitation DOM until the guest unseals or skips the envelope
  const [envelopeOpening, setEnvelopeOpening] = useState<boolean>(envelopeOpened);

  // Flower petals remain still before clicking the envelope, and start falling immediately on click
  const [petalsActive, setPetalsActive] = useState<boolean>(() => {
    const params = new URLSearchParams(window.location.search);
    return checkIsStudioRoute() || params.get('skipIntro') === 'true' || !config.envelope.enabled;
  });

  const [musicPlaying, setMusicPlaying] = useState(false);

  // If the host swaps the soundtrack URL/file while music is playing, restart cleanly with the new track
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
    if (!config.envelope.enabled) {
      setEnvelopeOpened(true);
      setPetalsActive(true);
    }
  }, [config.envelope.enabled]);

  // Track anonymous guest page views (skipped inside Super Admin & Client Portal)
  useEffect(() => {
    if (!isStudioMode && !isClientPortalMode) {
      void trackInvitationEvent(slug, 'page_view', guestName);
    }
  }, [isStudioMode, isClientPortalMode, slug, guestName]);

  useEffect(() => {
    if (!config.music.enabled && musicPlaying) {
      ambientAudio.stop();
      setMusicPlaying(false);
    }
  }, [config.music.enabled, musicPlaying]);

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

  const handleEnvelopeOpen = useCallback(
    async (withMusic: boolean) => {
      setEnvelopeOpened(true);
      if (!isStudioMode) {
        void trackInvitationEvent(slug, 'envelope_open', guestName);
      }
      if (withMusic && config.music.enabled && !ambientAudio.getPlaying()) {
        const ok = await ambientAudio.start(config.music.audioUrl);
        setMusicPlaying(ok);
      }
    },
    [config.music.enabled, config.music.audioUrl, isStudioMode, slug, guestName]
  );

  // Full-Page Agency Super Admin Dashboard (#/admin or #/studio)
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

  // Dynamic, Design-Matched Client Portal (#/client or #/portal)
  if (isClientPortalMode) {
    return (
      <Suspense fallback={null}>
        <ClientPortal initialSlug={slug} onExitPortal={exitClientPortal} />
      </Suspense>
    );
  }

  const artwork = resolveThemeArtwork(config);
  const shouldRenderFullBody = !config.envelope.enabled || envelopeOpened || envelopeOpening;

  // Serene silk preloader on uncached first-time visits so wrong preset theme never flashes during initial load
  if (isInitialHydrating) {
    return (
      <div className="min-h-[100svh] flex items-center justify-center bg-[#FAF7F2] text-[#6B5A45]">
        <div className="flex flex-col items-center gap-4 text-center px-6">
          <span className="h-10 w-10 rounded-full border-2 border-[#B89450]/35 border-t-[#B89450] animate-spin" />
          <p className="font-serif-display italic text-sm tracking-[0.18em] uppercase text-[#7A6852]">
            Preparing Your Invitation
          </p>
        </div>
      </div>
    );
  }

  // Pure Guest Invitation View (zero admin/dashboard chrome loaded)
  return (
    <InvitationCanvasShell config={config}>
      {artwork.preserveEditorialHero && (
        <>
          <img
            src={floralCorner}
            alt=""
            aria-hidden="true"
            className="pointer-events-none fixed -top-10 -right-10 w-44 sm:w-64 opacity-25 rotate-180 z-0 select-none"
          />
          <img
            src={floralCorner}
            alt=""
            aria-hidden="true"
            className="pointer-events-none fixed -bottom-10 -left-10 w-44 sm:w-64 opacity-25 z-0 select-none"
          />
        </>
      )}

      <FlowerPetals
        active={petalsActive}
        eventType={config.eventType}
        particleStyle={config.particleStyle}
      />

      {config.envelope.enabled && (
        <EnvelopeIntro
          config={config}
          guestName={guestName}
          isOpen={envelopeOpened}
          onStartOpening={() => {
            setEnvelopeOpening(true);
            setPetalsActive(true);
            void trackInvitationEvent(slug, 'envelope_open', guestName);
          }}
          onOpen={(withMusic) => {
            setEnvelopeOpening(true);
            setPetalsActive(true);
            void handleEnvelopeOpen(withMusic);
          }}
        />
      )}

      {shouldRenderFullBody && (
        <>
          <FloatingNav
            config={config}
            isMusicPlaying={musicPlaying}
            onToggleMusic={handleToggleMusic}
          />

          <main className="relative z-10">
            <HeroSection config={config} guestName={guestName} />
            <StorySection config={config} />
            <ScheduleSection config={config} />
            <VenueSection config={config} />
            <GallerySection config={config} />
            <DetailsSection config={config} />
            <RsvpSection config={config} guestName={guestName} slug={slug} />
          </main>

          <Footer
            config={config}
            onReplayEnvelope={() => {
              window.scrollTo({ top: 0, behavior: 'smooth' });
              setPetalsActive(false);
              setEnvelopeOpening(false);
              setEnvelopeOpened(false);
            }}
          />
        </>
      )}
    </InvitationCanvasShell>
  );
}
