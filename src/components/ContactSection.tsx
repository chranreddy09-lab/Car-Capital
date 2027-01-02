import { Clock, MapPin, MessageCircle, Navigation, Phone } from 'lucide-react';
import { BUSINESS_INFO } from '../data/inventory';
import { buildWhatsappUrl } from '../utils/inventory';

export function ContactSection() {
  const whatsappHref = buildWhatsappUrl(
    BUSINESS_INFO.defaultWhatsappMessage,
    BUSINESS_INFO.whatsappNumber
  );

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="bg-[#F6F6F8] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#C2410C]">Visit Our Showroom</p>
          <h2
            id="contact-heading"
            className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111114] text-balance"
          >
            Find Car Capital in Kompally, Hyderabad
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
          {/* Contact Details Card */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#E4E4E7] bg-[#F8F8FA] p-6 sm:p-8 lg:col-span-5">
            <div className="space-y-6">
              <div className="flex items-start gap-3.5">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#C2410C]" aria-hidden="true" />
                <div>
                  <h3 className="text-sm font-semibold text-[#111114]">Address</h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#27272A]">
                    {BUSINESS_INFO.address}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#C2410C]" aria-hidden="true" />
                <div>
                  <h3 className="text-sm font-semibold text-[#111114]">Phone</h3>
                  <a
                    href={BUSINESS_INFO.phoneHref}
                    className="mt-1 inline-block text-base font-semibold text-[#111114] tabular-nums hover:text-[#C2410C] transition-colors"
                  >
                    {BUSINESS_INFO.phoneDisplay}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#C2410C]" aria-hidden="true" />
                <div>
                  <h3 className="text-sm font-semibold text-[#111114]">Showroom Hours</h3>
                  <p className="mt-1 text-sm text-[#52525B]">
                    {BUSINESS_INFO.hoursPlaceholder}
                  </p>
                </div>
              </div>

              <div className="border-t border-[#E4E4E7] pt-5">
                <h3 className="text-xs font-medium text-[#52525B]">Service Areas</h3>
                <p className="mt-1.5 text-sm text-[#27272A]">
                  {BUSINESS_INFO.serviceAreas.join(' · ')}
                </p>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <a
                href={BUSINESS_INFO.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#EA580C] px-4 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#C2410C]"
              >
                <Navigation className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Get Directions</span>
              </a>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-[#E4E4E7] bg-white px-4 text-sm font-semibold text-[#111114] whitespace-nowrap transition-colors hover:border-[#25D366]/70 hover:text-[#16A34A]"
              >
                <MessageCircle className="h-4 w-4 shrink-0 text-[#16A34A]" aria-hidden="true" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Embedded Google Map */}
          <div className="overflow-hidden rounded-2xl border border-[#E4E4E7] bg-[#F8F8FA] lg:col-span-7 min-h-[340px]">
            <iframe
              title="Car Capital location map in Kompally, Kaziguda, Hyderabad"
              src={BUSINESS_INFO.googleMapsEmbedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-full min-h-[340px] w-full border-0 grayscale-[35%] contrast-[1.05]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
