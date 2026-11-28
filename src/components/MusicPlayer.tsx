import { Volume2, VolumeX } from 'lucide-react';
import type { EventConfig } from '../types/event';

interface MusicPlayerProps {
  config: EventConfig;
  isPlaying: boolean;
  onToggle: () => void;
}

export function MusicPlayer({ config, isPlaying, onToggle }: MusicPlayerProps) {
  if (!config.music.enabled) return null;

  return (
    <div className="fixed bottom-5 right-5 z-40">
      <button
        type="button"
        onClick={onToggle}
        aria-label={isPlaying ? 'Pause ambient music' : 'Play ambient music'}
        title={`${config.music.trackTitle} — ${config.music.artist}`}
        className="group flex items-center gap-3 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)]/92 backdrop-blur-md pl-3.5 pr-4 py-2.5 shadow-lg transition-all hover:border-[var(--color-accent)] cursor-pointer"
      >
        <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-accent)] text-white">
          {isPlaying ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        </span>

        <div className="hidden sm:block text-left pr-1">
          <div className="text-[11px] font-medium text-[var(--color-ink)] leading-tight max-w-[150px] truncate">
            {config.music.trackTitle}
          </div>
          <div className="text-[10px] text-[var(--color-muted)] leading-tight">
            {isPlaying ? 'Playing ambiance' : 'Play ambiance'}
          </div>
        </div>

        {/* Equalizer bars */}
        <div className="flex items-end gap-[2px] h-3.5 w-4" aria-hidden="true">
          {[0.4, 0.9, 0.6].map((h, i) => (
            <span
              key={i}
              className={`w-[3px] rounded-full bg-[var(--color-accent)] transition-all ${
                isPlaying ? 'animate-pulse' : 'opacity-35'
              }`}
              style={{
                height: isPlaying ? `${Math.round(h * 100)}%` : '30%',
                animationDelay: `${i * 180}ms`,
              }}
            />
          ))}
        </div>
      </button>
    </div>
  );
}

