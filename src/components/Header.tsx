import { useState } from 'react';
import { Menu, Phone, ShieldCheck, X } from 'lucide-react';
import { BUSINESS_INFO } from '../data/inventory';
import { buildWhatsappUrl } from '../utils/inventory';

const NAV_LINKS = [
  { href: '#inventory', label: 'Inventory' },
  { href: '#why-us', label: 'Why Us' },
  { href: '#gallery', label: 'Gallery' },
  { href: '#reviews', label: 'Reviews' },
  { href: '#contact', label: 'Contact' },
] as const;

interface HeaderProps {
  onOpenAdmin: () => void;
}

export function Header({ onOpenAdmin }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const whatsappHref = buildWhatsappUrl(
    BUSINESS_INFO.defaultWhatsappMessage,
    BUSINESS_INFO.whatsappNumber
  );

  function handleAdminClick() {
    setMobileMenuOpen(false);
    onOpenAdmin();
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#272730]/90 bg-[#0F0F12]/92 backdrop-blur-md">
      <div className="mx-auto flex h-14 md:h-16 max-w-7xl items-center justify-between gap-4 lg:gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#top"
          className="font-display text-lg font-bold tracking-tight text-[#F4F4F6] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C] rounded-sm"
        >
          {BUSINESS_INFO.name}
        </a>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-5 lg:gap-7 text-sm font-medium text-[#A1A1AA]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap shrink-0 py-1 transition-colors duration-150 hover:text-[#F4F4F6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C] rounded-sm"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Admin Login icon button + Call Now primary CTA */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleAdminClick}
            aria-label="Admin Login"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-[#272730] bg-[#18181D] px-3 py-2 text-xs lg:text-sm font-semibold text-[#E4E4E7] whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#E5A93C] hover:text-[#E5A93C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]"
          >
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#E5A93C]" aria-hidden="true" />
            <span>Admin Login</span>
          </button>

          <a
            href={BUSINESS_INFO.phoneHref}
            className="hidden sm:inline-flex items-center gap-2 rounded-lg bg-[#E5A93C] px-3.5 lg:px-4 py-2 text-xs lg:text-sm font-semibold text-[#0F0F12] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#F0B94D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F0B94D] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F0F12]"
          >
            <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Call Now</span>
          </a>

          <button
            type="button"
            onClick={handleAdminClick}
            aria-label="Admin Login"
            className="inline-flex sm:hidden h-10 w-10 items-center justify-center rounded-lg border border-[#272730] bg-[#18181D] text-[#E5A93C] transition-colors hover:border-[#E5A93C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]"
          >
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-lg border border-[#272730] bg-[#18181D] text-[#F4F4F6] transition-colors hover:border-[#3A3A47] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile slide-down menu */}
      {mobileMenuOpen ? (
        <div
          id="mobile-nav-drawer"
          className="md:hidden border-t border-[#272730] bg-[#131318] px-4 pb-5 pt-3"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="border-b border-[#272730]/60 py-3 text-sm font-medium text-[#F4F4F6] transition-colors hover:text-[#E5A93C]"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <a
              href={BUSINESS_INFO.phoneHref}
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#E5A93C] px-4 text-sm font-semibold text-[#0F0F12] whitespace-nowrap"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              Call Now
            </a>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex h-11 items-center justify-center rounded-lg border border-[#272730] bg-[#18181D] px-4 text-sm font-semibold text-[#F4F4F6] whitespace-nowrap hover:border-[#3E3E4B]"
            >
              WhatsApp
            </a>
          </div>
          <button
            type="button"
            onClick={handleAdminClick}
            className="mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#272730] bg-[#0F0F12] px-4 text-sm font-semibold text-[#E4E4E7] hover:border-[#E5A93C] hover:text-[#E5A93C]"
          >
            <ShieldCheck className="h-4 w-4 text-[#E5A93C]" aria-hidden="true" />
            <span>Admin Login</span>
          </button>
        </div>
      ) : null}
    </header>
  );
}
