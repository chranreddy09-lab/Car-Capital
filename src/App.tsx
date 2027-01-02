import { useEffect, useState } from 'react';
import type { Vehicle } from './types/dealer';
import { getVehicleTitle } from './utils/inventory';
import { buildInventoryJsonLd } from './utils/seo';
import { AuthProvider } from './contexts/AuthContext';
import { AdminGateProvider } from './contexts/AdminGateContext';
import { useInventory } from './hooks/useInventory';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { WhyChooseUs } from './components/WhyChooseUs';
import { InventorySection } from './components/InventorySection';
import { VehicleDetailsModal } from './components/VehicleDetailsModal';
import { EnquiryFormSection } from './components/EnquiryFormSection';
import { GallerySection } from './components/GallerySection';
import { ReviewsSection } from './components/ReviewsSection';
import { ContactSection } from './components/ContactSection';
import { MobileStickyBar } from './components/MobileStickyBar';
import { Footer } from './components/Footer';
import { AdminConsoleModal } from './components/AdminConsoleModal';

function CarCapitalApp() {
  const {
    vehicles,
    liveVehicles,
    loading,
    isUsingSampleFallback,
    addVehicle,
    updateVehicle,
    updateVehicleStatus,
    deleteVehicle,
    seedSampleInventory,
  } = useInventory();

  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [enquiryVehicleLabel, setEnquiryVehicleLabel] = useState('');
  const [adminOpen, setAdminOpen] = useState(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.location.hash === '#admin' ||
      new URLSearchParams(window.location.search).get('admin') === '1'
    );
  });

  // Dynamic canonical URL, og:url, and live Inventory Car/Offer JSON-LD for local SEO
  useEffect(() => {
    const canonicalUrl = `${window.location.origin}${window.location.pathname}`;

    let canonicalLink = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);

    let ogUrlMeta = document.querySelector('meta[property="og:url"]') as HTMLMetaElement | null;
    if (!ogUrlMeta) {
      ogUrlMeta = document.createElement('meta');
      ogUrlMeta.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrlMeta);
    }
    ogUrlMeta.setAttribute('content', canonicalUrl);

    const scriptId = 'car-capital-inventory-jsonld';
    let scriptEl = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = scriptId;
      scriptEl.type = 'application/ld+json';
      document.head.appendChild(scriptEl);
    }
    scriptEl.textContent = JSON.stringify(buildInventoryJsonLd(vehicles, canonicalUrl));
  }, [vehicles]);

  function handleBookTestDrive(vehicle: Vehicle) {
    setEnquiryVehicleLabel(getVehicleTitle(vehicle));
    setSelectedVehicle(null);
    requestAnimationFrame(() => {
      document.getElementById('book-test-drive')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    });
  }

  return (
    <div className="min-h-screen bg-[#0F0F12] text-[#F4F4F6]">
      <Header onOpenAdmin={() => setAdminOpen(true)} />
      <main>
        <HeroSection />
        <WhyChooseUs />
        <InventorySection
          vehicles={vehicles}
          loading={loading}
          isUsingSampleFallback={isUsingSampleFallback}
          onSelectVehicle={setSelectedVehicle}
          onOpenAdmin={() => setAdminOpen(true)}
        />
        <EnquiryFormSection
          vehicles={vehicles}
          selectedVehicleLabel={enquiryVehicleLabel}
        />
        <GallerySection />
        <ReviewsSection />
        <ContactSection />
      </main>
      <Footer onOpenAdmin={() => setAdminOpen(true)} />
      <MobileStickyBar />

      <VehicleDetailsModal
        vehicle={selectedVehicle}
        onClose={() => setSelectedVehicle(null)}
        onBookTestDrive={handleBookTestDrive}
      />

      <AdminConsoleModal
        open={adminOpen}
        onClose={() => setAdminOpen(false)}
        liveVehicles={liveVehicles}
        isUsingSampleFallback={isUsingSampleFallback}
        onAddVehicle={addVehicle}
        onUpdateVehicle={updateVehicle}
        onUpdateStatus={updateVehicleStatus}
        onDeleteVehicle={deleteVehicle}
        onSeedSamples={seedSampleInventory}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AdminGateProvider>
          <CarCapitalApp />
        </AdminGateProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
