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
      className="relative isolate flex min-h-[76svh] lg:min-h-[86vh] max-h-[860px] w-full items-end overflow-hidden border-b border-[#E4E4E7] bg-[#111114]"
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
            <p className="mb-1.5 text-xs sm:text-sm font-semibold text-[#FB923C] tracking-wide drop-shadow-[0_1px_6px_rgba(0,0,0,0.75)]">
              Kompally, Hyderabad
              <span aria-hidden="true" className="mx-2 text-white/60">
                ·
              </span>
              <span className="text-white/95">Pre-Owned Dealership</span>
            </p>

            <h1
              id="hero-heading"
              className="font-display font-bold tracking-tight text-white text-balance drop-shadow-[0_2px_12px_rgba(0,0,0,0.75)]"
              style={{ fontSize: 'clamp(1.85rem, 3.1vw, 2.75rem)', lineHeight: 1.08 }}
            >
              Quality <span className="whitespace-nowrap">Pre-Owned</span> Cars in Kompally, Hyderabad
            </h1>

            <p className="mt-2 max-w-xl text-sm sm:text-base leading-relaxed text-white/90 drop-shadow-[0_1px_8px_rgba(0,0,0,0.75)]">
              Multi-point inspected SUVs, MPVs, and family cars backed by transparent pricing,
              straightforward financing support, and complete Telangana RC transfer assistance.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-3.5 shrink-0">
            <a
              href="#inventory"
              className="inline-flex h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-[#EA580C] px-6 text-sm font-semibold text-white whitespace-nowrap shadow-sm transition-all duration-150 hover:bg-[#C2410C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FB923C] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F0F12]"
            >
              <span>Browse Inventory</span>
              <ArrowDownRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </a>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-lg border border-white/25 bg-white/95 px-6 text-sm font-semibold text-[#111114] whitespace-nowrap backdrop-blur-sm transition-colors duration-150 hover:bg-white hover:text-[#C2410C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EA580C]"
            >
              <MessageCircle className="h-4 w-4 shrink-0 text-[#16A34A]" aria-hidden="true" />
              <span>WhatsApp Us</span>
            </a>
          </div>
        </div>

        {/* Quiet inline showroom metadata strip */}
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/20 pt-4 text-xs sm:text-sm text-white/85">
          <span>
            Showroom:{' '}
            <span className="text-white">{BUSINESS_INFO.shortAddress}</span>
          </span>
          <span aria-hidden="true" className="hidden sm:inline text-white/40">
            |
          </span>
          <span>
            Direct Line:{' '}
            <a
              href={BUSINESS_INFO.phoneHref}
              className="font-medium text-white tabular-nums hover:text-[#FB923C] transition-colors"
            >
              {BUSINESS_INFO.phoneDisplay}
            </a>
          </span>
          <span aria-hidden="true" className="hidden sm:inline text-white/40">
            |
          </span>
          <span>Serving Kompally, Kaziguda, Alwal &amp; Secunderabad</span>
        </div>
      </div>
    </section>
  );
}
