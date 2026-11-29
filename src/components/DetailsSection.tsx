import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { resolveThemeArtwork } from '../config/themeArtworks';
import type { EventConfig } from '../types/event';
import { BotanicalDivider } from './Ornament';

interface DetailsSectionProps {
  config: EventConfig;
}

export function DetailsSection({ config }: DetailsSectionProps) {
  const [openFaqId, setOpenFaqId] = useState<string | null>(config.faq.items[0]?.id ?? null);
  const artwork = resolveThemeArtwork(config);

  if (!config.dressCode.enabled && !config.registry.enabled && !config.faq.enabled) {
    return null;
  }

  return (
    <section id="details" className="py-24 sm:py-36 px-6 paper-grain">
      <div className="mx-auto max-w-5xl space-y-28">
        {/* Finery / Dress Code Insert Card */}
        {config.dressCode.enabled && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="relative stationery-card rounded-3xl p-8 sm:p-14 text-center overflow-hidden"
            style={{
              backgroundImage: `url(${artwork.heroTextureUrl ?? artwork.cardTextureUrl})`,
              backgroundSize: artwork.heroTextureUrl ? 'cover' : '280px 280px',
              backgroundPosition: 'center',
            }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background: artwork.isDarkSurface
                  ? 'rgba(10, 12, 16, 0.52)'
                  : 'rgba(255, 252, 246, 0.84)',
              }}
            />
            <div className="relative z-10">
            <p className="text-[11px] tracking-[0.34em] uppercase text-[var(--color-accent)]">
              {config.dressCode.eyebrow}
            </p>
            <h2 className="mt-3 font-serif-display text-3xl sm:text-5xl font-light text-[var(--color-ink)]">
              {config.dressCode.title}
            </h2>
            <BotanicalDivider className="my-5" />
            <p className="mx-auto max-w-2xl text-sm sm:text-base leading-8 text-[var(--color-muted)]">
              {config.dressCode.description}
            </p>

            {/* Overlapping Silk Swatch Medallions */}
            {config.dressCode.palette.length > 0 && (
              <div className="mt-10 flex flex-wrap items-center justify-center gap-5 sm:gap-7">
                {config.dressCode.palette.map((swatch) => (
                  <div key={swatch.name} className="flex flex-col items-center group">
                    <span
                      className="h-14 w-14 sm:h-16 sm:w-16 rounded-full border-2 border-[var(--color-surface)] ring-1 ring-[var(--color-border)] shadow-md transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-105"
                      style={{ backgroundColor: swatch.hex }}
                      title={swatch.name}
                    />
                    <span className="mt-2.5 text-[11px] tracking-[0.14em] uppercase text-[var(--color-muted)]">
                      {swatch.name}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {config.dressCode.note && (
              <p className="mx-auto mt-8 max-w-xl font-serif-display italic text-base sm:text-lg text-[var(--color-muted)]">
                {config.dressCode.note}
              </p>
            )}
            </div>
          </motion.div>
        )}

        {/* Wishes & Registry */}
        {config.registry.enabled && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="text-center max-w-2xl mx-auto">
              <p className="text-[11px] tracking-[0.34em] uppercase text-[var(--color-accent)]">
                {config.registry.eyebrow}
              </p>
              <h2 className="mt-3 font-serif-display text-4xl sm:text-5xl font-light text-[var(--color-ink)]">
                {config.registry.title}
              </h2>
              <BotanicalDivider className="my-5" />
              <p className="text-sm sm:text-base text-[var(--color-muted)] leading-8">
                {config.registry.note}
              </p>
            </div>

            {config.registry.links.length > 0 && (
              <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
                {config.registry.links.map((item) => {
                  const isExternal = item.url.startsWith('http');
                  return (
                    <a
                      key={item.id}
                      href={item.url}
                      target={isExternal ? '_blank' : undefined}
                      rel={isExternal ? 'noreferrer' : undefined}
                      className="stationery-card group flex flex-col justify-between rounded-2xl p-7 transition-all duration-300 hover:-translate-y-1"
                    >
                      <div>
                        {item.badge && (
                          <span className="inline-block text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--color-accent)]">
                            {item.badge}
                          </span>
                        )}
                        <h3 className="mt-2 font-serif-display text-2xl font-light text-[var(--color-ink)] group-hover:text-[var(--color-accent)] transition-colors">
                          {item.title}
                        </h3>
                        <p className="mt-2.5 text-xs sm:text-sm leading-relaxed text-[var(--color-muted)]">
                          {item.subtitle}
                        </p>
                      </div>
                      <div className="mt-6 inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--color-ink)]">
                        <span>View</span>
                        <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 text-[var(--color-accent)]" />
                      </div>
                    </a>
                  );
                })}
              </div>
            )}
          </motion.div>
        )}

        {/* Guest Q&A */}
        {config.faq.enabled && config.faq.items.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto max-w-3xl"
          >
            <div className="text-center">
              <p className="text-[11px] tracking-[0.34em] uppercase text-[var(--color-accent)]">
                {config.faq.eyebrow}
              </p>
              <h2 className="mt-3 font-serif-display text-4xl sm:text-5xl font-light text-[var(--color-ink)]">
                {config.faq.title}
              </h2>
              <BotanicalDivider className="my-5" />
            </div>

            <div className="mt-10 divide-y divide-[var(--color-border)] stationery-card rounded-2xl overflow-hidden px-2">
              {config.faq.items.map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div key={faq.id}>
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left transition-colors hover:text-[var(--color-accent)] cursor-pointer"
                    >
                      <span className="font-serif-display text-xl sm:text-2xl font-light text-[var(--color-ink)]">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[var(--color-accent)] transition-transform duration-300 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden"
                        >
                          <p className="px-5 pb-6 text-sm leading-7 text-[var(--color-muted)]">
                            {faq.answer}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}
