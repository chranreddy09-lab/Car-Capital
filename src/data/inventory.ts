import type { GalleryItem, Vehicle, WhyUsItem } from '../types/dealer';

export const BUSINESS_INFO = {
  name: 'Car Capital',
  tagline: 'Quality Pre-Owned Cars in Kompally, Hyderabad',
  address: 'GFVG+W5H, Kompally, Hyderabad, Kaziguda, Telangana 500100',
  shortAddress: 'GFVG+W5H, Kompally, Kaziguda, Hyderabad',
  phoneDisplay: '+91 98499 47090',
  phoneHref: 'tel:+919849947090',
  whatsappNumber: '919849947090',
  defaultWhatsappMessage:
    "Hi Car Capital, I'm interested in a car from your inventory.",
  googleMapsUrl: 'https://maps.app.goo.gl/ArGrskX1mLBU6sno6',
  googleMapsEmbedUrl:
    'https://maps.google.com/maps?q=Kompally,+Kaziguda,+Hyderabad,+Telangana+500100&t=&z=14&ie=UTF8&iwloc=&output=embed',
  serviceAreas: ['Kompally', 'Kaziguda', 'Alwal', 'Secunderabad', 'Hyderabad'],
  hoursPlaceholder: 'Mon – Sun · Call ahead to confirm showroom hours',
} as const;

export const HERO_MEDIA = {
  src: '/src/assets/images/hero_showroom_1798808987099.jpg',
  alt: 'Car Capital modern pre-owned vehicle showroom in Kompally, Hyderabad with warm amber lighting',
};

/**
 * Single source of truth for vehicle listings.
 * To add a car, edit pricing, or mark a vehicle as "Sold" / "Reserved",
 * update this array — filters, counts, cards, modals, and enquiry dropdowns update automatically.
 */
export const INVENTORY: Vehicle[] = [
  {
    id: '2022-hyundai-creta-sx',
    year: 2022,
    make: 'Hyundai',
    model: 'Creta',
    variant: 'SX',
    priceInr: 1485000,
    fuel: 'Petrol',
    transmission: 'Automatic',
    bodyType: 'SUV',
    kmDriven: 28000,
    ownership: '1st Owner',
    color: 'Titan Grey',
    registration: 'TS 07 (Telangana)',
    insurance: 'Comprehensive',
    location: 'Kompally Showroom',
    status: 'Available',
    featured: true,
    isSampleListing: true,
    summary:
      'Well-kept compact SUV suited for daily Kompally-to-city commutes and weekend highway drives, combining automatic convenience with a clean service history.',
    highlights: [
      'Panoramic sunroof & ventilated front space',
      'Touchscreen infotainment with rear camera',
      'Automatic climate control & cruise control',
      'LED headlamp signature with machined alloys',
      'Keyless entry with push-button start',
      'Full inspection checklist ready at showroom',
    ],
    images: [
      {
        src: '/src/assets/images/car_creta_sx_1798808985505.jpg',
        alt: '2022 Hyundai Creta SX metallic grey front three-quarter view inside Car Capital showroom',
        label: 'Exterior Front 3/4',
      },
      {
        src: '/src/assets/images/gallery_delivery_bay_1798808989119.jpg',
        alt: 'Car Capital vehicle handover bay prepared for pre-owned car delivery in Kompally',
        label: 'Showroom Delivery Bay',
      },
      {
        src: '/src/assets/images/car_interior_cabin_1798808988371.jpg',
        alt: 'Sample detailed SUV cabin interior view showing clean seating and cockpit layout',
        label: 'Sample Interior Detail',
      },
    ],
  },
  {
    id: '2021-kia-seltos-htx',
    year: 2021,
    make: 'Kia',
    model: 'Seltos',
    variant: 'HTX',
    priceInr: 1290000,
    fuel: 'Diesel',
    transmission: 'Manual',
    bodyType: 'SUV',
    kmDriven: 41000,
    ownership: '1st Owner',
    color: 'Glacier White Pearl',
    registration: 'TS 08 (Telangana)',
    insurance: 'Comprehensive',
    location: 'Kompally Showroom',
    status: 'Available',
    featured: true,
    isSampleListing: true,
    summary:
      'Torquey diesel manual SUV offering strong highway fuel economy, confident road stance, and modern cabin tech—ideal for Hyderabad families.',
    highlights: [
      'Diesel manual powertrain for long-distance efficiency',
      '10.25-inch infotainment display & connected features',
      'LED crown jewel headlamps & DRLs',
      'Electric sunroof with rear AC vents',
      'Dual airbags, ABS with EBD & rear parking sensors',
      'Multi-point inspected exterior & underbody',
    ],
    images: [
      {
        src: '/src/assets/images/car_seltos_htx_1798808987678.jpg',
        alt: '2021 Kia Seltos HTX pearl white front three-quarter view inside Car Capital showroom',
        label: 'Exterior Front 3/4',
      },
      {
        src: '/src/assets/images/hero_showroom_1798808987099.jpg',
        alt: 'Car Capital evening showroom floor featuring inspected SUVs',
        label: 'Showroom Floor',
      },
      {
        src: '/src/assets/images/car_interior_cabin_1798808988371.jpg',
        alt: 'Sample detailed SUV cabin interior view showing clean seating and cockpit layout',
        label: 'Sample Interior Detail',
      },
    ],
  },
  {
    id: '2020-toyota-innova-crysta-gx',
    year: 2020,
    make: 'Toyota',
    model: 'Innova Crysta',
    variant: 'GX',
    priceInr: 1850000,
    fuel: 'Diesel',
    transmission: 'Automatic',
    bodyType: 'MPV',
    kmDriven: 58000,
    ownership: '1st Owner',
    color: 'Avant Garde Graphite',
    registration: 'TS 09 (Telangana)',
    insurance: 'Comprehensive',
    location: 'Kompally Showroom',
    status: 'Available',
    featured: true,
    isSampleListing: true,
    summary:
      'Spacious 7-seater diesel automatic MPV prized across Telangana for unmatched reliability, effortless highway cruising, and strong resale value.',
    highlights: [
      'Automatic diesel drivetrain with Eco & Power modes',
      'Generous three-row cabin with rear AC vents',
      'High-ground-clearance chassis built for Indian highways',
      'Steering-mounted audio & call controls',
      'Alloy wheels with clean tyre tread condition',
      'Verified documentation ready for RC transfer',
    ],
    images: [
      {
        src: '/src/assets/images/car_innova_crysta_1798808988781.jpg',
        alt: '2020 Toyota Innova Crysta GX dark graphite grey front three-quarter view in showroom',
        label: 'Exterior Front 3/4',
      },
      {
        src: '/src/assets/images/gallery_delivery_bay_1798808989119.jpg',
        alt: 'Car Capital delivery handover bay in Kompally, Hyderabad',
        label: 'Showroom Delivery Bay',
      },
      {
        src: '/src/assets/images/car_interior_cabin_1798808988371.jpg',
        alt: 'Sample detailed vehicle cabin interior view',
        label: 'Sample Interior Detail',
      },
    ],
  },
];

