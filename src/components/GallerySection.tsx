import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import type { EventConfig } from '../types/event';
import { BotanicalDivider } from './Ornament';

interface GallerySectionProps {
  config: EventConfig;
}

export function GallerySection({ config }: GallerySectionProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const photos = config.gallery.photos;

  const close = useCallback(() => setActiveIndex(null), []);

  const prev = useCallback(() => {
    setActiveIndex((current) => {
      if (current === null) return null;
      return (current - 1 + photos.length) % photos.length;
    });
  }, [photos.length]);

  const next = useCallback(() => {
    setActiveIndex((current) => {
      if (current === null) return null;
      return (current + 1) % photos.length;
    });
  }, [photos.length]);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, close, prev, next]);

  if (!config.gallery.enabled || photos.length === 0) return null;

  return (
    <section
      id="gallery"
      className="py-24 sm:py-36 px-6 bg-[var(--color-surface-alt)]/55 border-y border-[var(--color-border)] paper-grain"
    >
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="text-center max-w-2xl mx-auto"
        >
          <p className="text-[11px] tracking-[0.34em] uppercase text-[var(--color-accent)]">
            {config.gallery.eyebrow}
          </p>
          <h2 className="mt-3 font-serif-display text-4xl sm:text-6xl font-light text-[var(--color-ink)]">
            {config.gallery.title}
          </h2>
          <BotanicalDivider className="my-5" />
          <p className="font-serif-display italic text-lg sm:text-xl text-[var(--color-muted)]">
            {config.gallery.subtitle}
          </p>
        </motion.div>

        {/* Fine-Art Matted Grid */}
        <div className="mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-6">
          {photos.map((photo, index) => {
            const spanClass =
              photos.length === 3
                ? index === 0
                  ? 'lg:col-span-7'
                  : index === 1
                    ? 'lg:col-span-5'
                    : 'sm:col-span-2 lg:col-span-12'
                : index % 4 === 0 || index % 4 === 3
                  ? 'lg:col-span-7'
                  : 'lg:col-span-5';

            const heightClass =
              photos.length === 3 && index === 2 ? 'h-72 sm:h-[26rem]' : 'h-72 sm:h-80 lg:h-96';

            return (
              <motion.button
                key={photo.id}
                type="button"
                onClick={() => setActiveIndex(index)}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.75, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
                className={`suite-photo-frame group relative p-2.5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] ${spanClass}`}
              >
                <div className={`suite-photo-frame relative overflow-hidden rounded-xl w-full ${heightClass}`}>
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-1000 ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-400 flex flex-col justify-between p-5">
                    <div className="self-end flex h-9 w-9 items-center justify-center rounded-full bg-white/20 backdrop-blur-md text-white">
                      <Expand className="h-4 w-4" />
                    </div>
                    {photo.caption && (
                      <p className="font-serif-display italic text-lg text-white/95 leading-snug">
                        {photo.caption}
                      </p>
                    )}
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Fullscreen Lightbox */}
      <AnimatePresence>
        {activeIndex !== null && photos[activeIndex] && (
          <motion.div
            key="lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 backdrop-blur-md p-4 sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-label="Photo lightbox"
          >
            <button
              type="button"
              onClick={close}
              aria-label="Close lightbox"
              className="absolute top-5 right-5 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    prev();
                  }}
                  aria-label="Previous photo"
                  className="absolute left-4 sm:left-6 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    next();
                  }}
                  aria-label="Next photo"
                  className="absolute right-4 sm:right-6 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}

            <motion.div
              key={photos[activeIndex].id}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-5xl max-h-[85vh] flex flex-col items-center"
            >
              <img
                src={photos[activeIndex].src}
                alt={photos[activeIndex].alt}
                className="max-h-[76vh] max-w-full rounded-xl object-contain shadow-2xl"
              />
              <div className="mt-4 flex items-center justify-between w-full gap-4 text-white/85">
                <p className="font-serif-display italic text-lg">{photos[activeIndex].caption}</p>
                <span className="text-xs tracking-[0.22em] text-white/60 shrink-0">
                  {activeIndex + 1} / {photos.length}
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
