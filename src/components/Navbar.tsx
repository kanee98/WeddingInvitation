import { useEffect, useState } from 'react';
import { Menu, SlidersHorizontal, X, Sparkles, Heart } from 'lucide-react';
import type { EventConfig, EventType } from '../types/event';

interface NavbarProps {
  config: EventConfig;
  onOpenCustomizer: () => void;
  onSwitchPreset: (type: EventType) => void;
}

export function Navbar({ config, onOpenCustomizer, onSwitchPreset }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navItems = [
    config.story.enabled ? { href: '#story', label: config.eventType === 'wedding' ? 'Story' : 'Highlights' } : null,
    config.schedule.enabled ? { href: '#schedule', label: 'Schedule' } : null,
    config.venue.enabled ? { href: '#venue', label: 'Venue' } : null,
    config.gallery.enabled ? { href: '#gallery', label: 'Gallery' } : null,
    config.dressCode.enabled || config.registry.enabled || config.faq.enabled
      ? { href: '#details', label: 'Details' }
      : null,
  ].filter(Boolean) as Array<{ href: string; label: string }>;

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-[var(--color-bg)]/90 backdrop-blur-md border-b border-[var(--color-border)] py-3 shadow-sm'
          : 'bg-gradient-to-b from-black/45 to-transparent py-5'
      }`}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* Monogram */}
        <a
          href="#top"
          className={`font-serif-display text-xl sm:text-2xl tracking-[0.14em] transition-colors ${
            scrolled ? 'text-[var(--color-ink)]' : 'text-white'
          }`}
        >
          {config.footer.monogram}
        </a>

        {/* Desktop Nav */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={`text-xs uppercase tracking-[0.2em] transition-colors hover:text-[var(--color-accent)] ${
                scrolled ? 'text-[var(--color-muted)]' : 'text-white/85'
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Quick Wedding / Birthday mode switcher */}
          <div
            className={`hidden lg:inline-flex items-center rounded-full p-0.5 border text-[11px] ${
              scrolled
                ? 'border-[var(--color-border)] bg-[var(--color-surface-alt)]'
                : 'border-white/25 bg-black/25 backdrop-blur-md'
            }`}
            role="group"
            aria-label="Event template mode"
          >
            <button
              type="button"
              onClick={() => onSwitchPreset('wedding')}
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 transition-all cursor-pointer ${
                config.eventType === 'wedding'
                  ? 'bg-[var(--color-accent)] text-white shadow-sm'
                  : scrolled
                    ? 'text-[var(--color-muted)] hover:text-[var(--color-ink)]'
                    : 'text-white/80 hover:text-white'
              }`}
            >
              <Heart className="h-3 w-3" />
              Wedding
            </button>
            <button
              type="button"
              onClick={() => onSwitchPreset('birthday')}
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 transition-all cursor-pointer ${
                config.eventType === 'birthday'
                  ? 'bg-[var(--color-accent)] text-white shadow-sm'
                  : scrolled
                    ? 'text-[var(--color-muted)] hover:text-[var(--color-ink)]'
                    : 'text-white/80 hover:text-white'
              }`}
            >
              <Sparkles className="h-3 w-3" />
              Birthday
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenCustomizer}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.14em] border transition-all cursor-pointer ${
              scrolled
                ? 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)] hover:border-[var(--color-accent)]'
                : 'border-white/35 bg-white/15 text-white backdrop-blur-md hover:bg-white/25'
            }`}
            title="Customize names, photos, dates, venue, and theme"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Customize</span>
          </button>

          {config.rsvp.enabled && (
            <a
              href="#rsvp"
              className="inline-flex items-center rounded-full bg-[var(--color-accent)] px-4 sm:px-5 py-2 text-[11px] font-medium uppercase tracking-[0.18em] text-white shadow-sm transition-transform hover:scale-[1.02] hover:brightness-110"
            >
              RSVP
            </a>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className={`md:hidden p-2 rounded-full cursor-pointer ${
              scrolled ? 'text-[var(--color-ink)]' : 'text-white'
            }`}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[var(--color-border)] bg-[var(--color-bg)]/98 backdrop-blur-xl px-6 py-5 space-y-4 shadow-xl">
          <div className="flex items-center gap-2 pb-3 border-b border-[var(--color-border)]">
            <button
              type="button"
              onClick={() => {
                onSwitchPreset('wedding');
                setMobileOpen(false);
              }}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-medium cursor-pointer ${
                config.eventType === 'wedding'
                  ? 'bg-[var(--color-accent)] text-white'
                  : 'bg-[var(--color-surface-alt)] text-[var(--color-muted)]'
              }`}
            >
              <Heart className="h-3.5 w-3.5" />
              Wedding Preset
            </button>
            <button
              type="button"
              onClick={() => {
                onSwitchPreset('birthday');
                setMobileOpen(false);
              }}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-medium cursor-pointer ${
                config.eventType === 'birthday'
                  ? 'bg-[var(--color-accent)] text-white'
                  : 'bg-[var(--color-surface-alt)] text-[var(--color-muted)]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Birthday Preset
            </button>
          </div>
          <div className="flex flex-col gap-3">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="text-sm uppercase tracking-[0.2em] text-[var(--color-ink)] py-1"
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}

