import { Mail, MailOpen, Phone } from 'lucide-react';
import type { EventConfig } from '../types/event';
import { BotanicalDivider, CrestOrnament } from './Ornament';

interface FooterProps {
  config: EventConfig;
  onReplayEnvelope: () => void;
}

export function Footer({ config, onReplayEnvelope }: FooterProps) {
  return (
    <footer className="border-t border-[var(--color-border)] bg-[var(--color-bg)] pt-20 pb-28 px-6 text-center paper-grain">
      <div className="mx-auto max-w-3xl flex flex-col items-center">
        <CrestOrnament monogram={config.footer.monogram} />

        <p className="mt-5 font-serif-display italic text-xl sm:text-2xl text-[var(--color-muted)] max-w-lg">
          {config.footer.closingLine}
        </p>

        {config.footer.hashtag && (
          <p className="mt-5 text-xs tracking-[0.28em] uppercase text-[var(--color-accent)]">
            {config.footer.hashtag}
          </p>
        )}

        <BotanicalDivider className="my-8" />

        {(config.footer.contactEmail || config.footer.contactPhone) && (
          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-[var(--color-muted)]">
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

        {config.envelope.enabled && (
          <button
            type="button"
            onClick={onReplayEnvelope}
            className="mt-8 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.22em] text-[var(--color-muted)]/80 hover:text-[var(--color-accent)] transition-colors cursor-pointer"
          >
            <MailOpen className="h-3.5 w-3.5" />
            Reopen Envelope
          </button>
        )}
      </div>
    </footer>
  );
}
