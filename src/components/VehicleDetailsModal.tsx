import { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  X,
} from 'lucide-react';
import type { Vehicle, VehicleImage } from '../types/dealer';
import { fetchVehicleGalleryForModal } from '../hooks/useInventory';
import {
  buildVehicleWhatsappUrl,
  calculateEmi,
  formatInr,
  formatKm,
  getVehicleTitle,
} from '../utils/inventory';
import { SafeImage } from './SafeImage';

interface VehicleDetailsModalProps {
  vehicle: Vehicle | null;
  onClose: () => void;
  onBookTestDrive: (vehicle: Vehicle) => void;
}

export function VehicleDetailsModal({
  vehicle,
  onClose,
  onBookTestDrive,
}: VehicleDetailsModalProps) {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [galleryImages, setGalleryImages] = useState<VehicleImage[]>([]);
  const [downPaymentPercent, setDownPaymentPercent] = useState(20);
  const [interestRate, setInterestRate] = useState(10.5);
  const [tenureMonths, setTenureMonths] = useState(60);

  useEffect(() => {
    setActiveImageIndex(0);
    setDownPaymentPercent(20);
    setInterestRate(10.5);
    setTenureMonths(60);
    if (!vehicle) {
      setGalleryImages([]);
      return;
    }
    setGalleryImages(vehicle.images);
    let cancelled = false;
    fetchVehicleGalleryForModal(vehicle).then((loaded) => {
      if (!cancelled && loaded.length > 0) {
        setGalleryImages(loaded);
        setActiveImageIndex((prev) => (prev < loaded.length ? prev : 0));
      }
    });
    return () => {
      cancelled = true;
    };
  }, [vehicle?.id]);

  useEffect(() => {
    if (!vehicle) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [vehicle, onClose]);

  const emi = useMemo(() => {
    if (!vehicle) return null;
    const downPaymentInr = Math.round((vehicle.priceInr * downPaymentPercent) / 100);
    return {
      downPaymentInr,
      ...calculateEmi(vehicle.priceInr, downPaymentInr, interestRate, tenureMonths),
    };
  }, [vehicle, downPaymentPercent, interestRate, tenureMonths]);

  if (!vehicle || !emi) return null;

  const title = getVehicleTitle(vehicle);
  const whatsappHref = buildVehicleWhatsappUrl(vehicle);
  const displayImages = galleryImages.length > 0 ? galleryImages : vehicle.images;
  const activeImage = displayImages[activeImageIndex] ?? displayImages[0];

  const handlePrevImage = () => {
    setActiveImageIndex((prev) => (prev === 0 ? displayImages.length - 1 : prev - 1));
  };

  const handleNextImage = () => {
    setActiveImageIndex((prev) => (prev === displayImages.length - 1 ? 0 : prev + 1));
  };

  const specs = [
    { label: 'Year', value: String(vehicle.year) },
    { label: 'Fuel', value: vehicle.fuel },
    { label: 'Transmission', value: vehicle.transmission },
    { label: 'KM Driven', value: formatKm(vehicle.kmDriven) },
    { label: 'Color', value: vehicle.color },
    { label: 'Registration', value: vehicle.registration },
    { label: 'Insurance', value: vehicle.insurance },
    { label: 'Ownership', value: vehicle.ownership },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="vehicle-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F0F12]/88 p-0 sm:p-6 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative flex h-full max-h-[100dvh] w-full max-w-5xl flex-col overflow-hidden bg-[#18181D] sm:h-auto sm:max-h-[90vh] sm:rounded-2xl sm:border sm:border-[#272730]">
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-4 border-b border-[#272730] px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#E5A93C]">
              {vehicle.location}
              <span aria-hidden="true" className="mx-1.5 text-[#52525B]">
                ·
              </span>
              {vehicle.status}
            </p>
            <h2
              id="vehicle-modal-title"
              className="truncate font-display text-lg sm:text-xl font-bold text-[#F4F4F6]"
            >
              {title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close vehicle details"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#272730] bg-[#0F0F12] text-[#F4F4F6] transition-colors hover:border-[#3F3F4A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-6">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left Column: Gallery + Highlights */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#0F0F12]">
                  <SafeImage
                    src={activeImage?.src || ''}
                    alt={activeImage?.alt || title}
                    fallbackLabel={title}
                    className="h-full w-full object-cover"
                  />
                  {displayImages.length > 1 ? (
                    <>
                      <button
                        type="button"
                        onClick={handlePrevImage}
                        aria-label="Previous image"
                        className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#0F0F12]/80 text-[#F4F4F6] transition-colors hover:bg-[#0F0F12] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]"
                      >
                        <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={handleNextImage}
                        aria-label="Next image"
                        className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#0F0F12]/80 text-[#F4F4F6] transition-colors hover:bg-[#0F0F12] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]"
                      >
                        <ChevronRight className="h-5 w-5" aria-hidden="true" />
                      </button>
                    </>
                  ) : null}
                  {activeImage?.label ? (
                    <span className="absolute bottom-3 left-3 rounded-md bg-[#0F0F12]/82 px-2.5 py-1 text-xs font-medium text-[#E4E4E7]">
                      {activeImage.label}
                    </span>
                  ) : null}
                </div>

                {/* Thumbnails */}
                {displayImages.length > 1 ? (
                  <div
                    className={`mt-3 grid gap-2.5 ${
                      displayImages.length > 3 ? 'grid-cols-3 sm:grid-cols-6' : 'grid-cols-3'
                    }`}
                  >
                    {displayImages.map((img, index) => (
                      <button
                        key={`${img.label}-${index}`}
                        type="button"
                        onClick={() => setActiveImageIndex(index)}
                        aria-label={`View image ${index + 1}: ${img.label}`}
                        aria-pressed={activeImageIndex === index}
                        className={`relative aspect-[4/3] overflow-hidden rounded-lg border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C] ${
                          activeImageIndex === index
                            ? 'border-[#E5A93C] opacity-100'
                            : 'border-[#272730] opacity-65 hover:opacity-100'
                        }`}
                      >
                        <SafeImage
                          src={img.src}
                          alt={img.alt}
                          fallbackLabel={img.label}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>

              <div>
                <h3 className="font-display text-base font-semibold text-[#F4F4F6]">
                  Overview
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
                  {vehicle.summary}
                </p>
              </div>

              <div>
                <h3 className="font-display text-base font-semibold text-[#F4F4F6]">
                  Feature Highlights
                </h3>
                <ul className="mt-3 grid grid-cols-1 gap-x-6 gap-y-2.5 sm:grid-cols-2 text-sm text-[#D4D4D8]">
                  {vehicle.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 border-b border-[#272730]/60 pb-2"
                    >
                      <span className="text-[#E5A93C] font-semibold" aria-hidden="true">
                        –
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Right Column: Price, Key Specs, EMI Estimator & Actions */}
            <div className="lg:col-span-5 space-y-4">
              <div>
                <p className="text-xs font-medium text-[#A1A1AA]">
                  Indicative Showroom Price
                </p>
                <p className="mt-0.5 font-display text-3xl font-bold text-[#F4F4F6] tabular-nums">
                  {formatInr(vehicle.priceInr)}
                </p>
              </div>

              {/* Key Specs Grid */}
              <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 border-y border-[#272730] py-3.5">
                {specs.map((spec) => (
                  <div key={spec.label}>
                    <dt className="text-xs text-[#A1A1AA]">{spec.label}</dt>
                    <dd className="mt-0.5 text-sm font-medium text-[#F4F4F6] tabular-nums">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </div>

              {/* Inline EMI Estimator */}
              <div className="rounded-xl bg-[#0F0F12] p-4 border border-[#272730]">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-display text-sm font-semibold text-[#F4F4F6]">
                    EMI Estimator
                  </h3>
                  <span className="text-xs text-[#A1A1AA]">Illustrative only</span>
                </div>

                <p className="mt-1.5 font-display text-2xl font-bold text-[#E5A93C] tabular-nums">
                  {formatInr(emi.monthlyEmi)}
                  <span className="ml-1 text-sm font-medium text-[#A1A1AA]">/ month</span>
                </p>
                <p className="mt-0.5 text-xs text-[#A1A1AA] tabular-nums">
                  Loan amount: {formatInr(emi.loanAmount)} · Interest payable:{' '}
                  {formatInr(emi.totalInterest)}
                </p>

                <div className="mt-3 space-y-3">
                  <div>
                    <div className="mb-1 flex justify-between text-xs tabular-nums">
                      <label htmlFor="emi-downpayment" className="text-[#D4D4D8]">
                        Down Payment ({downPaymentPercent}%)
                      </label>
                      <span className="font-medium text-[#F4F4F6]">
                        {formatInr(emi.downPaymentInr)}
                      </span>
                    </div>
                    <input
                      id="emi-downpayment"
                      type="range"
                      min={10}
                      max={60}
                      step={5}
                      value={downPaymentPercent}
                      onChange={(e) => setDownPaymentPercent(Number(e.target.value))}
                      className="emi-slider"
                    />
                  </div>

                  <div>
                    <div className="mb-1 flex justify-between text-xs tabular-nums">
                      <label htmlFor="emi-rate" className="text-[#D4D4D8]">
                        Interest Rate (p.a.)
                      </label>
                      <span className="font-medium text-[#F4F4F6]">
                        {interestRate.toFixed(1)}%
                      </span>
                    </div>
                    <input
                      id="emi-rate"
                      type="range"
                      min={7.5}
                      max={16}
                      step={0.5}
                      value={interestRate}
                      onChange={(e) => setInterestRate(Number(e.target.value))}
                      className="emi-slider"
                    />
                  </div>

                  <div>
                    <div className="mb-1 flex justify-between text-xs tabular-nums">
                      <label htmlFor="emi-tenure" className="text-[#D4D4D8]">
                        Tenure
                      </label>
                      <span className="font-medium text-[#F4F4F6]">
                        {tenureMonths} months
                      </span>
                    </div>
                    <input
                      id="emi-tenure"
                      type="range"
                      min={12}
                      max={84}
                      step={12}
                      value={tenureMonths}
                      onChange={(e) => setTenureMonths(Number(e.target.value))}
                      className="emi-slider"
                    />
                  </div>
                </div>
              </div>

              {/* Primary & Secondary CTAs */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                <button
                  type="button"
                  onClick={() => onBookTestDrive(vehicle)}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#E5A93C] px-4 text-sm font-semibold text-[#0F0F12] whitespace-nowrap transition-colors hover:bg-[#F0B94D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F0B94D]"
                >
                  <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Book Test Drive</span>
                </button>

                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#272730] bg-[#0F0F12] px-4 text-sm font-semibold text-[#F4F4F6] whitespace-nowrap transition-colors hover:border-[#25D366]/70 hover:text-[#25D366] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366]"
                >
                  <MessageCircle className="h-4 w-4 shrink-0 text-[#25D366]" aria-hidden="true" />
                  <span>Chat on WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
