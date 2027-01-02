import { MessageCircle, Navigation, Phone } from 'lucide-react';
import { BUSINESS_INFO } from '../data/inventory';
import { buildWhatsappUrl } from '../utils/inventory';

export function MobileStickyBar() {
  const whatsappHref = buildWhatsappUrl(
    BUSINESS_INFO.defaultWhatsappMessage,
    BUSINESS_INFO.whatsappNumber
  );

  return (
    <div
      role="region"
      aria-label="Quick contact actions"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E4E4E7] bg-white/95 backdrop-blur-md md:hidden"
    >
      <div className="grid h-14 grid-cols-3 divide-x divide-[#E4E4E7]">
        <a
          href={BUSINESS_INFO.phoneHref}
          className="flex items-center justify-center gap-1.5 text-xs font-semibold text-[#111114] active:bg-[#F8F8FA]"
        >
          <Phone className="h-4 w-4 text-[#C2410C]" aria-hidden="true" />
          <span>Call</span>
        </a>

        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-1.5 text-xs font-semibold text-[#111114] active:bg-[#F8F8FA]"
        >
          <MessageCircle className="h-4 w-4 text-[#16A34A]" aria-hidden="true" />
          <span>WhatsApp</span>
        </a>

        <a
          href={BUSINESS_INFO.googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-1.5 text-xs font-semibold text-[#111114] active:bg-[#F8F8FA]"
        >
          <Navigation className="h-4 w-4 text-[#C2410C]" aria-hidden="true" />
          <span>Directions</span>
        </a>
      </div>
    </div>
  );
}
