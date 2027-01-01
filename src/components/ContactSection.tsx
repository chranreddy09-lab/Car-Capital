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
      className="bg-[#131318] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#E5A93C]">Visit Our Showroom</p>
          <h2
            id="contact-heading"
            className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F4F4F6] text-balance"
          >
            Find Car Capital in Kompally, Hyderabad
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
          {/* Contact Details Card */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#272730] bg-[#18181D] p-6 sm:p-8 lg:col-span-5">
            <div className="space-y-6">
              <div className="flex items-start gap-3.5">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#E5A93C]" aria-hidden="true" />
                <div>
                  <h3 className="text-sm font-semibold text-[#F4F4F6]">Address</h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#D4D4D8]">
                    {BUSINESS_INFO.address}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#E5A93C]" aria-hidden="true" />
                <div>
                  <h3 className="text-sm font-semibold text-[#F4F4F6]">Phone</h3>
                  <a
                    href={BUSINESS_INFO.phoneHref}
                    className="mt-1 inline-block text-base font-semibold text-[#F4F4F6] tabular-nums hover:text-[#E5A93C] transition-colors"
                  >
                    {BUSINESS_INFO.phoneDisplay}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#E5A93C]" aria-hidden="true" />
                <div>
                  <h3 className="text-sm font-semibold text-[#F4F4F6]">Showroom Hours</h3>
                  <p className="mt-1 text-sm text-[#A1A1AA]">
                    {BUSINESS_INFO.hoursPlaceholder}
                  </p>
                </div>
              </div>

              <div className="border-t border-[#272730] pt-5">
                <h3 className="text-xs font-medium text-[#A1A1AA]">Service Areas</h3>
                <p className="mt-1.5 text-sm text-[#D4D4D8]">
                  {BUSINESS_INFO.serviceAreas.join(' · ')}
                </p>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <a
                href={BUSINESS_INFO.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#E5A93C] px-4 text-sm font-semibold text-[#0F0F12] whitespace-nowrap transition-colors hover:bg-[#F0B94D]"
              >
                <Navigation className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Get Directions</span>
              </a>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-[#272730] bg-[#0F0F12] px-4 text-sm font-semibold text-[#F4F4F6] whitespace-nowrap transition-colors hover:border-[#25D366]/70 hover:text-[#25D366]"
              >
                <MessageCircle className="h-4 w-4 shrink-0 text-[#25D366]" aria-hidden="true" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Embedded Google Map */}
          <div className="overflow-hidden rounded-2xl border border-[#272730] bg-[#18181D] lg:col-span-7 min-h-[340px]">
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
