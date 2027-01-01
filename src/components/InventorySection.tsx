import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  ChevronDown,
  MessageCircle,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import type {
  BodyType,
  FuelType,
  InventoryFilters,
  PriceRangeKey,
  SortOption,
  TransmissionType,
  Vehicle,
} from '../types/dealer';
import {
  buildVehicleWhatsappUrl,
  filterAndSortVehicles,
  formatInr,
  formatKm,
  getVehicleTitle,
  hasActiveFilters,
} from '../utils/inventory';
import { SafeImage } from './SafeImage';

interface InventorySectionProps {
  vehicles: Vehicle[];
  loading: boolean;
  isUsingSampleFallback: boolean;
  onSelectVehicle: (vehicle: Vehicle) => void;
  onOpenAdmin?: () => void;
}

const DEFAULT_FILTERS: InventoryFilters = {
  query: '',
  fuel: 'All',
  transmission: 'All',
  bodyType: 'All',
  priceRange: 'all',
  sortBy: 'featured',
};

const FUEL_OPTIONS: Array<FuelType | 'All'> = ['All', 'Petrol', 'Diesel', 'CNG', 'Electric'];
const TRANSMISSION_OPTIONS: Array<TransmissionType | 'All'> = ['All', 'Automatic', 'Manual'];
const BODY_OPTIONS: Array<BodyType | 'All'> = ['All', 'SUV', 'MPV', 'Sedan', 'Hatchback'];
const PRICE_OPTIONS: Array<{ key: PriceRangeKey; label: string }> = [
  { key: 'all', label: 'Any Price' },
  { key: 'under-12l', label: 'Under ₹12L' },
  { key: '12l-16l', label: '₹12L – ₹16L' },
  { key: 'above-16l', label: 'Above ₹16L' },
];

