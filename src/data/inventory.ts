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
  googleMapsUrl: 'https://maps.app.goo.gl/ouxPajxjXsT5MsnJ7',
  googleMapsEmbedUrl:
    'https://maps.google.com/maps?q=17.5448006,78.4754759&hl=en&z=17&output=embed',
  serviceAreas: ['Kompally', 'Kaziguda', 'Alwal', 'Secunderabad', 'Hyderabad'],
  hoursPlaceholder: 'Mon – Sun · Call ahead to confirm showroom hours',
} as const;

export const HERO_MEDIA = {
  src: '/assets/aistudio/image_8c0550ca.png',
  alt: 'Car Capital showroom exterior in Kompally, Hyderabad featuring the CC logo, warm amber lighting, and glass display bays at sunset',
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
    id: 'gallery-showroom-exterior',
    src: '/assets/aistudio/image_8c0550ca.png',
    alt: 'Car Capital showroom exterior at sunset in Kompally with CC logo and glowing glass bays',
    title: 'Car Capital Showroom Front',
    caption: 'Architectural dusk view of our Kompally showroom featuring the CC facade and illuminated glass display bays.',
  },
  {
    id: 'gallery-indoor-floor',
    src: '/assets/aistudio/image_154fc63d.png',
    alt: 'Toyota Fortuner and Innova MPVs parked inside the bright Car Capital showroom floor',
    title: 'Indoor SUV Display',
    caption: 'Pre-owned SUVs and MPVs staged inside our bright, clean indoor display floor in Kompally.',
  },
  {
    id: 'gallery-daytime-entrance',
    src: '/assets/aistudio/image_a4f4a246.png',
    alt: 'Daytime view of the Car Capital Kompally showroom entrance, glass bay, and customer parking yard',
    title: 'Showroom Entrance & Yard',
    caption: 'Convenient drive-in entrance off Doolapally Road for easy vehicle inspections and test drives.',
  },
  {
    id: 'gallery-brand-facade',
    src: '/assets/aistudio/image_efd6dde0.png',
    alt: 'Close-up of Car Capital ribbed facade signage with pre-owned Hyundai SUVs inside the glass display',
    title: 'Buy With Ease, Sell With Peace',
    caption: 'Our signature Kompally storefront with curated SUVs visible through the full-height glass bay.',
  },
  {
    id: 'gallery-drive-through-bay',
    src: '/assets/aistudio/image_70fbca75.png',
    alt: 'Covered drive-through bay and side parking yard lined with pre-owned cars at Car Capital Kompally',
    title: 'Drive-Through Bay & Yard',
    caption: 'Spacious rear yard and covered bay holding pre-owned SUVs, sedans, and hatchbacks ready for test drives.',
  },
  {
    id: 'gallery-panoramic-storefront',
    src: '/assets/aistudio/image_265b3d24.png',
    alt: 'Wide panoramic view of the Car Capital Kompally showroom glass display lined with pre-owned SUVs and sedans',
    title: 'Full Showroom Glass Display',
    caption: 'Panoramic front view of our Kompally showroom featuring the curated glass bay and outdoor lineup.',
    objectFit: 'contain',
  },
];
