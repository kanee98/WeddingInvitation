import { useState } from 'react';
import { ChevronDown, ExternalLink, Gift, HelpCircle } from 'lucide-react';
import type { InvitationContent, InvitationTemplateConfig } from '../../types/invitation';

interface RegistryFaqSectionProps {
  template: InvitationTemplateConfig;
  content: InvitationContent;
}

export function RegistryFaqSection({ template, content }: RegistryFaqSectionProps) {
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);
  const showRegistry = content.sectionsEnabled.registry && (content.registryNote || (content.registryLinks?.length ?? 0) > 0);
  const showFaq = content.sectionsEnabled.faq && (content.faqItems?.length ?? 0) > 0;

  if (!showRegistry && !showFaq) return null;

  return (
    <section data-reveal="section" className="relative px-5 py-6 space-y-6">
      {showRegistry && (
        <div
          className="mx-auto max-w-[345px] rounded-3xl border p-5 text-center shadow-2xs"
          style={{ borderColor: 'var(--inv-border)', backgroundColor: 'var(--inv-surface)' }}
        >
          <div
            className="mx-auto inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.24em]"
            style={{ backgroundColor: 'var(--inv-surface-alt)', color: 'var(--inv-accent)' }}
          >
            <Gift className="h-3 w-3" /> Gift Wishes &amp; Registry
          </div>

          {content.registryNote && (
            <p
              className="mt-3 text-xs leading-relaxed"
              style={{ color: 'var(--inv-muted)', fontFamily: 'var(--font-serif)' }}
            >
              {content.registryNote}
            </p>
          )}

          {content.registryLinks && content.registryLinks.length > 0 && (
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {content.registryLinks.map((lnk) => (
                <a
                  key={lnk.id}
                  href={lnk.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-[11px] font-semibold"
                  style={{ borderColor: template.palette.accent, color: 'var(--inv-accent)' }}
                >
                  {lnk.label} <ExternalLink className="h-3 w-3" />
                </a>
              ))}
            </div>
          )}
        </div>
      )}

      {showFaq && content.faqItems && (
        <div
          className="mx-auto max-w-[345px] rounded-3xl border p-5 shadow-2xs"
          style={{ borderColor: 'var(--inv-border)', backgroundColor: 'var(--inv-surface)' }}
        >
          <div className="text-center">
            <span
              className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.26em]"
              style={{ color: 'var(--inv-accent)' }}
            >
              <HelpCircle className="h-3 w-3" /> Guest Q&amp;A
            </span>
          </div>

          <div className="mt-3 divide-y" style={{ borderColor: 'var(--inv-border)' }}>
            {content.faqItems.map((item) => {
              const isOpen = openFaqId === item.id;
              return (
                <div key={item.id} className="py-2.5">
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                    className="flex w-full items-center justify-between gap-2 text-left text-xs font-semibold cursor-pointer"
                    style={{ color: 'var(--inv-ink)' }}
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                      style={{ color: 'var(--inv-muted)' }}
                    />
                  </button>
                  {isOpen && (
                    <p
                      className="mt-1.5 text-xs leading-relaxed"
                      style={{ color: 'var(--inv-muted)', fontFamily: 'var(--font-serif)' }}
                    >
                      {item.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
