import React, { useState } from 'react';
import {
  ChevronLeft,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  ArrowRight,
  CheckCircle2,
  X,
} from 'lucide-react';
import type { BillSummary, CartItem, Coupon, MenuItem } from '../types/app';
import { VegMarker } from '../components/VegMarker';
import { formatINR } from '../utils/commerce';

interface CartScreenProps {
  cart: CartItem[];
  coupons: Coupon[];
  appliedCouponCode: string | null;
  bill: BillSummary;
  onBack: () => void;
  onUpdateQty: (item: MenuItem, restaurantName: string, delta: number) => void;
  onApplyCoupon: (code: string | null) => void;
  onClearCart: () => void;
  onProceedToCheckout: () => void;
  onBrowseHome: () => void;
}

export function CartScreen({
  cart,
  coupons,
  appliedCouponCode,
  bill,
  onBack,
  onUpdateQty,
  onApplyCoupon,
  onClearCart,
  onProceedToCheckout,
  onBrowseHome,
}: CartScreenProps) {
  const [couponInput, setCouponInput] = useState(appliedCouponCode ?? '');

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = couponInput.trim().toUpperCase();
    onApplyCoupon(cleaned || null);
  };

  if (cart.length === 0) {
    return (
      <div className="bg-[#F7F9F8] min-h-full flex flex-col">
        <header className="sticky top-0 z-20 bg-[#F7F9F8]/95 backdrop-blur-md px-4 py-3.5 border-b border-[#E7EEEC] flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back"
            className="min-w-[40px] min-h-[40px] rounded-xl bg-white border border-[#DCE6E4] text-[#0F4C5C] flex items-center justify-center cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h1 className="font-display font-extrabold text-[19px] text-[#13262A]">Your cart</h1>
        </header>

        <div className="flex-1 flex flex-col items-center justify-center px-6 text-center py-12">
          <span className="w-16 h-16 rounded-3xl bg-[#E5F0F2] text-[#0F4C5C] flex items-center justify-center mb-4">
            <ShoppingBag className="w-8 h-8" />
          </span>
          <h2 className="font-display font-extrabold text-[21px] text-[#13262A]">
            Your plate is empty
          </h2>
          <p className="mt-2 text-[14px] text-[#526A6F] max-w-[260px] leading-relaxed">
            Explore nearby kitchens and add fresh bowls, flatbreads, or curries to begin your order.
          </p>
          <button
            type="button"
            onClick={onBrowseHome}
            className="mt-6 min-h-[48px] px-6 rounded-2xl bg-[#0F4C5C] hover:bg-[#0A3844] text-white font-display font-bold text-[14.5px] cursor-pointer transition-colors"
          >
            Browse restaurants
          </button>
        </div>
      </div>
    );
  }

  const restaurantName = cart[0].restaurantName;

  return (
    <div className="bg-[#F7F9F8] min-h-full pb-6">
      <header className="sticky top-0 z-20 bg-[#F7F9F8]/95 backdrop-blur-md px-4 py-3.5 border-b border-[#E7EEEC] flex items-center justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back"
            className="min-w-[40px] min-h-[40px] rounded-xl bg-white border border-[#DCE6E4] text-[#0F4C5C] flex items-center justify-center cursor-pointer shrink-0"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h1 className="font-display font-extrabold text-[18px] text-[#13262A] leading-tight">
              Your cart
            </h1>
            <p className="text-[12px] text-[#526A6F] truncate">{restaurantName}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClearCart}
          aria-label="Clear cart"
          className="min-w-[40px] min-h-[40px] rounded-xl text-[#526A6F] hover:text-[#7C2D53] hover:bg-[#FBF0F4] flex items-center justify-center transition-colors cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </header>

      <div className="px-4 mt-4 space-y-4">
        {/* Cart items */}
        <section aria-label="Cart items" className="bg-white rounded-3xl p-4 shadow-[0_2px_12px_rgba(15,76,92,0.05)] divide-y divide-[#EDF2F1]">
          {cart.map((entry) => (
            <div key={entry.item.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <VegMarker isVeg={entry.item.isVeg} />
                  <h2 className="font-display font-bold text-[14.5px] text-[#13262A] truncate">
                    {entry.item.name}
                  </h2>
                </div>
                <p className="mt-1 text-[13px] font-semibold text-[#526A6F] tabular-nums">
                  {formatINR(entry.item.price)} each
                </p>
              </div>

              <div className="flex flex-col items-end gap-1.5 shrink-0">
                <div className="min-h-[36px] rounded-xl bg-[#E5F0F2] text-[#0F4C5C] flex items-center gap-1 px-1">
                  <button
                    type="button"
                    aria-label={`Remove one ${entry.item.name}`}
                    onClick={() => onUpdateQty(entry.item, entry.restaurantName, -1)}
                    className="w-7 h-7 rounded-lg hover:bg-white flex items-center justify-center cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-5 text-center text-[13px] font-bold tabular-nums">
                    {entry.quantity}
                  </span>
                  <button
                    type="button"
                    aria-label={`Add one ${entry.item.name}`}
                    onClick={() => onUpdateQty(entry.item, entry.restaurantName, 1)}
                    className="w-7 h-7 rounded-lg hover:bg-white flex items-center justify-center cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
                <span className="text-[13.5px] font-bold text-[#13262A] tabular-nums">
                  {formatINR(entry.item.price * entry.quantity)}
                </span>
              </div>
            </div>
          ))}
        </section>

        {/* Coupon field */}
        <section aria-label="Apply coupon" className="bg-white rounded-3xl p-4 shadow-[0_2px_12px_rgba(15,76,92,0.05)]">
          <div className="flex items-center gap-2 mb-3">
            <Tag className="w-4 h-4 text-[#0F4C5C]" />
            <h2 className="font-display font-bold text-[15px] text-[#13262A]">
              Savings & coupons
            </h2>
          </div>

          <form onSubmit={handleApply} className="flex items-center gap-2">
            <input
              type="text"
              aria-label="Coupon code"
              placeholder="Enter code (e.g. FRESH100)"
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
              className="flex-1 min-h-[44px] rounded-xl bg-[#F7F9F8] border border-[#D4E0DE] focus:border-[#0F4C5C] px-3.5 text-[13.5px] font-semibold text-[#13262A] placeholder:font-normal placeholder:text-[#8CA0A4] focus:outline-none uppercase tracking-wide"
            />
            <button
              type="submit"
              className="min-h-[44px] px-4 rounded-xl bg-[#0F4C5C] hover:bg-[#0A3844] text-white text-[13px] font-bold cursor-pointer transition-colors shrink-0"
            >
              Apply
            </button>
          </form>

          {bill.appliedCoupon && (
            <div className="mt-3 flex items-center justify-between bg-[#FDF6D8] rounded-xl px-3.5 py-2.5 text-[13px]">
              <span className="flex items-center gap-2 font-semibold text-[#13262A]">
                <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0" />
                {bill.appliedCoupon.code} applied · You save {formatINR(bill.savingsTotal)}
              </span>
              <button
                type="button"
                aria-label="Remove coupon"
                onClick={() => {
                  onApplyCoupon(null);
                  setCouponInput('');
                }}
                className="text-[#526A6F] hover:text-[#13262A] p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {bill.couponError && (
            <p role="alert" className="mt-2.5 text-[12.5px] font-medium text-[#7C2D53]">
              {bill.couponError}
            </p>
          )}

          {/* Available coupons */}
          <div className="mt-3.5 space-y-2">
            {coupons.map((c) => {
              const isApplied = bill.appliedCoupon?.code === c.code;
              return (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => {
                    setCouponInput(c.code);
                    onApplyCoupon(c.code);
                  }}
                  className={`w-full text-left rounded-xl p-3 border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                    isApplied
                      ? 'border-[#0F4C5C] bg-[#E5F0F2]/50'
                      : 'border-[#E7EEEC] hover:border-[#0F4C5C]/40 bg-[#FAFBFB]'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-[13px] font-bold text-[#0F4C5C]">
                      {c.code} · {c.title}
                    </p>
                    <p className="text-[12px] text-[#526A6F] truncate">{c.description}</p>
                  </div>
                  <span className="text-[12px] font-bold text-[#0F4C5C] shrink-0">
                    {isApplied ? 'Applied' : 'Use'}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Bill Summary */}
        <section aria-label="Bill summary" className="bg-white rounded-3xl p-4 shadow-[0_2px_12px_rgba(15,76,92,0.05)]">
          <h2 className="font-display font-bold text-[15px] text-[#13262A] mb-3">
            Bill summary
          </h2>
          <dl className="space-y-2.5 text-[13.5px] tabular-nums">
            <div className="flex justify-between text-[#526A6F]">
              <dt>Item total</dt>
              <dd className="font-medium text-[#13262A]">{formatINR(bill.itemTotal)}</dd>
            </div>
            {bill.discount > 0 && (
              <div className="flex justify-between text-[#15803D]">
                <dt>Coupon discount ({bill.appliedCoupon?.code})</dt>
                <dd className="font-semibold">−{formatINR(bill.discount)}</dd>
              </div>
            )}
            <div className="flex justify-between text-[#526A6F]">
              <dt>Delivery fee</dt>
              <dd className="font-medium text-[#13262A]">
                {bill.deliveryFee === 0 ? (
                  <span className="text-[#15803D] font-semibold">Free</span>
                ) : (
                  formatINR(bill.deliveryFee)
                )}
              </dd>
            </div>
            <div className="flex justify-between text-[#526A6F]">
              <dt>Platform fee</dt>
              <dd className="font-medium text-[#13262A]">{formatINR(bill.platformFee)}</dd>
            </div>
            <div className="flex justify-between text-[#526A6F]">
              <dt>Taxes & restaurant charges</dt>
              <dd className="font-medium text-[#13262A]">{formatINR(bill.taxes)}</dd>
            </div>
            <div className="pt-3 mt-1 border-t border-[#EDF2F1] flex justify-between text-[16px] font-display font-extrabold text-[#13262A]">
              <dt>To pay</dt>
              <dd>{formatINR(bill.grandTotal)}</dd>
            </div>
          </dl>
        </section>

        <button
          type="button"
          onClick={onProceedToCheckout}
          className="w-full min-h-[54px] rounded-2xl bg-[#0F4C5C] hover:bg-[#0A3844] text-white font-display font-bold text-[15px] px-5 flex items-center justify-between transition-all active:scale-[0.99] cursor-pointer shadow-md shadow-[#0F4C5C]/20"
        >
          <span className="tabular-nums">{formatINR(bill.grandTotal)} total</span>
          <span className="inline-flex items-center gap-1.5 text-[#F4D35E]">
            Proceed to checkout
            <ArrowRight className="w-4 h-4" />
          </span>
        </button>
      </div>
    </div>
  );
}
