import { useState } from 'react';
import { Shirt } from 'lucide-react';
import type { InvitationContent, InvitationTemplateConfig } from '../../types/invitation';

interface DressCodeSectionProps {
  template: InvitationTemplateConfig;
  content: InvitationContent;
}

export function DressCodeSection({ template, content }: DressCodeSectionProps) {
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const activeSwatch = content.dressSwatches[selectedIdx] ?? content.dressSwatches[0];

  if (content.dressSwatches.length === 0) return null;

  return (
    <section data-reveal="section" className="relative px-5 py-8 text-center">
      <div
        className="mx-auto max-w-[345px] rounded-2xl border p-5 shadow-2xs"
        style={{
          borderColor: 'var(--inv-border)',
          backgroundColor: 'var(--inv-surface)',
        }}
      >
        <div
          className="mx-auto inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.24em]"
          style={{
            backgroundColor: 'var(--inv-surface-alt)',
            color: 'var(--inv-accent)',
          }}
        >
          <Shirt className="h-3 w-3" /> What To Wear
        </div>

        <h3
          className="mt-2.5 text-xl font-normal"
          style={{ color: 'var(--inv-ink)', fontFamily: 'var(--font-display)' }}
        >
          {content.dressCodeTitle}
        </h3>

        <p
          className="mx-auto mt-1.5 max-w-[290px] text-xs leading-relaxed"
          style={{ color: 'var(--inv-muted)', fontFamily: 'var(--font-serif)' }}
        >
          {content.dressCodeNote}
        </p>

        {/* Interactive Fabric Swatches */}
        <div className="mt-5 flex items-center justify-center gap-3">
          {content.dressSwatches.map((swatch, idx) => {
            const isSelected = idx === selectedIdx;
            return (
              <button
                key={swatch.name}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className="group relative flex flex-col items-center focus:outline-none"
                aria-label={swatch.name}
              >
                <span
                  className={`h-11 w-11 rounded-full border-2 shadow-sm transition-transform duration-200 ${
                    isSelected ? 'scale-112' : 'hover:scale-105'
                  }`}
                  style={{
                    backgroundColor: swatch.hex,
                    borderColor: isSelected ? template.palette.accent : 'var(--inv-border)',
                  }}
                />
              </button>
            );
          })}
        </div>

        {activeSwatch && (
          <p
            className="mt-3 text-[11px] font-medium tracking-[0.14em] uppercase"
            style={{ color: 'var(--inv-accent)' }}
          >
            {activeSwatch.name}
          </p>
        )}
      </div>
    </section>
  );
}
