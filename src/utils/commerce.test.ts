import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateBillSummary,
  filterRestaurants,
  getCartCount,
  getNextOrderStep,
  updateCartItems,
  validateOtpCode,
  validatePhoneNumber,
} from './commerce';
import { COUPONS, RESTAURANTS } from '../data/seed';
import type { CartItem } from '../types/app';

test('validatePhoneNumber accepts valid 10-digit numbers and rejects invalid ones', () => {
  assert.equal(validatePhoneNumber('9876543210').valid, true);
  assert.deepEqual(validatePhoneNumber('+91 98765-43210'), {
    valid: true,
    cleaned: '9876543210',
    error: null,
  });
  assert.equal(validatePhoneNumber('98765432109').valid, false);
  assert.equal(validatePhoneNumber('12345').valid, false);
  assert.equal(validatePhoneNumber('5123456789').valid, false);
  assert.equal(validatePhoneNumber('').valid, false);
});

test('validateOtpCode checks 4-digit match against expected code', () => {
  assert.equal(validateOtpCode('4829', '4829').valid, true);
  assert.equal(validateOtpCode('1234', '4829').valid, false);
  assert.equal(validateOtpCode('48', '4829').valid, false);
});

test('updateCartItems increments, decrements, removes, and isolates restaurants', () => {
  const bowl = RESTAURANTS[0].menu[0];
  const salad = RESTAURANTS[0].menu[1];
  const pasta = RESTAURANTS[1].menu[0];

  let cart: CartItem[] = [];
  cart = updateCartItems(cart, bowl, RESTAURANTS[0].name, 1);
  assert.equal(getCartCount(cart), 1);

  cart = updateCartItems(cart, bowl, RESTAURANTS[0].name, 1);
  cart = updateCartItems(cart, salad, RESTAURANTS[0].name, 1);
  assert.equal(getCartCount(cart), 3);

  cart = updateCartItems(cart, salad, RESTAURANTS[0].name, -1);
  assert.equal(cart.length, 1);
  assert.equal(cart[0].quantity, 2);

  // Adding from a different restaurant starts a fresh cart for that restaurant
  cart = updateCartItems(cart, pasta, RESTAURANTS[1].name, 1);
  assert.equal(cart.length, 1);
  assert.equal(cart[0].restaurantId, RESTAURANTS[1].id);
});

test('calculateBillSummary computes flat, percent, free delivery, and min-subtotal errors', () => {
  const bowl = RESTAURANTS[0].menu[0]; // 329
  const smallCart: CartItem[] = [
    { item: bowl, restaurantId: RESTAURANTS[0].id, restaurantName: RESTAURANTS[0].name, quantity: 1 },
  ];

  const belowMin = calculateBillSummary(smallCart, 'FRESH100', COUPONS);
  assert.equal(belowMin.discount, 0);
  assert.ok(belowMin.couponError?.includes('FRESH100'));

  const freeDel = calculateBillSummary(smallCart, 'FREEDEL', COUPONS);
  assert.equal(freeDel.deliveryFee, 0);
  assert.equal(freeDel.appliedCoupon?.code, 'FREEDEL');
  assert.equal(freeDel.savingsTotal, 39);

  const largeCart: CartItem[] = [
    { item: bowl, restaurantId: RESTAURANTS[0].id, restaurantName: RESTAURANTS[0].name, quantity: 2 },
  ]; // 658
  const flat = calculateBillSummary(largeCart, 'FRESH100', COUPONS);
  assert.equal(flat.itemTotal, 658);
  assert.equal(flat.discount, 100);
  assert.equal(flat.taxes, Math.round(558 * 0.05));
  assert.equal(flat.grandTotal, 558 + 39 + 6 + flat.taxes);

  const percent = calculateBillSummary(largeCart, 'WELCOME20', COUPONS);
  assert.equal(percent.discount, 132); // 20% of 658 = 131.6 -> 132
});

test('filterRestaurants filters by veg-only, query, rating, time, and sorts cleanly', () => {
  const veg = filterRestaurants(RESTAURANTS, {
    query: '',
    category: '',
    vegOnly: true,
    minRating: 0,
    maxDeliveryMins: null,
    sortBy: 'recommended',
  });
  assert.ok(veg.length >= 2);
  assert.ok(veg.every((r) => r.isVegOnly));

  const searched = filterRestaurants(RESTAURANTS, {
    query: 'pesto',
    category: '',
    vegOnly: false,
    minRating: 0,
    maxDeliveryMins: null,
    sortBy: 'recommended',
  });
  assert.equal(searched.length, 1);
  assert.equal(searched[0].id, 'casa-burrata');

  const fast = filterRestaurants(RESTAURANTS, {
    query: '',
    category: '',
    vegOnly: false,
    minRating: 4.5,
    maxDeliveryMins: 22,
    sortBy: 'time',
  });
  assert.ok(fast.every((r) => r.deliveryMinutes <= 22));
  assert.ok(fast[0].deliveryMinutes <= fast[fast.length - 1].deliveryMinutes);
});

test('getNextOrderStep advances lifecycle monotonically to delivered', () => {
  assert.equal(getNextOrderStep('confirmed'), 'preparing');
  assert.equal(getNextOrderStep('preparing'), 'picked_up');
  assert.equal(getNextOrderStep('picked_up'), 'delivered');
  assert.equal(getNextOrderStep('delivered'), 'delivered');
});
