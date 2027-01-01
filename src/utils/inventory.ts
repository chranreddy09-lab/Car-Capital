import type {
  EnquiryFormErrors,
  EnquiryFormValues,
  InventoryFilters,
  PriceRangeKey,
  Vehicle,
} from '../types/dealer';

export const WHATSAPP_NUMBER = '919849947090';

/**
 * Formats an amount in INR using Indian numbering conventions (e.g. ₹14,85,000).
 */
export function formatInr(amount: number): string {
  if (!Number.isFinite(amount)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

/**
 * Formats INR as compact lakhs for filter labels or short summaries (e.g. ₹14.85 Lakh).
 */
export function formatInrLakhs(amount: number): string {
  const lakhs = amount / 100000;
  const formatted = Number.isInteger(lakhs) ? lakhs.toFixed(0) : lakhs.toFixed(2).replace(/\.?0+$/, '');
  return `₹${formatted} Lakh`;
}

/**
 * Formats odometer reading with Indian commas (e.g. 28,000 km).
 */
export function formatKm(km: number): string {
  return `${new Intl.NumberFormat('en-IN').format(Math.max(0, Math.round(km)))} km`;
}

export function getVehicleTitle(vehicle: Pick<Vehicle, 'year' | 'make' | 'model' | 'variant'>): string {
  return `${vehicle.year} ${vehicle.make} ${vehicle.model} ${vehicle.variant}`.trim();
}

export function matchesPriceRange(priceInr: number, range: PriceRangeKey): boolean {
  switch (range) {
    case 'under-12l':
      return priceInr < 1200000;
    case '12l-16l':
      return priceInr >= 1200000 && priceInr <= 1600000;
    case 'above-16l':
      return priceInr > 1600000;
    case 'all':
    default:
      return true;
  }
}

export function filterAndSortVehicles(vehicles: Vehicle[], filters: InventoryFilters): Vehicle[] {
  const normalizedQuery = filters.query.trim().toLowerCase();

  const filtered = vehicles.filter((car) => {
    if (filters.fuel !== 'All' && car.fuel !== filters.fuel) {
      return false;
    }
    if (filters.transmission !== 'All' && car.transmission !== filters.transmission) {
      return false;
    }
    if (filters.bodyType !== 'All' && car.bodyType !== filters.bodyType) {
      return false;
    }
    if (!matchesPriceRange(car.priceInr, filters.priceRange)) {
      return false;
    }
    if (normalizedQuery.length > 0) {
      const searchable = [
        car.year.toString(),
        car.make,
        car.model,
        car.variant,
        car.fuel,
        car.transmission,
        car.bodyType,
        car.color,
        car.registration,
        car.summary,
      ]
        .join(' ')
        .toLowerCase();
      return searchable.includes(normalizedQuery);
    }
    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    // Push sold cars to the end in default view
    if (filters.sortBy === 'featured') {
      const statusWeight = (status: Vehicle['status']) =>
        status === 'Available' ? 0 : status === 'Reserved' ? 1 : 2;
      const statusDiff = statusWeight(a.status) - statusWeight(b.status);
      if (statusDiff !== 0) return statusDiff;
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return b.year - a.year;
    }
    if (filters.sortBy === 'price-asc') {
      return a.priceInr - b.priceInr;
    }
    if (filters.sortBy === 'year-desc') {
      return b.year - a.year;
    }
    if (filters.sortBy === 'km-asc') {
      return a.kmDriven - b.kmDriven;
    }
    return 0;
  });

  return sorted;
}

export interface EmiResult {
  loanAmount: number;
  monthlyEmi: number;
  totalInterest: number;
  totalPayment: number;
}

/**
 * Computes standard reducing-balance monthly EMI.
 */
export function calculateEmi(
  priceInr: number,
  downPaymentInr: number,
  annualRatePercent: number,
  tenureMonths: number
): EmiResult {
  const safePrice = Math.max(0, priceInr);
  const safeDown = Math.min(safePrice, Math.max(0, downPaymentInr));
  const loanAmount = safePrice - safeDown;
  const safeMonths = Math.max(1, Math.round(tenureMonths));

  if (loanAmount === 0) {
    return { loanAmount: 0, monthlyEmi: 0, totalInterest: 0, totalPayment: 0 };
  }

  const monthlyRate = Math.max(0, annualRatePercent) / 12 / 100;
  if (monthlyRate === 0) {
    const monthlyEmi = Math.round(loanAmount / safeMonths);
    return {
      loanAmount,
      monthlyEmi,
      totalInterest: 0,
      totalPayment: loanAmount,
    };
  }

  const factor = Math.pow(1 + monthlyRate, safeMonths);
  const rawEmi = (loanAmount * monthlyRate * factor) / (factor - 1);
  const monthlyEmi = Math.round(rawEmi);
  const totalPayment = monthlyEmi * safeMonths;
  const totalInterest = Math.max(0, totalPayment - loanAmount);

  return { loanAmount, monthlyEmi, totalInterest, totalPayment };
}

export function buildWhatsappUrl(message: string, phone: string = WHATSAPP_NUMBER): string {
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function buildVehicleWhatsappUrl(vehicle: Pick<Vehicle, 'year' | 'make' | 'model' | 'variant' | 'priceInr'>): string {
  const title = getVehicleTitle(vehicle);
  return buildWhatsappUrl(
    `Hi Car Capital, I'm interested in the ${title} (${formatInr(vehicle.priceInr)}) listed in your Kompally inventory. Is it available for a test drive?`
  );
}

export function buildEnquiryWhatsappMessage(values: EnquiryFormValues): string {
  const parts = [
    `Hi Car Capital, I'd like to book a test drive / enquire.`,
    `Name: ${values.name.trim()}`,
    `Phone: ${values.phone.trim()}`,
    `Interested Car: ${values.vehicleLabel || 'General Inventory Enquiry'}`,
  ];
  if (values.visitDate) {
    parts.push(`Preferred Date: ${values.visitDate}`);
  }
  if (values.visitTime) {
    parts.push(`Preferred Time: ${values.visitTime}`);
  }
  if (values.message.trim()) {
    parts.push(`Message: ${values.message.trim()}`);
  }
  return parts.join('\n');
}

export function validateEnquiryForm(values: EnquiryFormValues): EnquiryFormErrors {
  const errors: EnquiryFormErrors = {};

  if (values.name.trim().length < 2) {
    errors.name = 'Please enter your full name.';
  }

  const digits = values.phone.replace(/\D/g, '');
  const isValidIndianMobile =
    (digits.length === 10 && /^[6-9]/.test(digits)) ||
    (digits.length === 12 && digits.startsWith('91') && /^[6-9]/.test(digits[2]));

  if (!isValidIndianMobile) {
    errors.phone = 'Enter a valid 10-digit Indian mobile number.';
  }

  if (!values.vehicleLabel.trim()) {
    errors.vehicleLabel = 'Please select a vehicle or general enquiry.';
  }

  if (values.visitDate) {
    const selected = new Date(`${values.visitDate}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (Number.isNaN(selected.getTime())) {
      errors.visitDate = 'Please choose a valid date.';
    } else if (selected < today) {
      errors.visitDate = 'Preferred visit date cannot be in the past.';
    }
  }

  return errors;
}

export function hasActiveFilters(filters: InventoryFilters): boolean {
  return (
    filters.query.trim().length > 0 ||
    filters.fuel !== 'All' ||
    filters.transmission !== 'All' ||
    filters.bodyType !== 'All' ||
    filters.priceRange !== 'all' ||
    filters.sortBy !== 'featured'
  );
}
