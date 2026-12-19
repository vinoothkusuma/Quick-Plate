import React, { useState } from 'react';
import { Utensils } from 'lucide-react';

interface FoodImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function FoodImage({ src, alt, className = '', fallbackLabel }: FoodImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#E5F0F2] via-[#F2F6F5] to-[#FDF6D8] text-[#0F4C5C] ${className}`}
        role="img"
        aria-label={alt}
      >
        <Utensils className="w-6 h-6 opacity-70" />
        {fallbackLabel && (
          <span className="mt-1.5 text-[11px] font-semibold px-2 text-center truncate max-w-full">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
