import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildFirestoreVehiclePayload,
  createEmptyDraft,
  getPrimaryImage,
  isAllowedImageUrl,
  MAX_IMAGE_URL_LEN,
  parseHighlights,
  slugifyVehicleId,
  validateAdminVehicleDraft,
  vehicleToDraft,
} from './admin';
import { buildInventoryJsonLd } from './seo';
import { INVENTORY } from '../data/inventory';

test('slugifyVehicleId produces safe Firestore document IDs', () => {
  const id = slugifyVehicleId(2023, 'Maruti Suzuki', 'Grand Vitara', 'Alpha+');
  assert.match(id, /^[a-zA-Z0-9_\-]+$/);
  assert.equal(id, '2023-maruti-suzuki-grand-vitara-alpha');
});

test('isAllowedImageUrl permits presets, https URLs, safe data image URLs, and rejects unsafe or oversized inputs', () => {
  assert.equal(isAllowedImageUrl(''), true);
  assert.equal(isAllowedImageUrl('/src/assets/images/car_creta_sx_1798808985505.jpg'), true);
  assert.equal(isAllowedImageUrl('https://cdn.example.com/car.jpg'), true);
  assert.equal(isAllowedImageUrl('data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ=='), true);
  assert.equal(isAllowedImageUrl('data:image/webp;base64,UklGRh4AAABXRUJQ'), true);
  assert.equal(isAllowedImageUrl('data:image/png;base64,iVBORw0KGgoAAAANS'), true);
  assert.equal(isAllowedImageUrl('data:image/svg+xml;base64,PHN2Zz4='), false);
  assert.equal(isAllowedImageUrl('javascript:alert(1)'), false);
  assert.equal(isAllowedImageUrl('http://insecure.example.com/car.jpg'), false);
  assert.equal(isAllowedImageUrl('https://example.com/bad space.jpg'), false);
  assert.equal(
    isAllowedImageUrl(`data:image/jpeg;base64,${'A'.repeat(MAX_IMAGE_URL_LEN)}`),
    false
  );
});

test('parseHighlights splits lines/commas and caps at 12 bounded items', () => {
  const list = parseHighlights('Sunroof\nRear camera, Cruise control\n\nAirbags');
  assert.deepEqual(list, ['Sunroof', 'Rear camera', 'Cruise control', 'Airbags']);

  const many = Array.from({ length: 20 }, (_, i) => `Feature ${i + 1}`).join('\n');
  assert.equal(parseHighlights(many).length, 12);
});

test('getPrimaryImage returns starred cover image or falls back to first item', () => {
  const items = [
    { id: 'img-1', src: 'https://example.com/1.jpg', label: 'Rear', isPrimary: false },
    { id: 'img-2', src: 'https://example.com/2.jpg', label: 'Front', isPrimary: true },
  ];
  assert.equal(getPrimaryImage(items)?.id, 'img-2');
  assert.equal(
    getPrimaryImage([{ id: 'img-a', src: 'https://example.com/a.jpg', label: 'Side', isPrimary: false }])?.id,
    'img-a'
  );
  assert.equal(getPrimaryImage([]), undefined);
});

test('validateAdminVehicleDraft blocks missing fields, invalid photos, and > 6 images', () => {
  const empty = createEmptyDraft();
  const errs = validateAdminVehicleDraft(empty);
  assert.ok(errs.make);
  assert.ok(errs.model);
  assert.ok(errs.priceInr);
  assert.ok(errs.kmDriven);
  assert.ok(errs.color);

  const validDraft = {
    ...empty,
    year: '2023',
    make: 'Honda',
    model: 'City',
    variant: 'VX',
    priceInr: '1320000',
    kmDriven: '18500',
    color: 'Obsidian Blue',
    summary: 'Single owner automatic sedan.',
    images: [
      { id: 'img-1', src: 'https://example.com/honda-rear.jpg', label: 'Rear View', isPrimary: false },
      { id: 'img-2', src: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ==', label: 'Front 3/4', isPrimary: true },
    ],
  };
  assert.deepEqual(validateAdminVehicleDraft(validDraft), {});

  const payload = buildFirestoreVehiclePayload(validDraft, '2023-honda-city-vx');
  assert.equal(payload.priceInr, 1320000);
  assert.equal(payload.kmDriven, 18500);
  assert.equal(payload.isSampleListing, false);
  assert.equal(payload.imageUrl, 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ==');
  assert.ok(payload.imageAlt.includes('Honda City VX'));

  const tooMany = Array.from({ length: 7 }, (_, i) => ({
    id: `img-${i}`,
    src: `https://example.com/${i}.jpg`,
    label: `Photo ${i + 1}`,
    isPrimary: i === 0,
  }));
  assert.ok(validateAdminVehicleDraft({ ...validDraft, images: tooMany }).images);

  const badPhoto = [{ id: 'bad', src: 'javascript:alert(1)', label: 'Bad', isPrimary: true }];
  assert.ok(validateAdminVehicleDraft({ ...validDraft, images: badPhoto }).images);
});

test('vehicleToDraft preserves vehicle id, highlights, and primary cover image', () => {
  const car = INVENTORY[0];
  const draft = vehicleToDraft(car);
  assert.equal(draft.id, car.id);
  assert.equal(draft.highlightsText.split('\n').length, car.highlights.length);
  assert.equal(draft.images.length, car.images.length);
  assert.equal(draft.images[0].isPrimary, true);
});

test('buildInventoryJsonLd generates valid Schema.org ItemList with Car offers', () => {
  const jsonLd = buildInventoryJsonLd(INVENTORY, 'https://carcapital.example.com/');
  assert.equal(jsonLd['@type'], 'ItemList');
  assert.equal(jsonLd.numberOfItems, INVENTORY.length);
  const items = jsonLd.itemListElement as Array<{ item: { '@type': string; offers: { priceCurrency: string } } }>;
  assert.equal(items[0].item['@type'], 'Car');
  assert.equal(items[0].item.offers.priceCurrency, 'INR');
});
