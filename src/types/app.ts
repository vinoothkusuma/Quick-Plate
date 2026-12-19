export type ScreenId =
  | 'splash'
  | 'onboarding'
  | 'login'
  | 'home'
  | 'search'
  | 'restaurant'
  | 'cart'
  | 'checkout'
  | 'tracking'
  | 'orders'
  | 'profile';

export type PaymentMethod = 'upi' | 'card' | 'cod';

export type OrderStatusStep =
  | 'confirmed'
  | 'preparing'
  | 'picked_up'
  | 'delivered';

export interface UserProfile {
  name: string;
  phone: string;
  email: string;
  isLoggedIn: boolean;
}

export interface SavedAddress {
  id: string;
  label: 'Home' | 'Work' | 'Other';
  recipient: string;
  line1: string;
  area: string;
  landmark?: string;
  isDefault: boolean;
}

export interface FoodCategory {
  id: string;
  name: string;
  icon: 'salad' | 'pizza' | 'pasta' | 'fish' | 'soup' | 'coffee';
  cuisineMatch: string;
}

export interface MenuItem {
  id: string;
  restaurantId: string;
  name: string;
  category: string;
  description: string;
  price: number;
  isVeg: boolean;
  isBestseller?: boolean;
  rating?: number;
  image?: string;
  prepTime?: string;
}

export interface Restaurant {
  id: string;
  name: string;
  tagline: string;
  cuisines: string[];
  rating: number;
  ratingCount: string;
  deliveryMinutes: number;
  deliveryRange: string;
  priceForTwo: number;
  distanceKm: number;
  isVegOnly: boolean;
  offerLabel?: string;
  image: string;
  area: string;
  menu: MenuItem[];
}

export interface CartItem {
  item: MenuItem;
  restaurantId: string;
  restaurantName: string;
  quantity: number;
}

export interface Coupon {
  code: string;
  title: string;
  description: string;
  type: 'flat' | 'percent' | 'free_delivery';
  value: number;
  minSubtotal: number;
  maxDiscount?: number;
}

export interface FilterState {
  query: string;
  category: string;
  vegOnly: boolean;
  minRating: number;
  maxDeliveryMins: number | null;
  sortBy: 'recommended' | 'rating' | 'time' | 'price_low';
}

export interface OrderRecord {
  id: string;
  restaurantId: string;
  restaurantName: string;
  restaurantImage: string;
  items: { name: string; quantity: number; price: number; isVeg: boolean }[];
  itemTotal: number;
  discount: number;
  deliveryFee: number;
  taxes: number;
  grandTotal: number;
  couponCode: string | null;
  paymentMethod: PaymentMethod;
  address: SavedAddress;
  placedAt: string;
  etaMinutes: number;
  step: OrderStatusStep;
  partner: {
    name: string;
    rating: number;
    vehicle: string;
    phone: string;
    tripsCompleted: number;
  };
}

export interface BillSummary {
  itemTotal: number;
  discount: number;
  deliveryFee: number;
  platformFee: number;
  taxes: number;
  grandTotal: number;
  savingsTotal: number;
  couponError: string | null;
  appliedCoupon: Coupon | null;
}

export interface AppState {
  screen: ScreenId;
  user: UserProfile;
  addresses: SavedAddress[];
  selectedAddressId: string;
  selectedRestaurantId: string;
  cart: CartItem[];
  appliedCouponCode: string | null;
  filters: FilterState;
  orders: OrderRecord[];
  activeOrderId: string | null;
  hasSeenOnboarding: boolean;
  selectedPayment: PaymentMethod;
}
