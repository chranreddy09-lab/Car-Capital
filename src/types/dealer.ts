export type FuelType = 'Petrol' | 'Diesel' | 'CNG' | 'Electric';
export type TransmissionType = 'Automatic' | 'Manual';
export type BodyType = 'SUV' | 'MPV' | 'Sedan' | 'Hatchback';
export type VehicleStatus = 'Available' | 'Reserved' | 'Sold';

export type PriceRangeKey = 'all' | 'under-12l' | '12l-16l' | 'above-16l';
export type SortOption = 'featured' | 'price-asc' | 'year-desc' | 'km-asc';

export interface VehicleImage {
  src: string;
  alt: string;
  label: string;
}

export interface Vehicle {
  id: string;
  year: number;
  make: string;
  model: string;
  variant: string;
  priceInr: number;
  fuel: FuelType;
  transmission: TransmissionType;
  bodyType: BodyType;
  kmDriven: number;
  ownership: string;
  color: string;
  registration: string;
  insurance: string;
  location: string;
  status: VehicleStatus;
  featured: boolean;
  isSampleListing: boolean;
  summary: string;
  highlights: string[];
  images: VehicleImage[];
}

export interface GalleryItem {
  id: string;
  src: string;
  alt: string;
  title: string;
  caption: string;
  objectFit?: 'cover' | 'contain';
}

export interface WhyUsItem {
  id: string;
  number: string;
  title: string;
  description: string;
}

export interface InventoryFilters {
  query: string;
  fuel: FuelType | 'All';
  transmission: TransmissionType | 'All';
  bodyType: BodyType | 'All';
  priceRange: PriceRangeKey;
  sortBy: SortOption;
}

export interface EnquiryFormValues {
  name: string;
  phone: string;
  vehicleLabel: string;
  visitDate: string;
  visitTime: string;
  message: string;
}

export type EnquiryFormErrors = Partial<Record<keyof EnquiryFormValues, string>>;
