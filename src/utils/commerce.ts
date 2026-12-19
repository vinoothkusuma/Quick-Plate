import type {
  BillSummary,
  CartItem,
  Coupon,
  FilterState,
  MenuItem,
  OrderStatusStep,
  Restaurant,
} from '../types/app';

export const BASE_DELIVERY_FEE = 39;
export const PLATFORM_FEE = 6;
export const TAX_RATE = 0.05;
export const DEMO_OTP = '4829';

export function formatINR(amount: number): string {
  const safe = Math.max(0, Math.round(amount));
  return `₹${safe.toLocaleString('en-IN')}`;
}

export function validatePhoneNumber(raw: string): { valid: boolean; cleaned: string; error: string | null } {
  const digits = raw.replace(/\D/g, '');
  const cleaned = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
  if (cleaned.length === 0) {
    return { valid: false, cleaned, error: 'Enter your 10-digit mobile number to continue.' };
  }
  if (cleaned.length !== 10) {
    return { valid: false, cleaned, error: 'Please enter a complete 10-digit mobile number.' };
  }
  if (!/^[6-9]/.test(cleaned)) {
    return { valid: false, cleaned, error: 'Enter a valid mobile number starting with 6–9.' };
  }
  return { valid: true, cleaned, error: null };
}

export function validateOtpCode(otp: string, expected: string = DEMO_OTP): { valid: boolean; error: string | null } {
  const cleaned = otp.replace(/\D/g, '');
  if (cleaned.length !== 4) {
    return { valid: false, error: 'Enter the 4-digit verification code.' };
  }
  if (cleaned !== expected) {
    return { valid: false, error: `That code does not match. Use ${expected} for this demo.` };
  }
  return { valid: true, error: null };
}

export function updateCartItems(
  cart: CartItem[],
  item: MenuItem,
  restaurantName: string,
  delta: number
): CartItem[] {
  // Single-restaurant cart keeps checkout and live tracking consistent.
  const hasOtherRestaurant = cart.length > 0 && cart[0].restaurantId !== item.restaurantId;
  const baseCart = hasOtherRestaurant && delta > 0 ? [] : cart;

  const index = baseCart.findIndex((entry) => entry.item.id === item.id);
  if (index === -1) {
    if (delta <= 0) return baseCart;
    return [
      ...baseCart,
      {
        item,
        restaurantId: item.restaurantId,
        restaurantName,
        quantity: delta,
      },
    ];
  }

  const nextQty = baseCart[index].quantity + delta;
  if (nextQty <= 0) {
    return baseCart.filter((entry) => entry.item.id !== item.id);
  }

  return baseCart.map((entry, idx) =>
    idx === index ? { ...entry, quantity: nextQty } : entry
  );
}

export function getCartCount(cart: CartItem[]): number {
  return cart.reduce((sum, entry) => sum + entry.quantity, 0);
}

export function getItemQuantity(cart: CartItem[], itemId: string): number {
  const found = cart.find((entry) => entry.item.id === itemId);
  return found ? found.quantity : 0;
}

export function calculateBillSummary(
  cart: CartItem[],
  couponCode: string | null,
  coupons: Coupon[]
): BillSummary {
  const itemTotal = cart.reduce((sum, entry) => sum + entry.item.price * entry.quantity, 0);
  if (itemTotal === 0) {
    return {
      itemTotal: 0,
      discount: 0,
      deliveryFee: 0,
      platformFee: 0,
      taxes: 0,
      grandTotal: 0,
      savingsTotal: 0,
      couponError: null,
      appliedCoupon: null,
    };
  }

  let appliedCoupon: Coupon | null = null;
  let couponError: string | null = null;
  let discount = 0;
  let deliveryFee = BASE_DELIVERY_FEE;

  if (couponCode && couponCode.trim().length > 0) {
    const normalized = couponCode.trim().toUpperCase();
    const matched = coupons.find((c) => c.code.toUpperCase() === normalized);
    if (!matched) {
      couponError = `Coupon "${normalized}" was not found.`;
    } else if (itemTotal < matched.minSubtotal) {
      couponError = `Add ${formatINR(matched.minSubtotal - itemTotal)} more to unlock ${matched.code}.`;
    } else {
      appliedCoupon = matched;
      if (matched.type === 'flat') {
        discount = Math.min(matched.value, itemTotal);
      } else if (matched.type === 'percent') {
        const computed = Math.round((itemTotal * matched.value) / 100);
        discount = matched.maxDiscount ? Math.min(computed, matched.maxDiscount) : computed;
      } else if (matched.type === 'free_delivery') {
        deliveryFee = 0;
      }
    }
  }

  const taxableAmount = Math.max(0, itemTotal - discount);
  const taxes = Math.round(taxableAmount * TAX_RATE);
  const grandTotal = taxableAmount + deliveryFee + PLATFORM_FEE + taxes;
  const savingsTotal = discount + (appliedCoupon?.type === 'free_delivery' ? BASE_DELIVERY_FEE : 0);

  return {
    itemTotal,
    discount,
    deliveryFee,
    platformFee: PLATFORM_FEE,
    taxes,
    grandTotal,
    savingsTotal,
    couponError,
    appliedCoupon,
  };
}

