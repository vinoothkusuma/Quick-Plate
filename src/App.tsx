/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import type {
  AppState,
  FilterState,
  MenuItem,
  OrderRecord,
  PaymentMethod,
  SavedAddress,
  ScreenId,
} from './types/app';
import {
  COUPONS,
  DEFAULT_ADDRESSES,
  DELIVERY_PARTNERS,
  INITIAL_ORDERS,
  RESTAURANTS,
} from './data/seed';
import {
  calculateBillSummary,
  generateOrderId,
  getCartCount,
  getNextOrderStep,
  updateCartItems,
} from './utils/commerce';
import { QuickPlateLogo } from './components/QuickPlateLogo';
import { BottomNav } from './components/BottomNav';
import { SplashScreen } from './screens/SplashScreen';
import { OnboardingScreen } from './screens/OnboardingScreen';
import { LoginScreen } from './screens/LoginScreen';
import { HomeScreen } from './screens/HomeScreen';
import { SearchScreen } from './screens/SearchScreen';
import { RestaurantScreen } from './screens/RestaurantScreen';
import { CartScreen } from './screens/CartScreen';
import { CheckoutScreen } from './screens/CheckoutScreen';
import { TrackingScreen } from './screens/TrackingScreen';
import { OrderHistoryScreen } from './screens/OrderHistoryScreen';
import { ProfileScreen } from './screens/ProfileScreen';

const STORAGE_KEY = 'quickplate_state_v1';

const DEFAULT_FILTERS: FilterState = {
  query: '',
  category: '',
  vegOnly: false,
  minRating: 0,
  maxDeliveryMins: null,
  sortBy: 'recommended',
};

const SCREEN_DIRECTORY: { id: ScreenId; label: string; group: string }[] = [
  { id: 'splash', label: '01. Splash', group: 'Entry' },
  { id: 'onboarding', label: '02. Onboarding', group: 'Entry' },
  { id: 'login', label: '03. Login & OTP', group: 'Entry' },
  { id: 'home', label: '04. Home', group: 'Browse' },
  { id: 'search', label: '05. Search & Filters', group: 'Browse' },
  { id: 'restaurant', label: '06. Restaurant Page', group: 'Browse' },
  { id: 'cart', label: '07. Cart', group: 'Order' },
  { id: 'checkout', label: '08. Checkout', group: 'Order' },
  { id: 'tracking', label: '09. Live Tracking', group: 'Order' },
  { id: 'orders', label: '10. Order History', group: 'Account' },
  { id: 'profile', label: '11. Profile & Addresses', group: 'Account' },
];

const SWATCHES = [
  { name: 'Deep Teal', hex: '#0F4C5C', text: 'text-white' },
  { name: 'Soft Yellow', hex: '#F4D35E', text: 'text-[#13262A]' },
  { name: 'Clean Off-White', hex: '#F7F9F8', text: 'text-[#13262A] border border-[#DCE6E4]' },
];

function createDefaultState(): AppState {
  const autostart =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  return {
    screen: autostart ? 'home' : 'splash',
    user: {
      name: 'Ananya Rao',
      phone: '9876543210',
      email: 'ananya.rao@example.com',
      isLoggedIn: autostart,
    },
    addresses: DEFAULT_ADDRESSES,
    selectedAddressId: DEFAULT_ADDRESSES[0].id,
    selectedRestaurantId: RESTAURANTS[0].id,
    cart: [],
    appliedCouponCode: null,
    filters: DEFAULT_FILTERS,
    orders: INITIAL_ORDERS,
    activeOrderId: INITIAL_ORDERS[0].id,
    hasSeenOnboarding: autostart,
    selectedPayment: 'upi',
  };
}

