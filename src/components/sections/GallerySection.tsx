import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import type { InvitationContent, InvitationTemplateConfig } from '../../types/invitation';

interface GallerySectionProps {
  template: InvitationTemplateConfig;
  content: InvitationContent;
  vernacular?: 'sinhala' | 'tamil' | null;
}

export function GallerySection({
  template,
  content,
  vernacular,
}: GallerySectionProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const photos = content.galleryPhotos;

  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev === null ? null : (prev + 1) % photos.length));
      }
      if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + photos.length) % photos.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeIndex, photos.length]);

  if (photos.length === 0) return null;

  const activePhoto = activeIndex !== null ? photos[activeIndex] : null;
  const isArchTriptych =
    template.layout === 'mandala-lotus' ||
    template.layout === 'kovil-mandapam' ||
    template.layout === 'nikah-arabesque';
  const isPolaroid = template.layout === 'rose-postcard';

  return (
    <section id="gallery" data-reveal="section" className="relative px-5 py-9">
      <div className="text-center">
        <p
          className="text-[10px] font-semibold uppercase tracking-[0.32em]"
          style={{ color: 'var(--inv-accent)' }}
        >
          Gallery
        </p>
        <h3
          className="mt-1.5 text-2xl font-normal"
          style={{
            color: 'var(--inv-ink)',
            fontFamily: vernacular
              ? "'Noto Serif Sinhala', 'Noto Serif Tamil', Georgia, serif"
              : 'var(--font-display)',
          }}
        >
          {vernacular === 'sinhala'
            ? 'ඡායාරූප එකතුව'
            : vernacular === 'tamil'
              ? 'புகைப்படத் தொகுப்பு'
              : 'Captured Moments'}
        </h3>
        <div className="my-3 flex justify-center">
          <img
            src={template.ornaments.dividerCrest}
            alt=""
            aria-hidden="true"
            className="h-5 w-36 object-contain opacity-85"
          />
        </div>
      </div>

      {/* Asymmetric Arch Triptych (Tall Arch Left + 2 Stacked Frames Right — Matches Screenshot 3!) */}
      {isArchTriptych && photos.length >= 3 ? (
        <div className="mx-auto mt-5 grid max-w-[350px] grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setActiveIndex(0)}
            className="group relative row-span-2 overflow-hidden rounded-t-[110px] rounded-b-2xl border shadow-xs focus:outline-none cursor-pointer min-h-[290px]"
            style={{ borderColor: 'var(--inv-border)' }}
          >
            <img
              src={photos[0].src}
              alt={photos[0].caption}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          </button>

          {photos.slice(1, 3).map((photo, idx) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => setActiveIndex(idx + 1)}
              className="group relative aspect-[4/3.6] overflow-hidden rounded-2xl border shadow-xs focus:outline-none cursor-pointer"
              style={{ borderColor: 'var(--inv-border)' }}
            >
              <img
                src={photo.src}
                alt={photo.caption}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </button>
          ))}
        </div>
      ) : isPolaroid ? (
        /* Scrapbook Polaroid Prints (`rose-postcard`) */
        <div className="mx-auto mt-5 grid max-w-[345px] grid-cols-2 gap-3.5">
          {photos.slice(0, 4).map((photo, idx) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`group relative bg-white p-2 pb-6 text-center shadow-md transition duration-300 hover:scale-103 cursor-pointer ${
                idx % 2 === 0 ? '-rotate-1.5' : 'rotate-1.5'
              }`}
            >
              <div className="aspect-[4/4.5] overflow-hidden bg-neutral-100">
                <img
                  src={photo.src}
                  alt={photo.caption}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              <p
                className="mt-2 truncate text-sm text-[#5A2D36]"
                style={{ fontFamily: 'var(--font-script)' }}
              >
                {photo.caption}
              </p>
            </button>
          ))}
        </div>
      ) : (
        /* Classic Editorial Grid */
        <div className="mx-auto mt-5 grid max-w-[345px] grid-cols-2 gap-2.5">
          {photos.map((photo, idx) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`group relative overflow-hidden rounded-2xl border text-left shadow-2xs focus:outline-none cursor-pointer ${
                idx % 3 === 0 ? 'col-span-2 aspect-[16/10]' : 'aspect-[4/5]'
              }`}
              style={{
                borderColor: 'var(--inv-border)',
                backgroundColor: 'var(--inv-surface)',
              }}
            >
              <img
                src={photo.src}
                alt={photo.caption}
                loading="lazy"
                className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 ${
                  template.id === 'noir-photobooth' ? 'grayscale contrast-115' : ''
                }`}
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-black/65 via-black/20 to-transparent p-3 text-white opacity-95">
                <span className="line-clamp-1 text-[11px] font-medium">{photo.caption}</span>
                <Expand className="h-3.5 w-3.5 shrink-0 opacity-80" />
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Fullscreen Lightbox */}
      <AnimatePresence>
        {activePhoto && activeIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveIndex(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          >
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              aria-label="Close gallery"
              className="absolute top-4 right-4 rounded-full border border-white/25 bg-white/10 p-2 text-white hover:bg-white/20 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveIndex((activeIndex - 1 + photos.length) % photos.length);
              }}
              aria-label="Previous portrait"
              className="absolute left-3 rounded-full border border-white/25 bg-white/10 p-2 text-white hover:bg-white/20 cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <motion.div
              key={activePhoto.id}
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-md overflow-hidden rounded-2xl border border-white/15 bg-neutral-950 shadow-2xl"
            >
              <img
                src={activePhoto.src}
                alt={activePhoto.caption}
                className="max-h-[72vh] w-full object-contain"
              />
              <div className="px-4 py-3 text-center text-xs text-white/85">
                {activePhoto.caption}
              </div>
            </motion.div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveIndex((activeIndex + 1) % photos.length);
              }}
              aria-label="Next portrait"
              className="absolute right-3 rounded-full border border-white/25 bg-white/10 p-2 text-white hover:bg-white/20 cursor-pointer"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
