import React, { useState } from 'react';
import {
  ChevronLeft,
  MapPin,
  Smartphone,
  CreditCard,
  Banknote,
  Check,
  ShieldCheck,
} from 'lucide-react';
import type { BillSummary, PaymentMethod, SavedAddress } from '../types/app';
import { formatINR } from '../utils/commerce';

interface CheckoutScreenProps {
  restaurantName: string;
  addresses: SavedAddress[];
  selectedAddressId: string;
  paymentMethod: PaymentMethod;
  bill: BillSummary;
  onBack: () => void;
  onSelectAddress: (id: string) => void;
  onSelectPayment: (method: PaymentMethod) => void;
  onPlaceOrder: (upiId?: string) => void;
  onManageAddresses: () => void;
}

const PAYMENT_OPTIONS: {
  id: PaymentMethod;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'upi',
    title: 'UPI',
    subtitle: 'Instant pay via any UPI ID or app',
    icon: Smartphone,
  },
  {
    id: 'card',
    title: 'Credit or Debit Card',
    subtitle: 'Visa, Mastercard, or RuPay saved securely',
    icon: CreditCard,
  },
  {
    id: 'cod',
    title: 'Cash on delivery',
    subtitle: 'Pay cleanly when your plate arrives',
    icon: Banknote,
  },
];

