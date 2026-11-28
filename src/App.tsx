import { useCallback, useEffect, useState } from 'react';
import { CustomizerDrawer } from './components/CustomizerDrawer';
import { DetailsSection } from './components/DetailsSection';
import { EnvelopeIntro } from './components/EnvelopeIntro';
import { Footer } from './components/Footer';
import { GallerySection } from './components/GallerySection';
import { HeroSection } from './components/HeroSection';
import { MusicPlayer } from './components/MusicPlayer';
import { Navbar } from './components/Navbar';
import { RsvpSection } from './components/RsvpSection';
import { ScheduleSection } from './components/ScheduleSection';
import { StorySection } from './components/StorySection';
import { VenueSection } from './components/VenueSection';
import { useEventConfig } from './hooks/useEventConfig';
import { ambientAudio } from './utils/ambientAudio';

export default function App() {
  const {
    config,
    guestName,
    setGuestName,
    updateConfig,
    switchPreset,
    setTheme,
    resetToDefault,
  } = useEventConfig();

  const [envelopeOpened, setEnvelopeOpened] = useState<boolean>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('edit') === 'true' || params.get('skipIntro') === 'true') {
      return true;
    }
    return !config.envelope.enabled;
  });

  const [customizerOpen, setCustomizerOpen] = useState<boolean>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('edit') === 'true';
  });

  const [musicPlaying, setMusicPlaying] = useState(false);

  // Stop audio on unmount or if music disabled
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
      if (withMusic && config.music.enabled && !ambientAudio.getPlaying()) {
        const ok = await ambientAudio.start(config.music.audioUrl);
        setMusicPlaying(ok);
      }
    },
    [config.music.enabled, config.music.audioUrl]
  );

  return (
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-ink)] transition-colors duration-500">
      {/* Interactive Wax-Seal Envelope Opener */}
      {config.envelope.enabled && (
        <EnvelopeIntro
          config={config}
          guestName={guestName}
          isOpen={envelopeOpened}
          onOpen={handleEnvelopeOpen}
        />
      )}

      {/* Sticky Navigation */}
      <Navbar
        config={config}
        onOpenCustomizer={() => setCustomizerOpen(true)}
        onSwitchPreset={switchPreset}
      />

      {/* Main Editorial Invitation Flow */}
      <main>
        <HeroSection config={config} guestName={guestName} />
        <StorySection config={config} />
        <ScheduleSection config={config} />
        <VenueSection config={config} />
        <GallerySection config={config} />
        <DetailsSection config={config} />
        <RsvpSection config={config} guestName={guestName} />
      </main>

      {/* Footer */}
      <Footer
        config={config}
        onReplayEnvelope={() => {
          window.scrollTo({ top: 0, behavior: 'smooth' });
          setEnvelopeOpened(false);
        }}
        onOpenCustomizer={() => setCustomizerOpen(true)}
      />

      {/* Floating Ambient Music Player */}
      <MusicPlayer
        config={config}
        isPlaying={musicPlaying}
        onToggle={handleToggleMusic}
      />

      {/* Live Visual Customizer Studio */}
      <CustomizerDrawer
        isOpen={customizerOpen}
        onClose={() => setCustomizerOpen(false)}
        config={config}
        guestName={guestName}
        onGuestNameChange={setGuestName}
        onUpdateConfig={updateConfig}
        onSwitchPreset={switchPreset}
        onSetTheme={setTheme}
        onReset={resetToDefault}
      />
    </div>
  );
}