export function InventorySection({
  vehicles,
  loading,
  isUsingSampleFallback,
  onSelectVehicle,
  onOpenAdmin,
}: InventorySectionProps) {
  const [filters, setFilters] = useState<InventoryFilters>(DEFAULT_FILTERS);
  const [showMoreFilters, setShowMoreFilters] = useState(false);

  const filteredVehicles = useMemo(
    () => filterAndSortVehicles(vehicles, filters),
    [vehicles, filters]
  );

  const activeFilterCount = hasActiveFilters(filters);

  function updateFilter<K extends keyof InventoryFilters>(
    key: K,
    value: InventoryFilters[K]
  ) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  function resetFilters() {
    setFilters(DEFAULT_FILTERS);
  }

  return (
    <section
      id="inventory"
      aria-labelledby="inventory-heading"
      className="border-b border-[#272730] bg-[#131318] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-sm font-medium text-[#E5A93C]">Current Inventory</p>
            <h2
              id="inventory-heading"
              className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F4F4F6] text-balance"
            >
              Pre-Owned Vehicles Ready to Inspect
            </h2>
          </div>
          <div className="max-w-md md:text-right">
            <p className="text-sm leading-relaxed text-[#A1A1AA]">
              {isUsingSampleFallback
                ? 'Sample showroom listings shown below—add, edit, or delete live vehicles with photos.'
                : 'Live showroom inventory synced directly from Car Capital Kompally.'}
            </p>
            {onOpenAdmin ? (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-[#E5A93C] hover:text-[#F0B94D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C] rounded-sm"
              >
                <span>Manage Inventory</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </div>

        {/* Search & Filter Controls */}
        <div className="mt-10 rounded-xl border border-[#272730] bg-[#18181D] p-4 sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            {/* Search Input */}
            <div className="relative flex-1">
              <label htmlFor="inventory-search" className="sr-only">
                Search cars by make, model, fuel, or keyword
              </label>
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1A1AA]"
                aria-hidden="true"
              />
              <input
                id="inventory-search"
                type="search"
                value={filters.query}
                onChange={(e) => updateFilter('query', e.target.value)}
                placeholder="Search by make, model, or keyword (e.g. Creta, Diesel, SUV)..."
                className="h-11 w-full rounded-lg border border-[#272730] bg-[#0F0F12] pl-10 pr-4 text-sm text-[#F4F4F6] placeholder:text-[#71717A] transition-colors focus:border-[#E5A93C] focus:outline-none focus:ring-1 focus:ring-[#E5A93C]"
              />
            </div>

            {/* Sort Select + Toggle More Filters */}
            <div className="flex items-center gap-3">
              <div className="relative flex-1 lg:flex-none">
                <label htmlFor="inventory-sort" className="sr-only">
                  Sort vehicles
                </label>
                <select
                  id="inventory-sort"
                  value={filters.sortBy}
                  onChange={(e) => updateFilter('sortBy', e.target.value as SortOption)}
                  className="h-11 w-full appearance-none rounded-lg border border-[#272730] bg-[#0F0F12] pl-3.5 pr-10 text-sm text-[#F4F4F6] transition-colors focus:border-[#E5A93C] focus:outline-none focus:ring-1 focus:ring-[#E5A93C]"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="year-desc">Year: Newest First</option>
                  <option value="km-asc">KM: Lowest First</option>
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1A1AA]"
                  aria-hidden="true"
                />
              </div>

              <button
                type="button"
                onClick={() => setShowMoreFilters((prev) => !prev)}
                aria-expanded={showMoreFilters}
                className="inline-flex h-11 lg:hidden items-center gap-2 rounded-lg border border-[#272730] bg-[#0F0F12] px-3.5 text-sm font-medium text-[#F4F4F6] whitespace-nowrap hover:border-[#3F3F4A]"
              >
                <SlidersHorizontal className="h-4 w-4 text-[#E5A93C]" aria-hidden="true" />
                <span>Filters</span>
              </button>
            </div>
          </div>

          {/* Interactive Filter Chip Rows (always visible on desktop, toggleable on mobile) */}
          <div
            className={`mt-4 space-y-3 border-t border-[#272730] pt-4 ${
              showMoreFilters ? 'block' : 'hidden lg:block'
            }`}
          >
            <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
              {/* Fuel Filter */}
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by fuel type">
                <span className="mr-1.5 text-xs font-medium text-[#A1A1AA]">Fuel:</span>
                {FUEL_OPTIONS.map((fuel) => {
                  const active = filters.fuel === fuel;
                  return (
                    <button
                      key={fuel}
                      type="button"
                      onClick={() => updateFilter('fuel', fuel)}
                      aria-pressed={active}
                      className={`h-8 rounded-md px-3 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C] ${
                        active
                          ? 'bg-[#E5A93C] text-[#0F0F12]'
                          : 'bg-[#0F0F12] text-[#D4D4D8] border border-[#272730] hover:border-[#3F3F4A] hover:text-[#F4F4F6]'
                      }`}
                    >
                      {fuel}
                    </button>
                  );
                })}
              </div>

              {/* Transmission Filter */}
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by transmission">
                <span className="mr-1.5 text-xs font-medium text-[#A1A1AA]">Transmission:</span>
                {TRANSMISSION_OPTIONS.map((tx) => {
                  const active = filters.transmission === tx;
                  return (
                    <button
                      key={tx}
                      type="button"
                      onClick={() => updateFilter('transmission', tx)}
                      aria-pressed={active}
                      className={`h-8 rounded-md px-3 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C] ${
                        active
                          ? 'bg-[#E5A93C] text-[#0F0F12]'
                          : 'bg-[#0F0F12] text-[#D4D4D8] border border-[#272730] hover:border-[#3F3F4A] hover:text-[#F4F4F6]'
                      }`}
                    >
                      {tx}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
              {/* Body Type Filter */}
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by body type">
                <span className="mr-1.5 text-xs font-medium text-[#A1A1AA]">Body Type:</span>
                {BODY_OPTIONS.map((body) => {
                  const active = filters.bodyType === body;
                  return (
                    <button
                      key={body}
                      type="button"
                      onClick={() => updateFilter('bodyType', body)}
                      aria-pressed={active}
                      className={`h-8 rounded-md px-3 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C] ${
                        active
                          ? 'bg-[#E5A93C] text-[#0F0F12]'
                          : 'bg-[#0F0F12] text-[#D4D4D8] border border-[#272730] hover:border-[#3F3F4A] hover:text-[#F4F4F6]'
                      }`}
                    >
                      {body}
                    </button>
                  );
                })}
              </div>

              {/* Price Range Filter */}
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by price range">
                <span className="mr-1.5 text-xs font-medium text-[#A1A1AA]">Price:</span>
                {PRICE_OPTIONS.map((opt) => {
                  const active = filters.priceRange === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => updateFilter('priceRange', opt.key)}
                      aria-pressed={active}
                      className={`h-8 rounded-md px-3 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C] ${
                        active
                          ? 'bg-[#E5A93C] text-[#0F0F12]'
                          : 'bg-[#0F0F12] text-[#D4D4D8] border border-[#272730] hover:border-[#3F3F4A] hover:text-[#F4F4F6]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Count & Reset Bar */}
          <div className="mt-4 flex items-center justify-between border-t border-[#272730]/70 pt-3 text-xs text-[#A1A1AA]">
            <p className="tabular-nums">
              {loading ? (
                'Loading inventory...'
              ) : (
                <>
                  Showing <span className="font-semibold text-[#F4F4F6]">{filteredVehicles.length}</span>{' '}
                  of {vehicles.length} {vehicles.length === 1 ? 'vehicle' : 'vehicles'}
                </>
              )}
            </p>
            {activeFilterCount ? (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 font-medium text-[#E5A93C] hover:text-[#F0B94D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C] rounded-sm"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear filters</span>
              </button>
            ) : null}
          </div>
        </div>

        {/* Inventory Grid, Loading Skeletons, or Empty State */}
        {loading ? (
          <div
            aria-label="Loading vehicles"
            className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
          >
            {[0, 1, 2].map((slot) => (
              <div
                key={slot}
                className="overflow-hidden rounded-xl border border-[#272730] bg-[#18181D]"
              >
                <div className="aspect-[4/3] w-full animate-pulse bg-[#202027]" />
                <div className="space-y-3 p-5">
                  <div className="h-3.5 w-28 animate-pulse rounded bg-[#272730]" />
                  <div className="h-5 w-48 animate-pulse rounded bg-[#272730]" />
                  <div className="h-7 w-32 animate-pulse rounded bg-[#272730]" />
                  <div className="mt-4 grid grid-cols-2 gap-2.5 pt-2">
                    <div className="h-11 animate-pulse rounded-lg bg-[#272730]" />
                    <div className="h-11 animate-pulse rounded-lg bg-[#272730]" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredVehicles.length === 0 ? (
          <div className="mt-10 rounded-xl border border-[#272730] bg-[#18181D] px-6 py-16 text-center">
            <h3 className="font-display text-xl font-semibold text-[#F4F4F6]">
              No vehicles match your current filters
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#A1A1AA]">
              Try broadening your search, removing a filter, or contact us directly—fresh
              arrivals may not yet be listed online.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 inline-flex h-10 items-center justify-center rounded-lg bg-[#E5A93C] px-5 text-sm font-semibold text-[#0F0F12] transition-colors hover:bg-[#F0B94D]"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div
            data-testid="inventory-grid"
            className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
          >
            {filteredVehicles.map((car) => {
              const title = getVehicleTitle(car);
              const whatsappHref = buildVehicleWhatsappUrl(car);
              const primaryImage = car.images[0];

              return (
                <article
                  key={car.id}
                  data-testid={`vehicle-card-${car.id}`}
                  className="group flex flex-col overflow-hidden rounded-xl border border-[#272730] bg-[#18181D] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#3F3F4A]"
                >
                  {/* 4:3 Image Frame */}
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0F0F12]">
                    <SafeImage
                      src={primaryImage?.src || ''}
                      alt={primaryImage?.alt || title}
                      fallbackLabel={title}
                      className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                    />
                    {car.status !== 'Available' ? (
                      <div className="absolute inset-x-0 bottom-0 bg-[#0F0F12]/88 px-4 py-2 text-xs font-semibold text-[#E5A93C]">
                        Status: {car.status}
                      </div>
                    ) : null}
                  </div>

                  {/* Card Body — Clean Unboxed Typography */}
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-medium text-[#A1A1AA]">
                          {car.year}
                          <span aria-hidden="true" className="mx-1.5 text-[#52525B]">
                            ·
                          </span>
                          {car.bodyType}
                          <span aria-hidden="true" className="mx-1.5 text-[#52525B]">
                            ·
                          </span>
                          {car.ownership}
                        </p>
                        <h3 className="mt-1 font-display text-lg font-bold tracking-tight text-[#F4F4F6]">
                          {car.make} {car.model} {car.variant}
                        </h3>
                      </div>
                    </div>

                    <p className="mt-3 font-display text-2xl font-bold text-[#F4F4F6] tabular-nums">
                      {formatInr(car.priceInr)}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-[#272730] pt-3 text-xs sm:text-sm text-[#A1A1AA] tabular-nums">
                      <span>{car.fuel}</span>
                      <span aria-hidden="true" className="text-[#52525B]">
                        ·
                      </span>
                      <span>{car.transmission}</span>
                      <span aria-hidden="true" className="text-[#52525B]">
                        ·
                      </span>
                      <span>{formatKm(car.kmDriven)}</span>
                    </div>

                    {/* Bottom Actions */}
                    <div className="mt-auto grid grid-cols-2 gap-2.5 pt-5">
                      <button
                        type="button"
                        onClick={() => onSelectVehicle(car)}
                        aria-label={`View details for ${title}`}
                        className="inline-flex h-11 items-center justify-center gap-1.5 rounded-lg bg-[#E5A93C] px-3 text-sm font-semibold text-[#0F0F12] whitespace-nowrap transition-colors duration-150 hover:bg-[#F0B94D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F0B94D]"
                      >
                        <span>View Details</span>
                        <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                      </button>

                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`WhatsApp enquiry for ${title}`}
                        className="inline-flex h-11 items-center justify-center gap-1.5 rounded-lg border border-[#272730] bg-[#0F0F12] px-3 text-sm font-semibold text-[#F4F4F6] whitespace-nowrap transition-colors duration-150 hover:border-[#25D366]/70 hover:text-[#25D366] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366]"
                      >
                        <MessageCircle className="h-4 w-4 shrink-0 text-[#25D366]" aria-hidden="true" />
                        <span>WhatsApp</span>
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