export function CheckoutScreen({
  restaurantName,
  addresses,
  selectedAddressId,
  paymentMethod,
  bill,
  onBack,
  onSelectAddress,
  onSelectPayment,
  onPlaceOrder,
  onManageAddresses,
}: CheckoutScreenProps) {
  const [upiId, setUpiId] = useState('ananya@upi');
  const [cardLast4, setCardLast4] = useState('4242');
  const [paymentError, setPaymentError] = useState<string | null>(null);

  const handleConfirm = () => {
    if (paymentMethod === 'upi' && (!upiId.includes('@') || upiId.trim().length < 5)) {
      setPaymentError('Please enter a valid UPI ID (for example, name@upi).');
      return;
    }
    setPaymentError(null);
    onPlaceOrder(upiId.trim());
  };

  return (
    <div className="bg-[#F7F9F8] min-h-full pb-6">
      <header className="sticky top-0 z-20 bg-[#F7F9F8]/95 backdrop-blur-md px-4 py-3.5 border-b border-[#E7EEEC] flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to cart"
          className="min-w-[40px] min-h-[40px] rounded-xl bg-white border border-[#DCE6E4] text-[#0F4C5C] flex items-center justify-center cursor-pointer shrink-0"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="min-w-0">
          <h1 className="font-display font-extrabold text-[18px] text-[#13262A] leading-tight">
            Checkout
          </h1>
          <p className="text-[12px] text-[#526A6F] truncate">{restaurantName}</p>
        </div>
      </header>

      <div className="px-4 mt-4 space-y-5">
        {/* Delivery address selector */}
        <section aria-label="Delivery address">
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="font-display font-bold text-[15.5px] text-[#13262A]">
              Delivery address
            </h2>
            <button
              type="button"
              onClick={onManageAddresses}
              className="text-[12.5px] font-semibold text-[#0F4C5C] cursor-pointer"
            >
              Add / Edit
            </button>
          </div>
          <div className="space-y-2.5">
            {addresses.map((addr) => {
              const selected = addr.id === selectedAddressId;
              return (
                <button
                  key={addr.id}
                  type="button"
                  onClick={() => onSelectAddress(addr.id)}
                  className={`w-full text-left rounded-2xl p-3.5 transition-all cursor-pointer flex items-start gap-3 border ${
                    selected
                      ? 'bg-[#E5F0F2]/60 border-[#0F4C5C]'
                      : 'bg-white border-[#E2EAE8] hover:border-[#0F4C5C]/40'
                  }`}
                >
                  <span
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                      selected ? 'bg-[#0F4C5C] text-[#F4D35E]' : 'bg-[#EDF2F1] text-[#0F4C5C]'
                    }`}
                  >
                    <MapPin className="w-4 h-4" />
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display font-bold text-[14.5px] text-[#13262A]">
                        {addr.label}
                      </span>
                      {selected && (
                        <span className="w-5 h-5 rounded-full bg-[#0F4C5C] text-white flex items-center justify-center">
                          <Check className="w-3 h-3" />
                        </span>
                      )}
                    </div>
                    <p className="text-[13px] text-[#526A6F] mt-0.5 leading-snug">
                      {addr.line1}, {addr.area}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Payment method options */}
        <section aria-label="Payment options">
          <h2 className="font-display font-bold text-[15.5px] text-[#13262A] mb-2.5">
            Payment method
          </h2>
          <div className="space-y-2.5">
            {PAYMENT_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const selected = paymentMethod === opt.id;
              return (
                <div
                  key={opt.id}
                  className={`rounded-2xl border transition-all overflow-hidden ${
                    selected
                      ? 'bg-white border-[#0F4C5C] shadow-[0_2px_10px_rgba(15,76,92,0.08)]'
                      : 'bg-white border-[#E2EAE8]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelectPayment(opt.id);
                      setPaymentError(null);
                    }}
                    className="w-full text-left p-3.5 flex items-center gap-3 cursor-pointer"
                  >
                    <span
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        selected ? 'bg-[#0F4C5C] text-[#F4D35E]' : 'bg-[#F0F5F4] text-[#0F4C5C]'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="font-display font-bold text-[14.5px] text-[#13262A]">
                        {opt.title}
                      </p>
                      <p className="text-[12.5px] text-[#526A6F]">{opt.subtitle}</p>
                    </div>
                    <span
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        selected ? 'border-[#0F4C5C] bg-[#0F4C5C]' : 'border-[#BFD0CD]'
                      }`}
                    >
                      {selected && <span className="w-2 h-2 rounded-full bg-[#F4D35E]" />}
                    </span>
                  </button>

                  {selected && opt.id === 'upi' && (
                    <div className="px-3.5 pb-3.5 pt-1 border-t border-[#EDF2F1]">
                      <label htmlFor="qp-upi" className="block text-[12px] font-semibold text-[#526A6F] mb-1.5">
                        UPI ID
                      </label>
                      <input
                        id="qp-upi"
                        type="text"
                        value={upiId}
                        onChange={(e) => {
                          setUpiId(e.target.value);
                          setPaymentError(null);
                        }}
                        placeholder="yourname@upi"
                        className="w-full min-h-[42px] rounded-xl bg-[#F7F9F8] border border-[#D4E0DE] focus:border-[#0F4C5C] px-3 text-[13.5px] text-[#13262A] focus:outline-none"
                      />
                    </div>
                  )}

                  {selected && opt.id === 'card' && (
                    <div className="px-3.5 pb-3.5 pt-1 border-t border-[#EDF2F1]">
                      <p className="text-[12px] font-semibold text-[#526A6F] mb-1.5">
                        Saved card
                      </p>
                      <div className="flex items-center justify-between bg-[#F7F9F8] rounded-xl px-3 py-2.5 text-[13px] tabular-nums">
                        <span className="font-semibold text-[#13262A]">
                          •••• •••• •••• {cardLast4}
                        </span>
                        <button
                          type="button"
                          onClick={() => setCardLast4(cardLast4 === '4242' ? '8819' : '4242')}
                          className="text-[12px] font-bold text-[#0F4C5C] cursor-pointer"
                        >
                          Switch
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          {paymentError && (
            <p role="alert" className="mt-2.5 text-[12.5px] font-medium text-[#7C2D53]">
              {paymentError}
            </p>
          )}
        </section>

        {/* Compact total */}
        <section className="bg-white rounded-2xl p-4 shadow-[0_2px_10px_rgba(15,76,92,0.05)] flex items-center justify-between">
          <div>
            <p className="text-[12.5px] text-[#526A6F]">Total payable</p>
            <p className="font-display font-extrabold text-[22px] text-[#0F4C5C] tabular-nums">
              {formatINR(bill.grandTotal)}
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-[12px] text-[#526A6F]">
            <ShieldCheck className="w-4 h-4 text-[#15803D]" />
            <span>Encrypted checkout</span>
          </div>
        </section>

        <button
          type="button"
          onClick={handleConfirm}
          className="w-full min-h-[54px] rounded-2xl bg-[#F4D35E] hover:bg-[#F7DC79] text-[#13262A] font-display font-extrabold text-[15.5px] flex items-center justify-center transition-all active:scale-[0.99] cursor-pointer shadow-sm"
        >
          {paymentMethod === 'cod'
            ? `Place order · Pay ${formatINR(bill.grandTotal)} on delivery`
            : `Pay ${formatINR(bill.grandTotal)} & place order`}
        </button>
      </div>
    </div>
  );
}