export function filterRestaurants(restaurants: Restaurant[], filters: FilterState): Restaurant[] {
  const q = filters.query.trim().toLowerCase();
  const cat = filters.category.trim().toLowerCase();

  const filtered = restaurants.filter((restaurant) => {
    if (filters.vegOnly && !restaurant.isVegOnly) {
      // Include restaurants that have veg menu options only when strictly searching,
      // otherwise Veg Only filter highlights purely vegetarian kitchens cleanly.
      const hasAnyVeg = restaurant.menu.some((m) => m.isVeg);
      if (!q && !hasAnyVeg) return false;
      if (!restaurant.isVegOnly) return false;
    }

    if (filters.minRating > 0 && restaurant.rating < filters.minRating) {
      return false;
    }

    if (filters.maxDeliveryMins !== null && restaurant.deliveryMinutes > filters.maxDeliveryMins) {
      return false;
    }

    if (cat && cat !== 'all') {
      const catMatches =
        restaurant.cuisines.some((c) => c.toLowerCase().includes(cat)) ||
        restaurant.name.toLowerCase().includes(cat) ||
        restaurant.menu.some((m) => m.name.toLowerCase().includes(cat) || m.category.toLowerCase().includes(cat));
      if (!catMatches) return false;
    }

    if (q) {
      const textMatches =
        restaurant.name.toLowerCase().includes(q) ||
        restaurant.tagline.toLowerCase().includes(q) ||
        restaurant.area.toLowerCase().includes(q) ||
        restaurant.cuisines.some((c) => c.toLowerCase().includes(q)) ||
        restaurant.menu.some(
          (m) => m.name.toLowerCase().includes(q) || m.description.toLowerCase().includes(q)
        );
      if (!textMatches) return false;
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    if (filters.sortBy === 'rating') return b.rating - a.rating;
    if (filters.sortBy === 'time') return a.deliveryMinutes - b.deliveryMinutes;
    if (filters.sortBy === 'price_low') return a.priceForTwo - b.priceForTwo;
    return b.rating * 10 - b.distanceKm - (a.rating * 10 - a.distanceKm);
  });
}

export const ORDER_STEPS: { id: OrderStatusStep; label: string; detail: string; progress: number }[] = [
  {
    id: 'confirmed',
    label: 'Order confirmed',
    detail: 'The kitchen has accepted your order.',
    progress: 18,
  },
  {
    id: 'preparing',
    label: 'Freshly preparing',
    detail: 'Chefs are plating your meal right now.',
    progress: 48,
  },
  {
    id: 'picked_up',
    label: 'On the way',
    detail: 'Your delivery partner is heading to your door.',
    progress: 78,
  },
  {
    id: 'delivered',
    label: 'Delivered',
    detail: 'Enjoy your QuickPlate meal.',
    progress: 100,
  },
];

export function getNextOrderStep(step: OrderStatusStep): OrderStatusStep {
  if (step === 'confirmed') return 'preparing';
  if (step === 'preparing') return 'picked_up';
  return 'delivered';
}

export function getStepIndex(step: OrderStatusStep): number {
  const idx = ORDER_STEPS.findIndex((s) => s.id === step);
  return idx === -1 ? 0 : idx;
}

export function generateOrderId(): string {
  const suffix = Math.floor(1000 + Math.random() * 8999);
  return `QP-${suffix}`;
}
