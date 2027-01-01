import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildVehicleWhatsappUrl,
  buildEnquiryWhatsappMessage,
  calculateEmi,
  filterAndSortVehicles,
  formatInr,
  formatKm,
  validateEnquiryForm,
} from './inventory';
import { INVENTORY } from '../data/inventory';

test('formatInr formats Indian rupee grouping accurately', () => {
  assert.equal(formatInr(1485000), '₹14,85,000');
  assert.equal(formatInr(1290000), '₹12,90,000');
  assert.equal(formatInr(0), '₹0');
});

test('formatKm formats odometer reading with commas', () => {
  assert.equal(formatKm(28000), '28,000 km');
  assert.equal(formatKm(58000), '58,000 km');
});

test('filterAndSortVehicles filters by search query, fuel, transmission, body type, and price range', () => {
  const byQuery = filterAndSortVehicles(INVENTORY, {
    query: 'creta',
    fuel: 'All',
    transmission: 'All',
    bodyType: 'All',
    priceRange: 'all',
    sortBy: 'featured',
  });
  assert.equal(byQuery.length, 1);
  assert.equal(byQuery[0].id, '2022-hyundai-creta-sx');

  const dieselAuto = filterAndSortVehicles(INVENTORY, {
    query: '',
    fuel: 'Diesel',
    transmission: 'Automatic',
    bodyType: 'MPV',
    priceRange: 'above-16l',
    sortBy: 'featured',
  });
  assert.equal(dieselAuto.length, 1);
  assert.equal(dieselAuto[0].id, '2020-toyota-innova-crysta-gx');

  const empty = filterAndSortVehicles(INVENTORY, {
    query: 'fortuner',
    fuel: 'All',
    transmission: 'All',
    bodyType: 'All',
    priceRange: 'all',
    sortBy: 'featured',
  });
  assert.equal(empty.length, 0);
});

test('filterAndSortVehicles sorts by price, year, and km', () => {
  const byPrice = filterAndSortVehicles(INVENTORY, {
    query: '',
    fuel: 'All',
    transmission: 'All',
    bodyType: 'All',
    priceRange: 'all',
    sortBy: 'price-asc',
  });
  assert.deepEqual(
    byPrice.map((c) => c.make),
    ['Kia', 'Hyundai', 'Toyota']
  );

  const byYear = filterAndSortVehicles(INVENTORY, {
    query: '',
    fuel: 'All',
    transmission: 'All',
    bodyType: 'All',
    priceRange: 'all',
    sortBy: 'year-desc',
  });
  assert.deepEqual(
    byYear.map((c) => c.year),
    [2022, 2021, 2020]
  );

  const byKm = filterAndSortVehicles(INVENTORY, {
    query: '',
    fuel: 'All',
    transmission: 'All',
    bodyType: 'All',
    priceRange: 'all',
    sortBy: 'km-asc',
  });
  assert.deepEqual(
    byKm.map((c) => c.kmDriven),
    [28000, 41000, 58000]
  );
});

test('calculateEmi computes reducing-balance EMI accurately', () => {
  const res = calculateEmi(1485000, 285000, 10.5, 60);
  assert.equal(res.loanAmount, 1200000);
  assert.equal(res.monthlyEmi, 25793);
  assert.ok(res.totalInterest > 0);
  assert.equal(res.totalPayment, res.monthlyEmi * 60);

  const fullCash = calculateEmi(1000000, 1000000, 10, 48);
  assert.equal(fullCash.monthlyEmi, 0);
  assert.equal(fullCash.loanAmount, 0);
});

test('buildVehicleWhatsappUrl encodes the exact car name and price', () => {
  const url = buildVehicleWhatsappUrl(INVENTORY[0]);
  assert.ok(url.startsWith('https://wa.me/919849947090?text='));
  const decoded = decodeURIComponent(url.split('?text=')[1]);
  assert.ok(decoded.includes('2022 Hyundai Creta SX'));
  assert.ok(decoded.includes('₹14,85,000'));
});

test('validateEnquiryForm enforces required name and Indian mobile format', () => {
  const invalid = validateEnquiryForm({
    name: 'A',
    phone: '12345',
    vehicleLabel: '',
    visitDate: '',
    visitTime: '',
    message: '',
  });
  assert.ok(invalid.name);
  assert.ok(invalid.phone);
  assert.ok(invalid.vehicleLabel);

  const valid = validateEnquiryForm({
    name: 'Rajesh Kumar',
    phone: '9849947090',
    vehicleLabel: '2022 Hyundai Creta SX',
    visitDate: '2030-01-15',
    visitTime: '11:00 AM',
    message: 'Looking for a morning test drive.',
  });
  assert.deepEqual(valid, {});

  const msg = buildEnquiryWhatsappMessage({
    name: 'Rajesh Kumar',
    phone: '9849947090',
    vehicleLabel: '2022 Hyundai Creta SX',
    visitDate: '2030-01-15',
    visitTime: '11:00 AM',
    message: 'Interested in EMI.',
  });
  assert.ok(msg.includes('Rajesh Kumar'));
  assert.ok(msg.includes('2022 Hyundai Creta SX'));
});
