import React from 'react';
import { Search, X, SlidersHorizontal, Star, Clock, Leaf } from 'lucide-react';
import type { FilterState, Restaurant } from '../types/app';
import { filterRestaurants } from '../utils/commerce';
import { RestaurantCard } from '../components/RestaurantCard';

interface SearchScreenProps {
  restaurants: Restaurant[];
  filters: FilterState;
  onUpdateFilters: (next: Partial<FilterState>) => void;
  onResetFilters: () => void;
  onSelectRestaurant: (id: string) => void;
}

const QUICK_TAGS = ['Bowls', 'Pesto', 'Flatbread', 'Sushi', 'Thai', 'Matcha'];

export function SearchScreen({
  restaurants,
  filters,
  onUpdateFilters,
  onResetFilters,
  onSelectRestaurant,
}: SearchScreenProps) {
  const results = filterRestaurants(restaurants, filters);
  const hasActiveFilters =
    Boolean(filters.query) ||
    Boolean(filters.category) ||
    filters.vegOnly ||
    filters.minRating > 0 ||
    filters.maxDeliveryMins !== null ||
    filters.sortBy !== 'recommended';

  return (
    <div className="bg-[#F7F9F8] min-h-full pb-6">
      <header className="sticky top-0 z-20 bg-[#F7F9F8]/95 backdrop-blur-md px-4 pt-4 pb-3 border-b border-[#E7EEEC]">
        <h1 className="font-display font-extrabold text-[20px] text-[#13262A] mb-3">
          Search & filters
        </h1>
        <div className="flex items-center gap-2 bg-white border border-[#D4E0DE] focus-within:border-[#0F4C5C] focus-within:ring-2 focus-within:ring-[#0F4C5C]/15 rounded-2xl px-3.5 min-h-[48px]">
          <Search className="w-4 h-4 text-[#0F4C5C] shrink-0" />
          <input
            type="search"
            aria-label="Search restaurants or dishes"
            placeholder="Search sushi, pasta, Fern & Grain…"
            value={filters.query}
            onChange={(e) => onUpdateFilters({ query: e.target.value })}
            className="flex-1 bg-transparent text-[14.5px] text-[#13262A] placeholder:text-[#8CA0A4] focus:outline-none"
          />
          {filters.query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => onUpdateFilters({ query: '' })}
              className="min-w-[32px] min-h-[32px] flex items-center justify-center rounded-full text-[#526A6F] hover:bg-[#EDF2F1] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filter toggle buttons */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-3 -mx-4 px-4">
          <button
            type="button"
            onClick={() => onUpdateFilters({ vegOnly: !filters.vegOnly })}
            className={`min-h-[36px] px-3 rounded-xl text-[12.5px] font-semibold inline-flex items-center gap-1.5 shrink-0 border transition-colors cursor-pointer ${
              filters.vegOnly
                ? 'bg-[#0F4C5C] border-[#0F4C5C] text-white'
                : 'bg-white border-[#D4E0DE] text-[#13262A] hover:border-[#0F4C5C]'
            }`}
          >
            <Leaf className="w-3.5 h-3.5" />
            Pure Veg
          </button>

          <button
            type="button"
            onClick={() => onUpdateFilters({ minRating: filters.minRating === 4.7 ? 0 : 4.7 })}
            className={`min-h-[36px] px-3 rounded-xl text-[12.5px] font-semibold inline-flex items-center gap-1.5 shrink-0 border transition-colors cursor-pointer ${
              filters.minRating === 4.7
                ? 'bg-[#0F4C5C] border-[#0F4C5C] text-white'
                : 'bg-white border-[#D4E0DE] text-[#13262A] hover:border-[#0F4C5C]'
            }`}
          >
            <Star className="w-3.5 h-3.5" />
            Rated 4.7+
          </button>

          <button
            type="button"
            onClick={() =>
              onUpdateFilters({
                maxDeliveryMins: filters.maxDeliveryMins === 25 ? null : 25,
              })
            }
            className={`min-h-[36px] px-3 rounded-xl text-[12.5px] font-semibold inline-flex items-center gap-1.5 shrink-0 border transition-colors cursor-pointer ${
              filters.maxDeliveryMins === 25
                ? 'bg-[#0F4C5C] border-[#0F4C5C] text-white'
                : 'bg-white border-[#D4E0DE] text-[#13262A] hover:border-[#0F4C5C]'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            Under 25 min
          </button>

          <label className="min-h-[36px] px-3 rounded-xl bg-white border border-[#D4E0DE] text-[12.5px] font-semibold text-[#13262A] inline-flex items-center gap-1.5 shrink-0">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#0F4C5C]" />
            <select
              aria-label="Sort restaurants"
              value={filters.sortBy}
              onChange={(e) =>
                onUpdateFilters({ sortBy: e.target.value as FilterState['sortBy'] })
              }
              className="bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="recommended">Recommended</option>
              <option value="rating">Top rated</option>
              <option value="time">Fastest delivery</option>
              <option value="price_low">Price: low to high</option>
            </select>
          </label>
        </div>
      </header>

      <div className="px-4 mt-4 space-y-5">
        {/* Popular searches */}
        {!filters.query && (
          <div>
            <p className="text-[12px] font-semibold text-[#526A6F] mb-2">Popular right now</p>
            <div className="flex flex-wrap gap-2">
              {QUICK_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => onUpdateFilters({ query: tag })}
                  className="min-h-[36px] px-3.5 rounded-xl bg-[#E5F0F2] hover:bg-[#D5E6E9] text-[#0F4C5C] text-[13px] font-semibold transition-colors cursor-pointer"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Result header */}
        <div className="flex items-center justify-between">
          <p className="text-[13px] font-semibold text-[#13262A] tabular-nums">
            {results.length} {results.length === 1 ? 'kitchen' : 'kitchens'} found
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="text-[12.5px] font-semibold text-[#0F4C5C] underline underline-offset-2 cursor-pointer"
            >
              Clear all filters
            </button>
          )}
        </div>

        {/* Results or empty state */}
        {results.length > 0 ? (
          <div className="space-y-4">
            {results.map((r) => (
              <RestaurantCard key={r.id} restaurant={r} onSelect={onSelectRestaurant} compact />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-8 text-center shadow-[0_2px_12px_rgba(15,76,92,0.05)]">
            <Search className="w-8 h-8 text-[#0F4C5C]/40 mx-auto" />
            <h2 className="mt-3 font-display font-bold text-[17px] text-[#13262A]">
              No matching kitchens
            </h2>
            <p className="mt-1.5 text-[13px] text-[#526A6F]">
              Try a broader search term or remove one of your active filters.
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-4 min-h-[44px] px-5 rounded-xl bg-[#0F4C5C] text-white text-[13.5px] font-semibold cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
