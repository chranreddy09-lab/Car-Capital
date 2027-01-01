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
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#272730] bg-[#0F0F12]/96 backdrop-blur-md md:hidden"
    >
      <div className="grid h-14 grid-cols-3 divide-x divide-[#272730]">
        <a
          href={BUSINESS_INFO.phoneHref}
          className="flex items-center justify-center gap-1.5 text-xs font-semibold text-[#F4F4F6] active:bg-[#18181D]"
        >
          <Phone className="h-4 w-4 text-[#E5A93C]" aria-hidden="true" />
          <span>Call</span>
        </a>

        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-1.5 text-xs font-semibold text-[#F4F4F6] active:bg-[#18181D]"
        >
          <MessageCircle className="h-4 w-4 text-[#25D366]" aria-hidden="true" />
          <span>WhatsApp</span>
        </a>

        <a
          href={BUSINESS_INFO.googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-1.5 text-xs font-semibold text-[#F4F4F6] active:bg-[#18181D]"
        >
          <Navigation className="h-4 w-4 text-[#E5A93C]" aria-hidden="true" />
          <span>Directions</span>
        </a>
      </div>
    </div>
  );
}
