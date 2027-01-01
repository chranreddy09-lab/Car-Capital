import { BUSINESS_INFO } from '../data/inventory';
import { buildWhatsappUrl } from '../utils/inventory';

const QUICK_LINKS = [
  { href: '#inventory', label: 'Inventory' },
  { href: '#why-us', label: 'Why Choose Us' },
  { href: '#gallery', label: 'Gallery' },
  { href: '#reviews', label: 'Google Reviews' },
  { href: '#book-test-drive', label: 'Book Test Drive' },
  { href: '#contact', label: 'Contact & Directions' },
] as const;

interface FooterProps {
  onOpenAdmin: () => void;
}

export function Footer({ onOpenAdmin }: FooterProps) {
  const whatsappHref = buildWhatsappUrl(
    BUSINESS_INFO.defaultWhatsappMessage,
    BUSINESS_INFO.whatsappNumber
  );
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-[#272730] bg-[#0F0F12] pb-20 md:pb-12 pt-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand Summary */}
          <div className="lg:col-span-5">
            <a
              href="#top"
              className="font-display text-xl font-bold tracking-tight text-[#F4F4F6]"
            >
              {BUSINESS_INFO.name}
            </a>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#A1A1AA]">
              Quality pre-owned cars in Kompally, Hyderabad. Multi-point inspected vehicles,
              transparent pricing, financing support, and RC transfer assistance.
            </p>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-3">
            <h2 className="text-sm font-semibold text-[#F4F4F6]">Quick Links</h2>
            <ul className="mt-3.5 space-y-2.5 text-sm text-[#A1A1AA]">
              {QUICK_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="transition-colors hover:text-[#E5A93C]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="transition-colors hover:text-[#E5A93C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C] rounded-sm"
                >
                  Admin Login
                </button>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-4">
            <h2 className="text-sm font-semibold text-[#F4F4F6]">Showroom &amp; Contact</h2>
            <div className="mt-3.5 space-y-2.5 text-sm text-[#A1A1AA]">
              <p>{BUSINESS_INFO.address}</p>
              <p>
                <a
                  href={BUSINESS_INFO.phoneHref}
                  className="text-[#F4F4F6] font-medium tabular-nums hover:text-[#E5A93C] transition-colors"
                >
                  {BUSINESS_INFO.phoneDisplay}
                </a>
              </p>
              <p className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#D4D4D8] hover:text-[#E5A93C] transition-colors"
                >
                  WhatsApp Enquiry
                </a>
                <a
                  href={BUSINESS_INFO.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#D4D4D8] hover:text-[#E5A93C] transition-colors"
                >
                  Google Maps
                </a>
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col justify-between gap-3 border-t border-[#272730] pt-6 text-xs text-[#A1A1AA] sm:flex-row sm:items-center">
          <p>© {currentYear} {BUSINESS_INFO.name}. All rights reserved.</p>
          <p>
            Serving {BUSINESS_INFO.serviceAreas.join(', ')}
          </p>
        </div>
      </div>
    </footer>
  );
}
