import React, { useMemo, useState } from 'react';
import { ChevronLeft, Star, Clock, MapPin, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import type { CartItem, MenuItem, Restaurant } from '../types/app';
import { FoodImage } from '../components/FoodImage';
import { VegMarker } from '../components/VegMarker';
import { formatINR, getCartCount, getItemQuantity } from '../utils/commerce';

interface RestaurantScreenProps {
  restaurant: Restaurant;
  cart: CartItem[];
  onBack: () => void;
  onUpdateQty: (item: MenuItem, restaurantName: string, delta: number) => void;
  onOpenCart: () => void;
}

export function RestaurantScreen({
  restaurant,
  cart,
  onBack,
  onUpdateQty,
  onOpenCart,
}: RestaurantScreenProps) {
  const categories = useMemo(
    () => Array.from(new Set(restaurant.menu.map((item) => item.category))),
    [restaurant.menu]
  );
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [vegFilter, setVegFilter] = useState(false);

  const visibleItems = restaurant.menu.filter((item) => {
    if (vegFilter && !item.isVeg) return false;
    if (activeCategory !== 'All' && item.category !== activeCategory) return false;
    return true;
  });

  const cartCount = getCartCount(cart);
  const cartSubtotal = cart.reduce((sum, entry) => sum + entry.item.price * entry.quantity, 0);

  return (
    <div className={`bg-[#F7F9F8] min-h-full ${cartCount > 0 ? 'pb-4' : 'pb-6'}`}>
      {/* Header image */}
      <div className="relative h-56 w-full overflow-hidden">
        <FoodImage
          src={restaurant.image}
          alt={restaurant.name}
          fallbackLabel={restaurant.name}
          className="w-full h-full"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A3844]/85 via-[#0A3844]/25 to-[#0A3844]/35" />

        <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to restaurants"
            className="min-w-[44px] min-h-[44px] rounded-2xl bg-white/95 text-[#0F4C5C] flex items-center justify-center shadow-sm hover:bg-white transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          {restaurant.isVegOnly && (
            <span className="px-3 py-1.5 rounded-full bg-white/95 text-[#15803D] text-[12px] font-bold">
              100% Vegetarian
            </span>
          )}
        </div>

        <div className="absolute bottom-4 left-4 right-4 text-white">
          <h1 className="font-display font-extrabold text-[26px] leading-tight">
            {restaurant.name}
          </h1>
          <p className="text-[13px] text-white/85 mt-0.5">{restaurant.tagline}</p>
        </div>
      </div>

      {/* Key metadata strip */}
      <div className="mx-4 -mt-3 relative z-10 bg-white rounded-2xl p-3.5 shadow-[0_4px_16px_rgba(15,76,92,0.08)] flex items-center justify-between text-[13px] tabular-nums">
        <div className="flex items-center gap-1.5 font-bold text-[#0F4C5C]">
          <Star className="w-4 h-4 fill-[#F4D35E] text-[#D4A919]" />
          <span>{restaurant.rating.toFixed(1)}</span>
          <span className="font-normal text-[#526A6F]">({restaurant.ratingCount})</span>
        </div>
        <span className="text-[#DCE6E4]" aria-hidden="true">|</span>
        <div className="flex items-center gap-1 text-[#13262A] font-medium">
          <Clock className="w-4 h-4 text-[#0F4C5C]" />
          <span>{restaurant.deliveryRange}</span>
        </div>
        <span className="text-[#DCE6E4]" aria-hidden="true">|</span>
        <div className="flex items-center gap-1 text-[#526A6F]">
          <MapPin className="w-3.5 h-3.5 text-[#0F4C5C]" />
          <span>{restaurant.distanceKm} km</span>
        </div>
      </div>

      {/* Category tabs & veg filter */}
      <div className="px-4 mt-5">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h2 className="font-display font-extrabold text-[17px] text-[#13262A]">
            Menu · {formatINR(restaurant.priceForTwo)} for two
          </h2>
          <button
            type="button"
            onClick={() => setVegFilter((v) => !v)}
            className={`min-h-[34px] px-3 rounded-xl text-[12px] font-semibold border transition-colors cursor-pointer shrink-0 ${
              vegFilter
                ? 'bg-[#15803D] border-[#15803D] text-white'
                : 'bg-white border-[#D4E0DE] text-[#13262A]'
            }`}
          >
            Veg only
          </button>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 -mx-4 px-4">
          {['All', ...categories].map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setActiveCategory(category)}
              className={`min-h-[36px] px-3.5 rounded-xl text-[12.5px] font-semibold shrink-0 transition-colors cursor-pointer ${
                activeCategory === category
                  ? 'bg-[#0F4C5C] text-white'
                  : 'bg-[#E5F0F2] text-[#0F4C5C] hover:bg-[#D5E6E9]'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Dish rows */}
      <div className="px-4 mt-3 space-y-3">
        {visibleItems.map((item) => {
          const qty = getItemQuantity(cart, item.id);
          return (
            <article
              key={item.id}
              className="bg-white rounded-2xl p-4 shadow-[0_2px_10px_rgba(15,76,92,0.05)] flex gap-3.5 items-start"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <VegMarker isVeg={item.isVeg} showLabel />
                  {item.isBestseller && (
                    <span className="text-[11px] font-semibold text-[#0F4C5C]">
                      · Bestseller
                    </span>
                  )}
                </div>
                <h3 className="mt-1.5 font-display font-bold text-[15.5px] text-[#13262A] leading-snug">
                  {item.name}
                </h3>
                <p className="mt-1 text-[14px] font-bold text-[#0F4C5C] tabular-nums">
                  {formatINR(item.price)}
                </p>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#526A6F]">
                  {item.description}
                </p>
              </div>

              <div className="flex flex-col items-center shrink-0 w-[104px]">
                {item.image && (
                  <FoodImage
                    src={item.image}
                    alt={item.name}
                    fallbackLabel={item.name}
                    className="w-[104px] h-[82px] rounded-2xl mb-2"
                  />
                )}
                {qty === 0 ? (
                  <button
                    type="button"
                    aria-label={`Add ${item.name} to cart`}
                    onClick={() => onUpdateQty(item, restaurant.name, 1)}
                    className="w-full min-h-[38px] rounded-xl bg-[#FDF6D8] hover:bg-[#F4D35E] text-[#13262A] border border-[#EBD478] font-display font-extrabold text-[13px] flex items-center justify-center gap-1 transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Add
                  </button>
                ) : (
                  <div className="w-full min-h-[38px] rounded-xl bg-[#0F4C5C] text-white flex items-center justify-between px-1.5">
                    <button
                      type="button"
                      aria-label={`Decrease quantity of ${item.name}`}
                      onClick={() => onUpdateQty(item, restaurant.name, -1)}
                      className="w-7 h-7 rounded-lg hover:bg-white/15 flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-[13.5px] font-bold tabular-nums">{qty}</span>
                    <button
                      type="button"
                      aria-label={`Increase quantity of ${item.name}`}
                      onClick={() => onUpdateQty(item, restaurant.name, 1)}
                      className="w-7 h-7 rounded-lg hover:bg-white/15 flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Inline view cart bar with soft bottom fade */}
      {cartCount > 0 && (
        <div className="sticky bottom-0 z-20 px-4 pt-3 pb-3 bg-gradient-to-t from-[#F7F9F8] via-[#F7F9F8]/95 to-transparent">
          <button
            type="button"
            onClick={onOpenCart}
            className="w-full min-h-[52px] rounded-2xl bg-[#0F4C5C] hover:bg-[#0A3844] text-white px-4 flex items-center justify-between shadow-lg shadow-[#0F4C5C]/25 transition-all active:scale-[0.99] cursor-pointer"
          >
            <span className="flex items-center gap-2.5 text-[14px] font-bold tabular-nums">
              <span className="w-8 h-8 rounded-xl bg-[#F4D35E] text-[#13262A] flex items-center justify-center">
                <ShoppingBag className="w-4 h-4" />
              </span>
              {cartCount} {cartCount === 1 ? 'item' : 'items'} · {formatINR(cartSubtotal)}
            </span>
            <span className="inline-flex items-center gap-1 font-display font-extrabold text-[14px] text-[#F4D35E]">
              View cart
              <ArrowRight className="w-4 h-4" />
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
