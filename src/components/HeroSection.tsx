import { ArrowDownRight, MessageCircle } from 'lucide-react';
import { BUSINESS_INFO, HERO_MEDIA } from '../data/inventory';
import { buildWhatsappUrl } from '../utils/inventory';
import { SafeImage } from './SafeImage';

export function HeroSection() {
  const whatsappHref = buildWhatsappUrl(
    BUSINESS_INFO.defaultWhatsappMessage,
    BUSINESS_INFO.whatsappNumber
  );

  return (
    <section
      id="top"
      aria-labelledby="hero-heading"
      className="relative isolate flex min-h-[76svh] lg:min-h-[86vh] max-h-[860px] w-full items-end overflow-hidden border-b border-[#272730] bg-[#0F0F12]"
    >
      {/* Full-bleed Background Showroom Photograph */}
      <div className="absolute inset-0 -z-10">
        <SafeImage
          src={HERO_MEDIA.src}
          alt={HERO_MEDIA.alt}
          loading="eager"
          fetchPriority="high"
          fallbackLabel="Car Capital Showroom · Kompally, Hyderabad"
          className="h-full w-full object-cover object-center lg:object-[center_70%]"
        />
        {/* Bottom-weighted scrim keeps the upper building & CC logo crisp while ensuring readable text over the foreground driveway */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0F0F12] via-[#0F0F12]/80 via-30% to-transparent"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[#0F0F12]/12"
        />
      </div>

      {/* Hero Foreground Copy positioned over the bottom driveway so the Car Capital building & logo stay clear above */}
      <div className="mx-auto w-full max-w-7xl px-4 pb-8 pt-48 sm:px-6 sm:pb-10 sm:pt-56 lg:px-8 lg:pb-9 lg:pt-80">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="mb-1.5 text-xs sm:text-sm font-medium text-[#E5A93C] tracking-wide">
              Kompally, Hyderabad
              <span aria-hidden="true" className="mx-2 text-[#A1A1AA]">
                ·
              </span>
              <span className="text-[#E4E4E7]">Pre-Owned Dealership</span>
            </p>

            <h1
              id="hero-heading"
              className="font-display font-bold tracking-tight text-[#F4F4F6] text-balance drop-shadow-[0_2px_12px_rgba(0,0,0,0.75)]"
              style={{ fontSize: 'clamp(1.85rem, 3.1vw, 2.75rem)', lineHeight: 1.08 }}
            >
              Quality <span className="whitespace-nowrap">Pre-Owned</span> Cars in Kompally, Hyderabad
            </h1>

            <p className="mt-2 max-w-xl text-sm sm:text-base leading-relaxed text-[#E4E4E7] drop-shadow-[0_1px_8px_rgba(0,0,0,0.75)]">
              Multi-point inspected SUVs, MPVs, and family cars backed by transparent pricing,
              straightforward financing support, and complete Telangana RC transfer assistance.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-3.5 shrink-0">
            <a
              href="#inventory"
              className="inline-flex h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-[#E5A93C] px-6 text-sm font-semibold text-[#0F0F12] whitespace-nowrap transition-all duration-150 hover:bg-[#F0B94D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F0B94D] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F0F12]"
            >
              <span>Browse Inventory</span>
              <ArrowDownRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </a>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-lg border border-[#3F3F4A] bg-[#0F0F12]/78 px-6 text-sm font-semibold text-[#F4F4F6] whitespace-nowrap backdrop-blur-sm transition-colors duration-150 hover:border-[#E5A93C] hover:text-[#E5A93C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]"
            >
              <MessageCircle className="h-4 w-4 shrink-0 text-[#25D366]" aria-hidden="true" />
              <span>WhatsApp Us</span>
            </a>
          </div>
        </div>

        {/* Quiet inline showroom metadata strip */}
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#3F3F4A]/65 pt-4 text-xs sm:text-sm text-[#D4D4D8]">
          <span>
            Showroom:{' '}
            <span className="text-[#F4F4F6]">{BUSINESS_INFO.shortAddress}</span>
          </span>
          <span aria-hidden="true" className="hidden sm:inline text-[#71717A]">
            |
          </span>
          <span>
            Direct Line:{' '}
            <a
              href={BUSINESS_INFO.phoneHref}
              className="font-medium text-[#F4F4F6] tabular-nums hover:text-[#E5A93C] transition-colors"
            >
              {BUSINESS_INFO.phoneDisplay}
            </a>
          </span>
          <span aria-hidden="true" className="hidden sm:inline text-[#71717A]">
            |
          </span>
          <span>Serving Kompally, Kaziguda, Alwal &amp; Secunderabad</span>
        </div>
      </div>
    </section>
  );
}
