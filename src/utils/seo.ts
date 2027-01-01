import type { Vehicle } from '../types/dealer';
import { BUSINESS_INFO } from '../data/inventory';
import { getVehicleTitle } from './inventory';

/**
 * Generates Schema.org ItemList + Car JSON-LD structured data synchronized with live inventory.
 */
export function buildInventoryJsonLd(vehicles: Vehicle[], pageUrl?: string): Record<string, unknown> {
  const safeBaseUrl = pageUrl ? pageUrl.split('#')[0].split('?')[0] : '';

  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `${BUSINESS_INFO.name} Pre-Owned Inventory – Kompally, Hyderabad`,
    numberOfItems: vehicles.length,
    itemListElement: vehicles.map((car, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'Car',
        name: getVehicleTitle(car),
        brand: {
          '@type': 'Brand',
          name: car.make,
        },
        model: car.model,
        vehicleModelDate: String(car.year),
        bodyType: car.bodyType,
        fuelType: car.fuel,
        vehicleTransmission: car.transmission,
        color: car.color,
        mileageFromOdometer: {
          '@type': 'QuantitativeValue',
          value: car.kmDriven,
          unitCode: 'KMT',
        },
        itemCondition: 'https://schema.org/UsedCondition',
        offers: {
          '@type': 'Offer',
          price: car.priceInr,
          priceCurrency: 'INR',
          availability:
            car.status === 'Available'
              ? 'https://schema.org/InStock'
              : car.status === 'Reserved'
                ? 'https://schema.org/LimitedAvailability'
                : 'https://schema.org/SoldOut',
          url: safeBaseUrl ? `${safeBaseUrl}#inventory` : undefined,
          seller: {
            '@type': 'AutoDealer',
            name: BUSINESS_INFO.name,
            telephone: '+91-98499-47090',
          },
        },
      },
    })),
  };
}
