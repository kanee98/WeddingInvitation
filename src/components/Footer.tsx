import { Mail, MailOpen, Phone, SlidersHorizontal } from 'lucide-react';
import type { EventConfig } from '../types/event';

interface FooterProps {
  config: EventConfig;
  onReplayEnvelope: () => void;
  onOpenCustomizer: () => void;
}

export function Footer({ config, onReplayEnvelope, onOpenCustomizer }: FooterProps) {
  return (
    <footer className="border-t border-[var(--color-border)] bg-[var(--color-bg)] py-16 px-6 text-center">
      <div className="mx-auto max-w-4xl">
        <div className="font-serif-display text-4xl sm:text-5xl font-light tracking-[0.16em] text-[var(--color-ink)]">
          {config.footer.monogram}
        </div>
        <p className="mt-4 font-serif-display italic text-xl text-[var(--color-muted)]">
          {config.footer.closingLine}
        </p>

        {config.footer.hashtag && (
          <div className="mt-5 inline-block rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-1.5 text-xs tracking-[0.2em] uppercase text-[var(--color-accent)]">
            {config.footer.hashtag}
          </div>
        )}

        {/* Contact Row */}
        {(config.footer.contactEmail || config.footer.contactPhone) && (
          <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-[var(--color-muted)]">
            {config.footer.contactEmail && (
              <a
                href={`mailto:${config.footer.contactEmail}`}
                className="inline-flex items-center gap-1.5 hover:text-[var(--color-ink)] transition-colors"
              >
                <Mail className="h-3.5 w-3.5 text-[var(--color-accent)]" />
                {config.footer.contactEmail}
              </a>
            )}
            {config.footer.contactPhone && (
              <a
                href={`tel:${config.footer.contactPhone.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-1.5 hover:text-[var(--color-ink)] transition-colors"
              >
                <Phone className="h-3.5 w-3.5 text-[var(--color-accent)]" />
                {config.footer.contactPhone}
              </a>
            )}
          </div>
        )}

        {/* Utility Actions */}
        <div className="mt-10 pt-8 border-t border-[var(--color-border)] flex flex-wrap items-center justify-center gap-4 text-xs text-[var(--color-muted)]">
          {config.envelope.enabled && (
            <button
              type="button"
              onClick={onReplayEnvelope}
              className="inline-flex items-center gap-1.5 hover:text-[var(--color-ink)] transition-colors cursor-pointer"
            >
              <MailOpen className="h-3.5 w-3.5 text-[var(--color-accent)]" />
              Replay Envelope Intro
            </button>
          )}
          <span className="opacity-30">•</span>
          <button
            type="button"
            onClick={onOpenCustomizer}
            className="inline-flex items-center gap-1.5 hover:text-[var(--color-ink)] transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-[var(--color-accent)]" />
            Customize This Invitation
          </button>
        </div>
      </div>
    </footer>
  );
}

