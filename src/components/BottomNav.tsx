import React from 'react';
import { Home, Search, ShoppingBag, ReceiptText, User } from 'lucide-react';
import type { ScreenId } from '../types/app';

interface BottomNavProps {
  current: ScreenId;
  cartCount: number;
  hasActiveOrder: boolean;
  onNavigate: (screen: ScreenId) => void;
}

const ITEMS: { id: ScreenId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'search', label: 'Search', icon: Search },
  { id: 'cart', label: 'Cart', icon: ShoppingBag },
  { id: 'orders', label: 'Orders', icon: ReceiptText },
  { id: 'profile', label: 'Profile', icon: User },
];

export function BottomNav({ current, cartCount, hasActiveOrder, onNavigate }: BottomNavProps) {
  return (
    <nav
      aria-label="Primary"
      className="sticky bottom-0 z-30 w-full bg-white/95 backdrop-blur-md border-t border-[#E2EAE8] px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
    >
      <div className="grid grid-cols-5 items-center">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            current === item.id ||
            (item.id === 'home' && current === 'restaurant') ||
            (item.id === 'orders' && current === 'tracking') ||
            (item.id === 'cart' && current === 'checkout');

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center min-h-[48px] rounded-xl transition-colors cursor-pointer ${
                isActive ? 'text-[#0F4C5C]' : 'text-[#526A6F] hover:text-[#0F4C5C]'
              }`}
            >
              <span
                className={`relative flex items-center justify-center w-10 h-7 rounded-full transition-colors ${
                  isActive ? 'bg-[#E5F0F2]' : 'bg-transparent'
                }`}
              >
                <Icon className="w-[19px] h-[19px]" />
                {item.id === 'cart' && cartCount > 0 && (
                  <span
                    className="absolute -top-1 -right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#F4D35E] text-[#13262A] text-[10px] font-bold flex items-center justify-center tabular-nums"
                    aria-label={`${cartCount} items in cart`}
                  >
                    {cartCount}
                  </span>
                )}
                {item.id === 'orders' && hasActiveOrder && (
                  <span
                    className="absolute top-0.5 right-1 w-2 h-2 rounded-full bg-[#F4D35E] ring-2 ring-white"
                    aria-label="Active order in progress"
                  />
                )}
              </span>
              <span className={`text-[11px] leading-tight mt-0.5 ${isActive ? 'font-bold' : 'font-medium'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
