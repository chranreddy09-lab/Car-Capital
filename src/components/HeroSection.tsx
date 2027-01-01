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
      className="relative isolate flex min-h-[72svh] lg:min-h-[82vh] max-h-[860px] w-full items-end overflow-hidden border-b border-[#272730] bg-[#0F0F12]"
    >
      {/* Background Showroom Photograph */}
      <div className="absolute inset-0 -z-10">
        <SafeImage
          src={HERO_MEDIA.src}
          alt={HERO_MEDIA.alt}
          loading="eager"
          fetchPriority="high"
          fallbackLabel="Car Capital Showroom · Kompally, Hyderabad"
          className="h-full w-full object-cover object-center"
        />
        {/* Measured scrim for crisp WCAG AA+ text contrast across all frames */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0F0F12] via-[#0F0F12]/72 to-[#0F0F12]/35"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0F0F12]/90 via-[#0F0F12]/45 to-transparent"
        />
      </div>

      {/* Hero Foreground Copy */}
      <div className="mx-auto w-full max-w-7xl px-4 pb-20 pt-24 sm:px-6 sm:pb-16 sm:pt-28 lg:px-8 lg:pb-20">
        <div className="max-w-3xl">
          <p className="mb-4 text-xs sm:text-sm font-medium text-[#E5A93C] tracking-wide">
            Kompally, Hyderabad
            <span aria-hidden="true" className="mx-2 text-[#71717A]">
              ·
            </span>
            <span className="text-[#D4D4D8]">Pre-Owned Dealership</span>
          </p>

          <h1
            id="hero-heading"
            className="font-display font-bold tracking-tight text-[#F4F4F6] text-balance"
            style={{ fontSize: 'clamp(2.2rem, 4.3vw, 3.75rem)', lineHeight: 1.08 }}
          >
            Quality <span className="whitespace-nowrap">Pre-Owned</span> Cars in Kompally, Hyderabad
          </h1>

          <p className="mt-5 max-w-xl text-base sm:text-lg leading-relaxed text-[#D4D4D8]">
            Multi-point inspected SUVs, MPVs, and family cars backed by transparent pricing,
            straightforward financing support, and complete Telangana RC transfer assistance.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5">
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
              className="inline-flex h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-lg border border-[#3F3F4A] bg-[#18181D]/85 px-6 text-sm font-semibold text-[#F4F4F6] whitespace-nowrap backdrop-blur-sm transition-colors duration-150 hover:border-[#E5A93C] hover:text-[#E5A93C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]"
            >
              <MessageCircle className="h-4 w-4 shrink-0 text-[#25D366]" aria-hidden="true" />
              <span>WhatsApp Us</span>
            </a>
          </div>
        </div>

        {/* Quiet inline showroom metadata strip (zero pill clutter) */}
        <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#272730]/90 pt-5 text-xs sm:text-sm text-[#A1A1AA]">
          <span>
            Showroom:{' '}
            <span className="text-[#E4E4E7]">{BUSINESS_INFO.shortAddress}</span>
          </span>
          <span aria-hidden="true" className="hidden sm:inline text-[#3F3F4A]">
            |
          </span>
          <span>
            Direct Line:{' '}
            <a
              href={BUSINESS_INFO.phoneHref}
              className="font-medium text-[#E4E4E7] tabular-nums hover:text-[#E5A93C] transition-colors"
            >
              {BUSINESS_INFO.phoneDisplay}
            </a>
          </span>
          <span aria-hidden="true" className="hidden sm:inline text-[#3F3F4A]">
            |
          </span>
          <span>Serving Kompally, Kaziguda, Alwal &amp; Secunderabad</span>
        </div>
      </div>
    </section>
  );
}
