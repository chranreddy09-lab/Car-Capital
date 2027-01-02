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
    <footer className="border-t border-[#E4E4E7] bg-white pb-20 md:pb-12 pt-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand Summary */}
          <div className="lg:col-span-5">
            <a
              href="#top"
              className="font-display text-xl font-bold tracking-tight text-[#111114]"
            >
              {BUSINESS_INFO.name}
            </a>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#52525B]">
              Quality pre-owned cars in Kompally, Hyderabad. Multi-point inspected vehicles,
              transparent pricing, financing support, and RC transfer assistance.
            </p>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-3">
            <h2 className="text-sm font-semibold text-[#111114]">Quick Links</h2>
            <ul className="mt-3.5 space-y-2.5 text-sm text-[#52525B]">
              {QUICK_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="transition-colors hover:text-[#C2410C]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="transition-colors hover:text-[#C2410C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EA580C] rounded-sm"
                >
                  Admin Login
                </button>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-4">
            <h2 className="text-sm font-semibold text-[#111114]">Showroom &amp; Contact</h2>
            <div className="mt-3.5 space-y-2.5 text-sm text-[#52525B]">
              <p>{BUSINESS_INFO.address}</p>
              <p>
                <a
                  href={BUSINESS_INFO.phoneHref}
                  className="text-[#111114] font-medium tabular-nums hover:text-[#C2410C] transition-colors"
                >
                  {BUSINESS_INFO.phoneDisplay}
                </a>
              </p>
              <p className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#27272A] hover:text-[#C2410C] transition-colors"
                >
                  WhatsApp Enquiry
                </a>
                <a
                  href={BUSINESS_INFO.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#27272A] hover:text-[#C2410C] transition-colors"
                >
                  Google Maps
                </a>
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col justify-between gap-3 border-t border-[#E4E4E7] pt-6 text-xs text-[#52525B] sm:flex-row sm:items-center">
          <p>© {currentYear} {BUSINESS_INFO.name}. All rights reserved.</p>
          <p>
            Serving {BUSINESS_INFO.serviceAreas.join(', ')}
          </p>
        </div>
      </div>
    </footer>
  );
}