function loadInitialState(): AppState {
  const fallback = createDefaultState();
  if (typeof window === 'undefined') return fallback;

  const autostart = new URLSearchParams(window.location.search).get('autostart') === '1';
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const addresses =
      Array.isArray(parsed.addresses) && parsed.addresses.length > 0
        ? parsed.addresses
        : DEFAULT_ADDRESSES;
    const selectedAddressId = addresses.some((a) => a.id === parsed.selectedAddressId)
      ? (parsed.selectedAddressId as string)
      : addresses[0].id;
    const orders =
      Array.isArray(parsed.orders) && parsed.orders.length > 0
        ? parsed.orders
        : INITIAL_ORDERS;

    return {
      ...fallback,
      ...parsed,
      addresses,
      selectedAddressId,
      orders,
      filters: { ...DEFAULT_FILTERS, ...(parsed.filters ?? {}) },
      screen: autostart ? 'home' : parsed.screen ?? fallback.screen,
    };
  } catch {
    return fallback;
  }
}

export default function App() {
  const [state, setState] = useState<AppState>(loadInitialState);
  const [toast, setToast] = useState<string | null>(null);
  const [previousScreen, setPreviousScreen] = useState<ScreenId>('home');
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted browsing contexts.
    }
  }, [state]);

  const showToast = (message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  };

  const navigate = (next: ScreenId) => {
    setState((prev) => {
      if (prev.screen !== next) {
        setPreviousScreen(prev.screen);
      }
      return { ...prev, screen: next };
    });
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  };

  const selectedAddress =
    state.addresses.find((a) => a.id === state.selectedAddressId) ?? state.addresses[0];

  const selectedRestaurant =
    RESTAURANTS.find((r) => r.id === state.selectedRestaurantId) ?? RESTAURANTS[0];

  const bill = useMemo(
    () => calculateBillSummary(state.cart, state.appliedCouponCode, COUPONS),
    [state.cart, state.appliedCouponCode]
  );

  const cartCount = useMemo(() => getCartCount(state.cart), [state.cart]);

  const activeOrder = useMemo(
    () => state.orders.find((o) => o.step !== 'delivered'),
    [state.orders]
  );

  const trackedOrder = useMemo(
    () => state.orders.find((o) => o.id === state.activeOrderId) ?? activeOrder ?? state.orders[0],
    [state.orders, state.activeOrderId, activeOrder]
  );

  const handleUpdateQty = (item: MenuItem, restaurantName: string, delta: number) => {
    setState((prev) => {
      const replacingRestaurant =
        delta > 0 && prev.cart.length > 0 && prev.cart[0].restaurantId !== item.restaurantId;
      const nextCart = updateCartItems(prev.cart, item, restaurantName, delta);
      if (replacingRestaurant) {
        showToast(`Started a new cart from ${restaurantName}`);
      }
      return {
        ...prev,
        cart: nextCart,
        appliedCouponCode: nextCart.length === 0 ? null : prev.appliedCouponCode,
      };
    });
  };

  const handleApplyCoupon = (code: string | null) => {
    setState((prev) => ({ ...prev, appliedCouponCode: code }));
  };

  const handlePlaceOrder = () => {
    if (state.cart.length === 0) return;
    const restaurantId = state.cart[0].restaurantId;
    const restaurantName = state.cart[0].restaurantName;
    const restaurant = RESTAURANTS.find((r) => r.id === restaurantId) ?? RESTAURANTS[0];
    const partner = DELIVERY_PARTNERS[state.orders.length % DELIVERY_PARTNERS.length];

    const newOrder: OrderRecord = {
      id: generateOrderId(),
      restaurantId,
      restaurantName,
      restaurantImage: restaurant.image,
      items: state.cart.map((entry) => ({
        name: entry.item.name,
        quantity: entry.quantity,
        price: entry.item.price,
        isVeg: entry.item.isVeg,
      })),
      itemTotal: bill.itemTotal,
      discount: bill.discount,
      deliveryFee: bill.deliveryFee,
      taxes: bill.taxes,
      grandTotal: bill.grandTotal,
      couponCode: bill.appliedCoupon?.code ?? null,
      paymentMethod: state.selectedPayment,
      address: selectedAddress,
      placedAt: 'Just now',
      etaMinutes: restaurant.deliveryMinutes,
      step: 'confirmed',
      partner,
    };

    setState((prev) => ({
      ...prev,
      orders: [newOrder, ...prev.orders],
      activeOrderId: newOrder.id,
      cart: [],
      appliedCouponCode: null,
      screen: 'tracking',
    }));
    if (scrollContainerRef.current) scrollContainerRef.current.scrollTop = 0;
  };

  const handleAdvanceOrderStep = (orderId: string) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((order) => {
        if (order.id !== orderId) return order;
        const nextStep = getNextOrderStep(order.step);
        const nextEta =
          nextStep === 'preparing'
            ? Math.max(12, Math.round(order.etaMinutes * 0.72))
            : nextStep === 'picked_up'
            ? Math.max(6, Math.round(order.etaMinutes * 0.45))
            : 0;
        return { ...order, step: nextStep, etaMinutes: nextEta };
      }),
    }));
  };

  const handleReorder = (order: OrderRecord) => {
    const restaurant = RESTAURANTS.find((r) => r.id === order.restaurantId);
    if (!restaurant) {
      navigate('home');
      return;
    }
    const rebuilt = order.items
      .map((line) => {
        const match = restaurant.menu.find((m) => m.name === line.name);
        if (!match) return null;
        return {
          item: match,
          restaurantId: restaurant.id,
          restaurantName: restaurant.name,
          quantity: line.quantity,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    if (rebuilt.length === 0) {
      navigate('restaurant');
      return;
    }

    setState((prev) => ({
      ...prev,
      selectedRestaurantId: restaurant.id,
      cart: rebuilt,
      screen: 'cart',
    }));
    showToast(`Loaded ${order.restaurantName} items into cart`);
    if (scrollContainerRef.current) scrollContainerRef.current.scrollTop = 0;
  };

  const handleAddAddress = (input: Omit<SavedAddress, 'id' | 'isDefault'>) => {
    const newAddr: SavedAddress = {
      ...input,
      id: `addr-${Date.now()}`,
      isDefault: false,
    };
    setState((prev) => ({
      ...prev,
      addresses: [...prev.addresses, newAddr],
      selectedAddressId: newAddr.id,
    }));
    showToast(`${input.label} address saved`);
  };

  const handleDeleteAddress = (id: string) => {
    setState((prev) => {
      if (prev.addresses.length <= 1) return prev;
      const next = prev.addresses.filter((a) => a.id !== id);
      const nextSelected =
        prev.selectedAddressId === id ? next[0].id : prev.selectedAddressId;
      return { ...prev, addresses: next, selectedAddressId: nextSelected };
    });
  };

  const showBottomNav = ![
    'splash',
    'onboarding',
    'login',
    'checkout',
    'tracking',
  ].includes(state.screen);

  const renderActiveScreen = () => {
    switch (state.screen) {
      case 'splash':
        return (
          <SplashScreen
            onContinue={() =>
              navigate(state.hasSeenOnboarding ? (state.user.isLoggedIn ? 'home' : 'login') : 'onboarding')
            }
          />
        );
      case 'onboarding':
        return (
          <OnboardingScreen
            onFinish={() => {
              setState((prev) => ({
                ...prev,
                hasSeenOnboarding: true,
                screen: 'login',
              }));
            }}
            onSkip={() => {
              setState((prev) => ({
                ...prev,
                hasSeenOnboarding: true,
                screen: 'home',
              }));
            }}
          />
        );
      case 'login':
        return (
          <LoginScreen
            initialPhone={state.user.phone}
            onSuccess={(phone, name) => {
              setState((prev) => ({
                ...prev,
                user: {
                  ...prev.user,
                  phone,
                  name: name ?? prev.user.name,
                  isLoggedIn: true,
                },
                hasSeenOnboarding: true,
                screen: 'home',
              }));
              showToast('Signed in to QuickPlate');
            }}
            onSkip={() => {
              setState((prev) => ({ ...prev, hasSeenOnboarding: true, screen: 'home' }));
            }}
          />
        );
      case 'home':
        return (
          <HomeScreen
            address={selectedAddress}
            restaurants={RESTAURANTS}
            selectedCategory={state.filters.category}
            activeOrder={activeOrder}
            onSelectCategory={(cuisineMatch) =>
              setState((prev) => ({
                ...prev,
                filters: { ...prev.filters, category: cuisineMatch },
              }))
            }
            onOpenSearch={() => navigate('search')}
            onSelectRestaurant={(id) => {
              setState((prev) => ({ ...prev, selectedRestaurantId: id }));
              navigate('restaurant');
            }}
            onOpenProfile={() => navigate('profile')}
            onOpenTracking={() => {
              if (activeOrder) {
                setState((prev) => ({ ...prev, activeOrderId: activeOrder.id }));
                navigate('tracking');
              }
            }}
            onApplyCouponBanner={(code) => {
              setState((prev) => ({ ...prev, appliedCouponCode: code }));
              showToast(`${code} saved — it will apply in your cart`);
            }}
          />
        );
      case 'search':
        return (
          <SearchScreen
            restaurants={RESTAURANTS}
            filters={state.filters}
            onUpdateFilters={(partial) =>
              setState((prev) => ({
                ...prev,
                filters: { ...prev.filters, ...partial },
              }))
            }
            onResetFilters={() =>
              setState((prev) => ({ ...prev, filters: DEFAULT_FILTERS }))
            }
            onSelectRestaurant={(id) => {
              setState((prev) => ({ ...prev, selectedRestaurantId: id }));
              navigate('restaurant');
            }}
          />
        );
      case 'restaurant':
        return (
          <RestaurantScreen
            restaurant={selectedRestaurant}
            cart={state.cart}
            onBack={() => navigate('home')}
            onUpdateQty={handleUpdateQty}
            onOpenCart={() => navigate('cart')}
          />
        );
      case 'cart':
        return (
          <CartScreen
            cart={state.cart}
            coupons={COUPONS}
            appliedCouponCode={state.appliedCouponCode}
            bill={bill}
            onBack={() =>
              navigate(previousScreen === 'restaurant' ? 'restaurant' : 'home')
            }
            onUpdateQty={handleUpdateQty}
            onApplyCoupon={handleApplyCoupon}
            onClearCart={() =>
              setState((prev) => ({ ...prev, cart: [], appliedCouponCode: null }))
            }
            onProceedToCheckout={() => navigate('checkout')}
            onBrowseHome={() => navigate('home')}
          />
        );
      case 'checkout':
        return (
          <CheckoutScreen
            restaurantName={state.cart[0]?.restaurantName ?? selectedRestaurant.name}
            addresses={state.addresses}
            selectedAddressId={state.selectedAddressId}
            paymentMethod={state.selectedPayment}
            bill={bill}
            onBack={() => navigate('cart')}
            onSelectAddress={(id) =>
              setState((prev) => ({ ...prev, selectedAddressId: id }))
            }
            onSelectPayment={(method: PaymentMethod) =>
              setState((prev) => ({ ...prev, selectedPayment: method }))
            }
            onPlaceOrder={handlePlaceOrder}
            onManageAddresses={() => navigate('profile')}
          />
        );
      case 'tracking':
        return (
          <TrackingScreen
            order={trackedOrder}
            onBack={() => navigate('orders')}
            onAdvanceStep={handleAdvanceOrderStep}
            onOpenOrders={() => navigate('orders')}
          />
        );
      case 'orders':
        return (
          <OrderHistoryScreen
            orders={state.orders}
            onTrackOrder={(orderId) => {
              setState((prev) => ({ ...prev, activeOrderId: orderId }));
              navigate('tracking');
            }}
            onReorder={handleReorder}
            onBrowseHome={() => navigate('home')}
          />
        );
      case 'profile':
        return (
          <ProfileScreen
            user={state.user}
            addresses={state.addresses}
            selectedAddressId={state.selectedAddressId}
            onSelectDefaultAddress={(id) => {
              setState((prev) => ({ ...prev, selectedAddressId: id }));
              showToast('Default delivery address updated');
            }}
            onAddAddress={handleAddAddress}
            onDeleteAddress={handleDeleteAddress}
            onSignOut={() => {
              setState((prev) => ({
                ...prev,
                user: { ...prev.user, isLoggedIn: false },
                screen: 'splash',
              }));
            }}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-[100dvh] w-full bg-[#EDF2F1] lg:py-8 lg:px-10 flex items-stretch lg:items-center justify-center">
      <div className="w-full max-w-[1140px] flex flex-col lg:flex-row lg:items-center lg:justify-between lg:gap-12">
        {/* Desktop brand companion & screen switcher (hidden on mobile phone viewports) */}
        <aside className="hidden lg:flex flex-col flex-1 max-w-[540px] pr-2">
          <QuickPlateLogo />
          <h1 className="mt-6 font-display font-extrabold text-[40px] leading-[1.12] text-[#13262A] tracking-tight [text-wrap:balance]">
            Fresh local food delivery, designed for a phone screen.
          </h1>
          <p className="mt-4 text-[15.5px] leading-relaxed text-[#526A6F]">
            Explore all 11 interactive QuickPlate screens inside the live mobile frame—complete
            with original iconography, deep teal & soft yellow styling, working cart math, coupon
            checks, and live step tracking.
          </p>

          {/* Brand color swatches */}
          <div className="mt-7 grid grid-cols-3 gap-3">
            {SWATCHES.map((swatch) => (
              <div
                key={swatch.name}
                style={{ backgroundColor: swatch.hex }}
                className={`rounded-2xl p-3.5 ${swatch.text}`}
              >
                <p className="text-[12.5px] font-bold leading-tight">{swatch.name}</p>
                <p className="text-[11.5px] opacity-80 mt-0.5 tabular-nums">{swatch.hex}</p>
              </div>
            ))}
          </div>

          {/* Interactive 11-screen directory */}
          <div className="mt-8">
            <p className="text-[12px] font-bold text-[#526A6F] uppercase tracking-wider mb-3">
              Jump to screen
            </p>
            <div className="grid grid-cols-2 gap-2">
              {SCREEN_DIRECTORY.map((item) => {
                const active = state.screen === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.id)}
                    className={`min-h-[42px] px-3.5 rounded-xl text-left text-[13px] font-semibold transition-all cursor-pointer flex items-center justify-between ${
                      active
                        ? 'bg-[#0F4C5C] text-white shadow-sm'
                        : 'bg-white text-[#13262A] border border-[#DCE6E4] hover:border-[#0F4C5C]/50'
                    }`}
                  >
                    <span className="truncate">{item.label}</span>
                    {active && <span className="w-2 h-2 rounded-full bg-[#F4D35E] shrink-0" />}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  try {
                    window.localStorage.removeItem(STORAGE_KEY);
                  } catch {
                    // ignore
                  }
                  setState(createDefaultState());
                  showToast('Demo state reset');
                }}
                className="min-h-[42px] px-3.5 rounded-xl text-left text-[13px] font-semibold transition-all cursor-pointer flex items-center justify-between bg-[#E5F0F2] text-[#0F4C5C] hover:bg-[#D5E6E9]"
              >
                <span className="truncate">Reset demo state</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Interactive Phone Viewport */}
        <main className="w-full lg:w-[406px] lg:shrink-0 flex justify-center">
          <div className="relative w-full min-h-[100dvh] lg:min-h-0 lg:w-[406px] lg:h-[812px] bg-[#F7F9F8] lg:rounded-[48px] lg:p-[8px] lg:bg-[#13262A] lg:shadow-[0_28px_70px_rgba(15,76,92,0.22)] flex flex-col">
            <div className="relative flex-1 flex flex-col bg-[#F7F9F8] lg:rounded-[40px] overflow-hidden">
              {/* Scrollable mobile viewport content */}
              <div
                ref={scrollContainerRef}
                className="flex-1 overflow-y-auto overflow-x-hidden flex flex-col no-scrollbar"
                data-screen={state.screen}
              >
                {renderActiveScreen()}
              </div>

              {/* Sticky bottom tab navigation */}
              {showBottomNav && (
                <BottomNav
                  current={state.screen}
                  cartCount={cartCount}
                  hasActiveOrder={Boolean(activeOrder)}
                  onNavigate={navigate}
                />
              )}

              {/* Subtle toast feedback */}
              {toast && (
                <div
                  role="status"
                  aria-live="polite"
                  className={`pointer-events-none absolute left-4 right-4 z-40 flex justify-center animate-qp-fade-up ${
                    showBottomNav ? 'bottom-20' : 'bottom-5'
                  }`}
                >
                  <span className="rounded-2xl bg-[#13262A] text-white text-[12.5px] font-semibold px-4 py-2.5 shadow-lg text-center">
                    {toast}
                  </span>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
