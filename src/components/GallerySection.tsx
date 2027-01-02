import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { SHOWROOM_GALLERY } from '../data/inventory';
import { SafeImage } from './SafeImage';

export function GallerySection() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    if (activeIndex === null) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveIndex(null);
      } else if (event.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null ? null : prev === 0 ? SHOWROOM_GALLERY.length - 1 : prev - 1
        );
      } else if (event.key === 'ArrowRight') {
        setActiveIndex((prev) =>
          prev === null ? null : prev === SHOWROOM_GALLERY.length - 1 ? 0 : prev + 1
        );
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeIndex]);

  const activeItem = activeIndex !== null ? SHOWROOM_GALLERY[activeIndex] : null;

  return (
    <section
      id="gallery"
      aria-labelledby="gallery-heading"
      className="border-b border-[#272730] bg-[#131318] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-sm font-medium text-[#E5A93C]">Showroom Gallery</p>
            <h2
              id="gallery-heading"
              className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F4F4F6] text-balance"
            >
              Inside the Showroom &amp; Handover Experience
            </h2>
          </div>
          <p className="max-w-md text-sm text-[#A1A1AA]">
            Click any photograph to view full size. Visit our Kompally showroom to inspect these
            vehicles in person.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SHOWROOM_GALLERY.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`Open gallery image: ${item.title}`}
              className="group flex flex-col overflow-hidden rounded-xl border border-[#272730] bg-[#18181D] text-left transition-colors duration-200 hover:border-[#3F3F4A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#0F0F12]">
                <SafeImage
                  src={item.src}
                  alt={item.alt}
                  fallbackLabel={item.title}
                  className={`h-full w-full ${item.objectFit === 'contain' ? 'object-contain' : 'object-cover'} transition-transform duration-300 ease-out group-hover:scale-[1.03]`}
                />
              </div>
              <div className="p-4">
                <h3 className="font-display text-sm font-semibold text-[#F4F4F6]">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">
                  {item.caption}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {activeItem && activeIndex !== null ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Lightbox preview: ${activeItem.title}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F0F12]/94 p-4 sm:p-8 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveIndex(null);
          }}
        >
          <button
            type="button"
            onClick={() => setActiveIndex(null)}
            aria-label="Close gallery lightbox"
            className="absolute right-4 top-4 sm:right-6 sm:top-6 inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#272730] bg-[#18181D] text-[#F4F4F6] hover:border-[#3F3F4A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>

          <div className="flex w-full max-w-4xl flex-col items-center">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#272730] bg-[#18181D]">
              <SafeImage
                src={activeItem.src}
                alt={activeItem.alt}
                fallbackLabel={activeItem.title}
                className={`h-full w-full ${activeItem.objectFit === 'contain' ? 'object-contain' : 'object-cover'}`}
              />
              <button
                type="button"
                onClick={() =>
                  setActiveIndex(
                    activeIndex === 0 ? SHOWROOM_GALLERY.length - 1 : activeIndex - 1
                  )
                }
                aria-label="Previous gallery photo"
                className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#0F0F12]/80 text-[#F4F4F6] hover:bg-[#0F0F12] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setActiveIndex(
                    activeIndex === SHOWROOM_GALLERY.length - 1 ? 0 : activeIndex + 1
                  )
                }
                aria-label="Next gallery photo"
                className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#0F0F12]/80 text-[#F4F4F6] hover:bg-[#0F0F12] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 flex w-full items-baseline justify-between gap-4 text-left">
              <div>
                <h3 className="font-display text-base sm:text-lg font-semibold text-[#F4F4F6]">
                  {activeItem.title}
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-[#A1A1AA]">
                  {activeItem.caption}
                </p>
              </div>
              <span className="shrink-0 text-xs text-[#A1A1AA] tabular-nums">
                {activeIndex + 1} / {SHOWROOM_GALLERY.length}
              </span>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
