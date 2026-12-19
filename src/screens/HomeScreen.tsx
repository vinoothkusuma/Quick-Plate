import React from 'react';
import {
  MapPin,
  ChevronDown,
  Search,
  Salad,
  Pizza,
  UtensilsCrossed,
  Fish,
  Soup,
  Coffee,
  Tag,
  ChevronRight,
  Clock,
} from 'lucide-react';
import type { OrderRecord, Restaurant, SavedAddress } from '../types/app';
import { FOOD_CATEGORIES } from '../data/seed';
import { RestaurantCard } from '../components/RestaurantCard';
import { QuickPlateLogo } from '../components/QuickPlateLogo';

interface HomeScreenProps {
  address: SavedAddress;
  restaurants: Restaurant[];
  selectedCategory: string;
  activeOrder?: OrderRecord;
  onSelectCategory: (cuisineMatch: string) => void;
  onOpenSearch: () => void;
  onSelectRestaurant: (id: string) => void;
  onOpenProfile: () => void;
  onOpenTracking: () => void;
  onApplyCouponBanner: (code: string) => void;
}

const CATEGORY_ICONS = {
  salad: Salad,
  pizza: Pizza,
  pasta: UtensilsCrossed,
  fish: Fish,
  soup: Soup,
  coffee: Coffee,
} as const;

export function HomeScreen({
  address,
  restaurants,
  selectedCategory,
  activeOrder,
  onSelectCategory,
  onOpenSearch,
  onSelectRestaurant,
  onOpenProfile,
  onOpenTracking,
  onApplyCouponBanner,
}: HomeScreenProps) {
  const visibleRestaurants = selectedCategory
    ? restaurants.filter((r) =>
        r.cuisines.some((c) => c.toLowerCase().includes(selectedCategory.toLowerCase()))
      )
    : restaurants;

  return (
    <div className="bg-[#F7F9F8] pb-6">
      {/* Location & Brand Header */}
      <header className="sticky top-0 z-20 bg-[#F7F9F8]/95 backdrop-blur-md px-4 pt-3.5 pb-3 border-b border-[#E7EEEC]">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onOpenProfile}
            className="flex items-center gap-2 min-w-0 text-left min-h-[44px] pr-2 rounded-xl hover:bg-[#E5F0F2]/60 transition-colors cursor-pointer"
          >
            <span className="w-9 h-9 rounded-xl bg-[#0F4C5C] text-[#F4D35E] flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4" />
            </span>
            <span className="min-w-0">
              <span className="flex items-center gap-1 font-display font-extrabold text-[15px] text-[#13262A] leading-tight">
                {address.label}
                <ChevronDown className="w-4 h-4 text-[#0F4C5C] shrink-0" />
              </span>
              <span className="block text-[12px] text-[#526A6F] truncate max-w-[205px]">
                {address.line1}, {address.area}
              </span>
            </span>
          </button>

          <QuickPlateLogo variant="compact" showWordmark={false} />
        </div>

        {/* Search Trigger */}
        <button
          type="button"
          onClick={onOpenSearch}
          className="mt-3 w-full min-h-[46px] rounded-2xl bg-white border border-[#DCE6E4] px-4 flex items-center gap-2.5 text-left text-[14px] text-[#526A6F] hover:border-[#0F4C5C]/40 transition-colors cursor-pointer shadow-[0_1px_4px_rgba(15,76,92,0.04)]"
        >
          <Search className="w-4 h-4 text-[#0F4C5C] shrink-0" />
          <span className="truncate">Search dishes, bowls, or restaurants…</span>
        </button>
      </header>

      <div className="px-4 space-y-4 mt-4">
        {/* Active Order Banner */}
        {activeOrder && activeOrder.step !== 'delivered' && (
          <button
            type="button"
            onClick={onOpenTracking}
            className="w-full bg-[#0F4C5C] text-white rounded-2xl p-3 flex items-center justify-between gap-3 shadow-sm hover:bg-[#0A3844] transition-colors cursor-pointer text-left"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-9 h-9 rounded-xl bg-[#F4D35E] text-[#13262A] flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <p className="font-display font-bold text-[14px] truncate">
                  {activeOrder.restaurantName} · {activeOrder.etaMinutes} min away
                </p>
                <p className="text-[12px] text-white/80 truncate">
                  Order {activeOrder.id} · Tap to track live
                </p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-[#F4D35E] shrink-0" />
          </button>
        )}

        {/* Food Categories */}
        <section aria-label="Food categories">
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="font-display font-extrabold text-[16.5px] text-[#13262A]">
              What are you craving?
            </h2>
            {selectedCategory && (
              <button
                type="button"
                onClick={() => onSelectCategory('')}
                className="text-[12px] font-semibold text-[#0F4C5C] cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
          <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4">
            {FOOD_CATEGORIES.map((cat) => {
              const Icon = CATEGORY_ICONS[cat.icon];
              const isSelected = selectedCategory === cat.cuisineMatch;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelectCategory(cat.cuisineMatch)}
                  className="flex flex-col items-center gap-1 shrink-0 cursor-pointer group"
                >
                  <span
                    className={`w-[52px] h-[52px] rounded-2xl flex items-center justify-center transition-all ${
                      isSelected
                        ? 'bg-[#0F4C5C] text-[#F4D35E] shadow-sm'
                        : 'bg-white text-[#0F4C5C] border border-[#E2EAE8] group-hover:border-[#0F4C5C]/40'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </span>
                  <span
                    className={`text-[11.5px] whitespace-nowrap ${
                      isSelected ? 'font-bold text-[#0F4C5C]' : 'font-medium text-[#526A6F]'
                    }`}
                  >
                    {cat.name}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Promotional Offers Banner */}
        <section aria-label="Current offers">
          <div className="relative overflow-hidden rounded-[24px] bg-[#0F4C5C] text-white p-4">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-10 -top-10 w-32 h-32 rounded-full bg-[#F4D35E]/20"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-6 -bottom-12 w-24 h-24 rounded-full border-[10px] border-white/10"
            />
            <div className="relative max-w-[270px]">
              <p className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-[#F4D35E]">
                <Tag className="w-3.5 h-3.5" />
                Midweek kitchen offer
              </p>
              <h2 className="mt-1 font-display font-extrabold text-[20px] leading-tight">
                Save ₹100 on your next fresh plate
              </h2>
              <p className="mt-1 text-[12.5px] text-white/80">
                Code <strong className="text-white tracking-wide">FRESH100</strong> on orders above ₹399.
              </p>
              <button
                type="button"
                onClick={() => onApplyCouponBanner('FRESH100')}
                className="mt-3 min-h-[38px] px-3.5 rounded-xl bg-[#F4D35E] hover:bg-[#F7DC79] text-[#13262A] font-display font-extrabold text-[12.5px] inline-flex items-center gap-1 transition-colors cursor-pointer"
              >
                Save code to cart
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>

        {/* Nearby Restaurants List */}
        <section aria-label="Nearby restaurants">
          <div className="flex items-baseline justify-between mb-3.5">
            <h2 className="font-display font-extrabold text-[18px] text-[#13262A]">
              {selectedCategory ? `${selectedCategory} nearby` : 'Nearby kitchens'}
            </h2>
            <span className="text-[12px] text-[#526A6F] tabular-nums">
              {visibleRestaurants.length} open now
            </span>
          </div>

          <div className="space-y-4">
            {visibleRestaurants.map((restaurant) => (
              <RestaurantCard
                key={restaurant.id}
                restaurant={restaurant}
                onSelect={onSelectRestaurant}
              />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
