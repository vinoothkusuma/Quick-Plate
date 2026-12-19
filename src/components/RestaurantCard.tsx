import React from 'react';
import { Star, Clock } from 'lucide-react';
import type { Restaurant } from '../types/app';
import { FoodImage } from './FoodImage';
import { formatINR } from '../utils/commerce';

interface RestaurantCardProps {
  restaurant: Restaurant;
  onSelect: (id: string) => void;
  compact?: boolean;
}

export function RestaurantCard({ restaurant, onSelect, compact = false }: RestaurantCardProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(restaurant.id)}
      className="group w-full text-left bg-white rounded-3xl overflow-hidden shadow-[0_2px_12px_rgba(15,76,92,0.06)] hover:shadow-[0_6px_22px_rgba(15,76,92,0.11)] transition-all duration-200 cursor-pointer active:scale-[0.99]"
    >
      <div className={`relative w-full overflow-hidden ${compact ? 'h-32' : 'h-44'}`}>
        <FoodImage
          src={restaurant.image}
          alt={restaurant.name}
          fallbackLabel={restaurant.name}
          className="w-full h-full transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A3844]/75 via-[#0A3844]/15 to-transparent" />
        <div className="absolute bottom-3 left-3.5 right-3.5 flex items-end justify-between gap-2 text-white">
          <div className="min-w-0">
            {restaurant.offerLabel && (
              <p className="text-[12px] font-bold tracking-tight text-[#F4D35E] leading-tight">
                {restaurant.offerLabel}
              </p>
            )}
            <p className="text-[12px] text-white/90 truncate">{restaurant.area}</p>
          </div>
          <span className="inline-flex items-center gap-1 bg-white/95 text-[#0F4C5C] rounded-full px-2.5 py-1 text-[12px] font-bold tabular-nums shrink-0">
            <Star className="w-3.5 h-3.5 fill-[#F4D35E] text-[#D4A919]" />
            {restaurant.rating.toFixed(1)}
          </span>
        </div>
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display font-bold text-[17px] text-[#13262A] leading-snug truncate">
            {restaurant.name}
          </h3>
          {restaurant.isVegOnly && (
            <span className="text-[11px] font-semibold text-[#15803D] shrink-0 pt-0.5">
              Pure Veg
            </span>
          )}
        </div>
        <p className="text-[13px] text-[#526A6F] mt-0.5 truncate">
          {restaurant.cuisines.join(' · ')}
        </p>
        <div className="mt-3 pt-3 border-t border-[#EDF2F1] flex items-center justify-between text-[13px] text-[#13262A] tabular-nums">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#0F4C5C]">
            <Clock className="w-3.5 h-3.5" />
            {restaurant.deliveryRange}
          </span>
          <span className="text-[#526A6F]">
            <strong className="font-semibold text-[#13262A]">{formatINR(restaurant.priceForTwo)}</strong> for two
          </span>
        </div>
      </div>
    </button>
  );
}
