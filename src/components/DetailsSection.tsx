import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, ChevronDown, Gift, Shirt, HelpCircle } from 'lucide-react';
import type { EventConfig } from '../types/event';

interface DetailsSectionProps {
  config: EventConfig;
}

export function DetailsSection({ config }: DetailsSectionProps) {
  const [openFaqId, setOpenFaqId] = useState<string | null>(config.faq.items[0]?.id ?? null);

  if (!config.dressCode.enabled && !config.registry.enabled && !config.faq.enabled) {
    return null;
  }

  return (
    <section id="details" className="py-24 sm:py-32 px-6">
      <div className="mx-auto max-w-6xl space-y-24">
        {/* Dress Code Card */}
        {config.dressCode.enabled && (
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.7 }}
            className="rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-8 sm:p-12 shadow-sm"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7">
                <span className="inline-flex items-center gap-2 text-xs tracking-[0.26em] uppercase text-[var(--color-accent)]">
                  <Shirt className="h-4 w-4" />
                  {config.dressCode.eyebrow}
                </span>
                <h2 className="mt-3 font-serif-display text-3xl sm:text-4xl font-light text-[var(--color-ink)]">
                  {config.dressCode.title}
                </h2>
                <p className="mt-4 text-sm sm:text-base leading-relaxed text-[var(--color-muted)]">
                  {config.dressCode.description}
                </p>
                {config.dressCode.note && (
                  <p className="mt-4 rounded-xl bg-[var(--color-surface-alt)] px-4 py-3 text-xs sm:text-sm text-[var(--color-muted)] border border-[var(--color-border)]">
                    <strong className="font-medium text-[var(--color-ink)]">Tip: </strong>
                    {config.dressCode.note}
                  </p>
                )}
              </div>

              {/* Color Palette Swatches */}
              <div className="lg:col-span-5">
                <p className="text-[11px] tracking-[0.24em] uppercase text-[var(--color-muted)] mb-4">
                  Suggested Color Palette
                </p>
                <div className="grid grid-cols-5 gap-3">
                  {config.dressCode.palette.map((swatch) => (
                    <div key={swatch.name} className="flex flex-col items-center text-center group">
                      <div
                        className="h-14 w-14 sm:h-16 sm:w-16 rounded-full border border-[var(--color-border)] shadow-sm transition-transform duration-300 group-hover:scale-110"
                        style={{ backgroundColor: swatch.hex }}
                        title={`${swatch.name} (${swatch.hex})`}
                      />
                      <span className="mt-2.5 text-[11px] text-[var(--color-muted)] leading-tight">
                        {swatch.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Gift Registry / Wishlist */}
        {config.registry.enabled && (
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.7 }}
          >
            <div className="text-center max-w-2xl mx-auto">
              <span className="inline-flex items-center gap-2 text-xs tracking-[0.28em] uppercase text-[var(--color-accent)]">
                <Gift className="h-4 w-4" />
                {config.registry.eyebrow}
              </span>
              <h2 className="mt-3 font-serif-display text-4xl sm:text-5xl font-light text-[var(--color-ink)]">
                {config.registry.title}
              </h2>
              <p className="mt-4 text-sm sm:text-base text-[var(--color-muted)] leading-relaxed">
                {config.registry.note}
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
              {config.registry.links.map((item) => {
                const isExternal = item.url.startsWith('http');
                return (
                  <a
                    key={item.id}
                    href={item.url}
                    target={isExternal ? '_blank' : undefined}
                    rel={isExternal ? 'noreferrer' : undefined}
                    className="group relative flex flex-col justify-between rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-7 transition-all hover:-translate-y-1 hover:border-[var(--color-accent)]/60 hover:shadow-lg"
                  >
                    <div>
                      {item.badge && (
                        <span className="inline-block rounded-full bg-[var(--color-accent-soft)] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--color-accent)]">
                          {item.badge}
                        </span>
                      )}
                      <h3 className="mt-4 font-serif-display text-2xl font-medium text-[var(--color-ink)] group-hover:text-[var(--color-accent)] transition-colors">
                        {item.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-[var(--color-muted)]">
                        {item.subtitle}
                      </p>
                    </div>
                    <div className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.18em] text-[var(--color-ink)]">
                      <span>Explore</span>
                      <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 text-[var(--color-accent)]" />
                    </div>
                  </a>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* FAQ Accordion */}
        {config.faq.enabled && config.faq.items.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.7 }}
            className="mx-auto max-w-3xl"
          >
            <div className="text-center">
              <span className="inline-flex items-center gap-2 text-xs tracking-[0.28em] uppercase text-[var(--color-accent)]">
                <HelpCircle className="h-4 w-4" />
                {config.faq.eyebrow}
              </span>
              <h2 className="mt-3 font-serif-display text-4xl sm:text-5xl font-light text-[var(--color-ink)]">
                {config.faq.title}
              </h2>
            </div>

            <div className="mt-12 divide-y divide-[var(--color-border)] rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] overflow-hidden">
              {config.faq.items.map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div key={faq.id}>
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-[var(--color-surface-alt)]/50 cursor-pointer"
                    >
                      <span className="font-serif-display text-xl font-medium text-[var(--color-ink)]">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 text-[var(--color-accent)] transition-transform duration-300 ${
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
                          transition={{ duration: 0.25 }}
                          className="overflow-hidden"
                        >
                          <p className="px-6 pb-6 text-sm leading-relaxed text-[var(--color-muted)]">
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

