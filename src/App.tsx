import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { Eye, Heart, Lock, Sliders, Sparkles } from 'lucide-react';
import floralCorner from './assets/botanical-roses-corner.svg';
import { DetailsSection } from './components/DetailsSection';

const CustomizerDrawer = lazy(() =>
  import('./components/CustomizerDrawer').then((m) => ({ default: m.CustomizerDrawer }))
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
import { RsvpSection } from './components/RsvpSection';
import { ScheduleSection } from './components/ScheduleSection';
import { StorySection } from './components/StorySection';
import { VenueSection } from './components/VenueSection';
import { checkIsStudioRoute, useEventConfig } from './hooks/useEventConfig';
import { ambientAudio } from './utils/ambientAudio';
import { buildClientPortalUrl, trackInvitationEvent } from './utils/supabaseClient';

export default function App() {
  const {
    config,
    slug,
    remoteState,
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

  // Flower petals remain still before clicking the envelope, and start falling immediately on click
  const [petalsActive, setPetalsActive] = useState<boolean>(() => {
    const params = new URLSearchParams(window.location.search);
    return checkIsStudioRoute() || params.get('skipIntro') === 'true' || !config.envelope.enabled;
  });

  const [customizerOpen, setCustomizerOpen] = useState<boolean>(checkIsStudioRoute);
  const [musicPlaying, setMusicPlaying] = useState(false);

  // If the host swaps the soundtrack URL/file while music is playing, restart cleanly with the new track
  useEffect(() => {
    if (musicPlaying && config.music.enabled && ambientAudio.getActiveUrl() !== config.music.audioUrl.trim()) {
      void ambientAudio.start(config.music.audioUrl).then((ok) => setMusicPlaying(ok));
    }
  }, [config.music.audioUrl, config.music.enabled, musicPlaying]);

  // When user navigates to #/studio, automatically skip envelope & open the Studio drawer
  useEffect(() => {
    if (isStudioMode) {
      setEnvelopeOpened(true);
      setCustomizerOpen(true);
    } else {
      setCustomizerOpen(false);
    }
  }, [isStudioMode]);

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

  if (isClientPortalMode && !isStudioMode) {
    return (
      <Suspense fallback={null}>
        <ClientPortal initialSlug={slug} onExitPortal={exitClientPortal} />
      </Suspense>
    );
  }

  return (
    <div
      className={`relative min-h-screen bg-[var(--color-bg)] paper-grain text-[var(--color-ink)] transition-colors duration-500 ${
        isStudioMode ? 'pt-11' : ''
      }`}
    >
      {/* Subtle Fixed Botanical Rose Corner Accents framing the embossed stationery canvas */}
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
      {/* =====================================================================
          PRIVATE DESIGNER STUDIO BAR — ONLY RENDERED AT HIDDEN URL (#/studio)
          Regular guests NEVER see this bar or any customize controls.
          ===================================================================== */}
      {isStudioMode && (
        <div className="fixed top-0 inset-x-0 z-40 h-11 bg-[#161310] text-[#f5efe6] border-b border-white/15 px-4 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-400 shrink-0" />
            <span className="font-medium tracking-wide truncate">
              Super Admin <span className="text-white/50 hidden sm:inline">({slug})</span>
            </span>
            {remoteState.hasLocalDraft && (
              <span className="hidden sm:inline-flex items-center rounded-full bg-amber-500/20 border border-amber-400/40 px-2 py-0.5 text-[10px] font-medium text-amber-200">
                Unsaved Draft
              </span>
            )}
            {!remoteState.hasLocalDraft && remoteState.status === 'live' && (
              <span className="hidden sm:inline-flex items-center rounded-full bg-emerald-500/20 border border-emerald-400/40 px-2 py-0.5 text-[10px] font-medium text-emerald-200">
                Live Cloud
              </span>
            )}

            <div className="hidden md:inline-flex items-center rounded-full bg-white/10 p-0.5 ml-2">
              <button
                type="button"
                onClick={() => switchPreset('kandyan-wedding')}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] transition-colors cursor-pointer ${
                  config.eventType === 'kandyan-wedding'
                    ? 'bg-[#c9a46c] text-[#161310] font-semibold'
                    : 'text-white/75 hover:text-white'
                }`}
              >
                <Heart className="h-3 w-3" /> Kandyan Royal
              </button>
              <button
                type="button"
                onClick={() => switchPreset('wedding')}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] transition-colors cursor-pointer ${
                  config.eventType === 'wedding'
                    ? 'bg-[#c9a46c] text-[#161310] font-semibold'
                    : 'text-white/75 hover:text-white'
                }`}
              >
                Western
              </button>
              <button
                type="button"
                onClick={() => switchPreset('birthday')}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] transition-colors cursor-pointer ${
                  config.eventType === 'birthday'
                    ? 'bg-[#c9a46c] text-[#161310] font-semibold'
                    : 'text-white/75 hover:text-white'
                }`}
              >
                <Sparkles className="h-3 w-3" /> Birthday
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={buildClientPortalUrl(slug)}
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-3 py-1 text-[11px] hover:bg-white/15 transition-colors"
              title="Open Client Login Portal for this invitation"
            >
              <Lock className="h-3 w-3 text-[#c9a46c]" />
              <span>Client Portal</span>
            </a>
            <button
              type="button"
              onClick={exitStudioPreview}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-3 py-1 text-[11px] hover:bg-white/15 transition-colors cursor-pointer"
              title="View pure guest experience without Studio controls"
            >
              <Eye className="h-3 w-3" />
              <span className="hidden sm:inline">Guest View</span>
            </button>

            <button
              type="button"
              onClick={() => setCustomizerOpen((o) => !o)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#c9a46c] px-3.5 py-1 text-[11px] font-semibold text-[#161310] hover:brightness-110 transition-all cursor-pointer"
            >
              <Sliders className="h-3 w-3" />
              {customizerOpen ? 'Hide Panel' : 'Open Studio'}
            </button>
          </div>
        </div>
      )}

      {/* Falling Flower Petals — triggered when envelope is clicked & drifts through the screen */}
      <FlowerPetals active={petalsActive} eventType={config.eventType} />

      {/* 3D Tactile Wax-Seal Envelope Opener */}
      {config.envelope.enabled && (
        <EnvelopeIntro
          config={config}
          guestName={guestName}
          isOpen={envelopeOpened}
          onStartOpening={() => {
            setPetalsActive(true);
            if (!isStudioMode) {
              void trackInvitationEvent(slug, 'envelope_open', guestName);
            }
          }}
          onOpen={(withMusic) => {
            setPetalsActive(true);
            void handleEnvelopeOpen(withMusic);
          }}
        />
      )}

      {/* Whisper-Quiet Floating Stationery Navigation & Audio Pill */}
      <FloatingNav
        config={config}
        isMusicPlaying={musicPlaying}
        onToggleMusic={handleToggleMusic}
      />

      {/* Seamless Online Invitation Suite */}
      <main className="relative z-10">
        <HeroSection config={config} guestName={guestName} />
        <StorySection config={config} />
        <ScheduleSection config={config} />
        <VenueSection config={config} />
        <GallerySection config={config} />
        <DetailsSection config={config} />
        <RsvpSection config={config} guestName={guestName} slug={slug} />
      </main>

      {/* Bespoke Monogram Crest Footer */}
      <Footer
        config={config}
        onReplayEnvelope={() => {
          window.scrollTo({ top: 0, behavior: 'smooth' });
          setPetalsActive(false);
          setEnvelopeOpened(false);
        }}
      />

      {/* Hidden Studio Drawer — Lazy-loaded ONLY when Studio URL is active */}
      {isStudioMode && (
        <Suspense fallback={null}>
          <CustomizerDrawer
            isOpen={customizerOpen}
            onClose={() => setCustomizerOpen(false)}
            config={config}
            eventSlug={slug}
            remoteState={remoteState}
            onSwitchSlug={switchEventSlug}
            onCloudSaved={markCloudSaved}
            onDiscardDraft={discardDraftAndReloadLive}
            guestName={guestName}
            onGuestNameChange={setGuestName}
            onUpdateConfig={updateConfig}
            onSwitchPreset={switchPreset}
            onSetTheme={setTheme}
            onReset={resetToDefault}
          />
        </Suspense>
      )}
    </div>
  );
}
