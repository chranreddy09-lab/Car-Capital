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
    <header className="sticky top-0 z-40 border-b border-[#E4E4E7] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-14 md:h-16 max-w-7xl items-center justify-between gap-4 lg:gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#top"
          className="font-display text-lg font-bold tracking-tight text-[#111114] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EA580C] rounded-sm"
        >
          {BUSINESS_INFO.name}
        </a>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-5 lg:gap-7 text-sm font-medium text-[#52525B]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap shrink-0 py-1 transition-colors duration-150 hover:text-[#111114] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EA580C] rounded-sm"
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
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-[#F8F8FA] px-3 py-2 text-xs lg:text-sm font-semibold text-[#27272A] whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#EA580C] hover:text-[#C2410C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EA580C]"
          >
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#C2410C]" aria-hidden="true" />
            <span>Admin Login</span>
          </button>

          <a
            href={BUSINESS_INFO.phoneHref}
            className="hidden sm:inline-flex items-center gap-2 rounded-lg bg-[#EA580C] px-3.5 lg:px-4 py-2 text-xs lg:text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#C2410C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EA580C] focus-visible:ring-offset-2 focus-visible:ring-offset-white"
          >
            <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Call Now</span>
          </a>

          <button
            type="button"
            onClick={handleAdminClick}
            aria-label="Admin Login"
            className="inline-flex sm:hidden h-10 w-10 items-center justify-center rounded-lg border border-[#E4E4E7] bg-[#F8F8FA] text-[#C2410C] transition-colors hover:border-[#EA580C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EA580C]"
          >
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-lg border border-[#E4E4E7] bg-[#F8F8FA] text-[#111114] transition-colors hover:border-[#D4D4D8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EA580C]"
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
          className="md:hidden border-t border-[#E4E4E7] bg-[#F6F6F8] px-4 pb-5 pt-3"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="border-b border-[#E4E4E7] py-3 text-sm font-medium text-[#111114] transition-colors hover:text-[#C2410C]"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <a
              href={BUSINESS_INFO.phoneHref}
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#EA580C] px-4 text-sm font-semibold text-white whitespace-nowrap"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              Call Now
            </a>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex h-11 items-center justify-center rounded-lg border border-[#E4E4E7] bg-[#F8F8FA] px-4 text-sm font-semibold text-[#111114] whitespace-nowrap hover:border-[#D4D4D8]"
            >
              WhatsApp
            </a>
          </div>
          <button
            type="button"
            onClick={handleAdminClick}
            className="mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#E4E4E7] bg-white px-4 text-sm font-semibold text-[#27272A] hover:border-[#EA580C] hover:text-[#C2410C]"
          >
            <ShieldCheck className="h-4 w-4 text-[#C2410C]" aria-hidden="true" />
            <span>Admin Login</span>
          </button>
        </div>
      ) : null}
    </header>
  );
}