export const WHY_CHOOSE_US: WhyUsItem[] = [
  {
    id: 'inspected',
    number: '01',
    title: 'Multi-Point Inspected Cars',
    description:
      'Every vehicle undergoes mechanical, electrical, body-line, and road-test checks before it reaches our Kompally floor.',
  },
  {
    id: 'pricing',
    number: '02',
    title: 'Transparent Pricing',
    description:
      'Straightforward vehicle pricing with zero hidden charges—review full costs clearly before you decide.',
  },
  {
    id: 'financing',
    number: '03',
    title: 'Easy Financing & EMI Options',
    description:
      'Flexible used-car loan support with competitive down payment structures tailored to salaried and business buyers.',
  },
  {
    id: 'rc-transfer',
    number: '04',
    title: 'RC & Insurance Transfer Assistance',
    description:
      'End-to-end documentation handling for Telangana RTO ownership transfer, hypothecation, and insurance updates.',
  },
  {
    id: 'trade-in',
    number: '05',
    title: 'Fair Trade-In & Exchange Value',
    description:
      'Bring your current car for an honest, market-aligned valuation that adjusts smoothly against your upgrade.',
  },
  {
    id: 'local-support',
    number: '06',
    title: 'Local Kompally Showroom Support',
    description:
      'Conveniently located near Kaziguda and Alwal—stop by in person for test drives, queries, and post-purchase guidance.',
  },
];

export const SHOWROOM_GALLERY: GalleryItem[] = [
  {
    id: 'gallery-showroom-floor',
    src: '/src/assets/images/hero_showroom_1798808987099.jpg',
    alt: 'Main indoor showroom floor at Car Capital in Kompally',
    title: 'Main Showroom Floor',
    caption: 'Calm, well-lit inspection environment for browsing vehicles comfortably at any hour.',
  },
  {
    id: 'gallery-delivery-bay',
    src: '/src/assets/images/gallery_delivery_bay_1798808989119.jpg',
    alt: 'Dedicated handover delivery bay for customer pickups',
    title: 'Dedicated Delivery Bay',
    caption: 'Clean detailing and handover prep before every customer drives home.',
  },
  {
    id: 'gallery-creta',
    src: '/src/assets/images/car_creta_sx_1798808985505.jpg',
    alt: 'Compact grey SUV positioned under softbox studio lighting',
    title: 'Studio Inspection Light',
    caption: 'Overhead diffused lighting makes paint and panel condition easy to inspect up close.',
  },
  {
    id: 'gallery-seltos',
    src: '/src/assets/images/car_seltos_htx_1798808987678.jpg',
    alt: 'Pearl white mid-size SUV on dark polished concrete showroom floor',
    title: 'SUV Showcase',
    caption: 'Hand-picked compact and mid-size SUVs popular across North Hyderabad.',
  },
  {
    id: 'gallery-innova',
    src: '/src/assets/images/car_innova_crysta_1798808988781.jpg',
    alt: 'Dark graphite grey family MPV ready for showroom viewing',
    title: 'Family MPV Lineup',
    caption: 'Spacious seven-seater options maintained for dependable long-distance travel.',
  },
  {
    id: 'gallery-interior',
    src: '/src/assets/images/car_interior_cabin_1798808988371.jpg',
    alt: 'Freshly detailed leather interior cabin and cockpit',
    title: 'Cabin Detailing Standard',
    caption: 'Every listed car is deep-cleaned inside and out prior to buyer inspection.',
  },
];
