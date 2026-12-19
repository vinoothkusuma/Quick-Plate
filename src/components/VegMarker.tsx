import React from 'react';

interface VegMarkerProps {
  isVeg: boolean;
  showLabel?: boolean;
  size?: 'sm' | 'md';
}

export function VegMarker({ isVeg, showLabel = false, size = 'sm' }: VegMarkerProps) {
  const box = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4';
  const dot = size === 'sm' ? 'w-1.5 h-1.5' : 'w-2 h-2';

  return (
    <span className="inline-flex items-center gap-1.5 shrink-0">
      <span
        className={`${box} rounded-[4px] border-[1.5px] flex items-center justify-center ${
          isVeg ? 'border-[#15803D]' : 'border-[#7C2D53]'
        }`}
        aria-label={isVeg ? 'Vegetarian' : 'Non-vegetarian'}
        title={isVeg ? 'Vegetarian' : 'Non-vegetarian'}
      >
        {isVeg ? (
          <span className={`${dot} rounded-full bg-[#15803D]`} />
        ) : (
          <span
            className="w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-b-[6px] border-b-[#7C2D53]"
          />
        )}
      </span>
      {showLabel && (
        <span
          className={`text-[11px] font-medium ${
            isVeg ? 'text-[#15803D]' : 'text-[#7C2D53]'
          }`}
        >
          {isVeg ? 'Veg' : 'Non-veg'}
        </span>
      )}
    </span>
  );
}
