import { useEffect, useState } from 'react';
import { Calendar, Home, Image as ImageIcon, Mail, MapPin, Music2, VolumeX } from 'lucide-react';
import type { InvitationTemplateConfig } from '../types/invitation';

interface FloatingDockProps {
  template: InvitationTemplateConfig;
  musicEnabled: boolean;
  musicPlaying: boolean;
  onToggleMusic: () => void;
  contained?: boolean;
}

const NAV_ITEMS = [
  { id: 'hero', label: 'Home', icon: Home },
  { id: 'schedule', label: 'Events', icon: Calendar },
  { id: 'gallery', label: 'Gallery', icon: ImageIcon },
  { id: 'venue', label: 'Venue', icon: MapPin },
  { id: 'rsvp', label: 'RSVP', icon: Mail },
] as const;

export function FloatingDock({
  template,
  musicEnabled,
  musicPlaying,
  onToggleMusic,
  contained = false,
}: FloatingDockProps) {
  const [activeId, setActiveId] = useState<string>('hero');
  const isDark = template.palette.mode === 'dark';

  useEffect(() => {
    if (contained) return;
    const onScroll = () => {
      const scrollMid = window.scrollY + window.innerHeight * 0.42;
      let current = 'hero';
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (el && el.offsetTop <= scrollMid) {
          current = item.id;
        }
      }
      setActiveId(current);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [contained]);

  const scrollToSection = (id: string) => {
    setActiveId(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  if (contained) return null;

  return (
    <>
      {/* Floating Circular Music Note Button (Bottom-Right inside 430px viewport) */}
      {musicEnabled && template.features.music && (
        <div className="pointer-events-none fixed inset-x-0 bottom-20 z-40 mx-auto flex max-w-[430px] justify-end px-4">
          <button
            type="button"
            onClick={onToggleMusic}
            aria-label={musicPlaying ? 'Pause music' : 'Play music'}
            style={{
              backgroundColor: template.palette.accent,
              color: isDark ? '#111318' : '#FFFDF9',
            }}
            className="pointer-events-auto relative flex h-11 w-11 items-center justify-center rounded-full shadow-lg transition hover:scale-105 cursor-pointer"
          >
            {musicPlaying && (
              <span
                className="absolute inset-0 animate-ping rounded-full opacity-30"
                style={{ backgroundColor: template.palette.accent }}
              />
            )}
            {musicPlaying ? <Music2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 opacity-80" />}
          </button>
        </div>
      )}

      {/* Floating Pill Navigation Dock (Matching Screenshot 3) */}
      <nav
        aria-label="Invitation sections"
        className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4"
      >
        <div
          style={{
            backgroundColor: isDark ? 'rgba(14, 18, 28, 0.88)' : 'rgba(253, 250, 243, 0.92)',
            borderColor: 'var(--inv-border)',
          }}
          className="pointer-events-auto flex items-center gap-2 rounded-full border px-3 py-2 shadow-[0_12px_32px_rgba(0,0,0,0.18)] backdrop-blur-md"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                aria-label={item.label}
                title={item.label}
                style={
                  isActive
                    ? {
                        backgroundColor: template.palette.accent,
                        color: isDark ? '#111318' : '#FFFDF9',
                      }
                    : {
                        color: 'var(--inv-accent)',
                      }
                }
                className={`flex h-9 w-9 items-center justify-center rounded-full transition-all cursor-pointer ${
                  isActive ? 'shadow-sm scale-105' : 'hover:opacity-75'
                }`}
              >
                <Icon className="h-4 w-4" />
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
