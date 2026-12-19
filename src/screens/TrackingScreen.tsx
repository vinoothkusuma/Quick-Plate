import React, { useState } from 'react';
import {
  ChevronLeft,
  Check,
  Phone,
  MessageSquare,
  Bike,
  MapPin,
  Star,
  Clock,
  ReceiptText,
} from 'lucide-react';
import type { OrderRecord } from '../types/app';
import { formatINR, getStepIndex, ORDER_STEPS } from '../utils/commerce';

interface TrackingScreenProps {
  order?: OrderRecord;
  onBack: () => void;
  onAdvanceStep: (orderId: string) => void;
  onOpenOrders: () => void;
}

export function TrackingScreen({ order, onBack, onAdvanceStep, onOpenOrders }: TrackingScreenProps) {
  const [contactNotice, setContactNotice] = useState<string | null>(null);

  if (!order) {
    return (
      <div className="bg-[#F7F9F8] min-h-full flex flex-col items-center justify-center px-6 text-center">
        <ReceiptText className="w-10 h-10 text-[#0F4C5C]/40 mb-3" />
        <h1 className="font-display font-bold text-[19px] text-[#13262A]">No order selected</h1>
        <p className="text-[13.5px] text-[#526A6F] mt-1">Place an order or select one from your history.</p>
        <button
          type="button"
          onClick={onOpenOrders}
          className="mt-5 min-h-[46px] px-5 rounded-2xl bg-[#0F4C5C] text-white font-semibold text-[14px] cursor-pointer"
        >
          View order history
        </button>
      </div>
    );
  }

  const currentIdx = getStepIndex(order.step);
  const currentMeta = ORDER_STEPS[currentIdx];
  const isDelivered = order.step === 'delivered';

  // Rider dot position along stylized SVG route curve
  const riderCoords = [
    { x: 56, y: 120 },
    { x: 118, y: 92 },
    { x: 215, y: 66 },
    { x: 288, y: 48 },
  ][currentIdx];

  return (
    <div className="bg-[#F7F9F8] min-h-full pb-6">
      {/* Top bar */}
      <header className="sticky top-0 z-20 bg-[#F7F9F8]/95 backdrop-blur-md px-4 py-3.5 border-b border-[#E7EEEC] flex items-center justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back"
            className="min-w-[40px] min-h-[40px] rounded-xl bg-white border border-[#DCE6E4] text-[#0F4C5C] flex items-center justify-center cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="font-display font-extrabold text-[17px] text-[#13262A] leading-tight">
              Live tracking
            </h1>
            <p className="text-[12px] text-[#526A6F] tabular-nums">Order {order.id}</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[12.5px] font-bold text-[#0F4C5C] tabular-nums">
          <Clock className="w-4 h-4" />
          {isDelivered ? 'Arrived' : `${order.etaMinutes} min`}
        </span>
      </header>

      <div className="px-4 mt-4 space-y-4">
        {/* Clean stylized route map illustration */}
        <div className="relative rounded-[28px] overflow-hidden bg-[#0F4C5C] p-4 shadow-[0_6px_22px_rgba(15,76,92,0.14)]">
          <svg
            viewBox="0 0 340 160"
            className="w-full h-40"
            role="img"
            aria-label={`Delivery route progress from ${order.restaurantName} to ${order.address.label}`}
          >
            {/* Subtle street grid */}
            <g stroke="rgba(255,255,255,0.08)" strokeWidth="1.5">
              <line x1="0" y1="36" x2="340" y2="36" />
              <line x1="0" y1="84" x2="340" y2="84" />
              <line x1="0" y1="130" x2="340" y2="130" />
              <line x1="68" y1="0" x2="68" y2="160" />
              <line x1="168" y1="0" x2="168" y2="160" />
              <line x1="268" y1="0" x2="268" y2="160" />
            </g>
            {/* Route path */}
            <path
              d="M56 120 C 110 120, 128 74, 198 70 C 244 68, 258 48, 288 48"
              fill="none"
              stroke="rgba(255,255,255,0.28)"
              strokeWidth="4"
              strokeDasharray="6 6"
              strokeLinecap="round"
            />
            {/* Completed progress accent */}
            <path
              d="M56 120 C 110 120, 128 74, 198 70 C 244 68, 258 48, 288 48"
              fill="none"
              stroke="#F4D35E"
              strokeWidth="4"
              strokeLinecap="round"
              pathLength="100"
              strokeDasharray={`${currentMeta.progress} 100`}
            />
            {/* Kitchen pin */}
            <circle cx="56" cy="120" r="8" fill="#FFFFFF" />
            <circle cx="56" cy="120" r="3.5" fill="#0F4C5C" />
            <text x="56" y="142" textAnchor="middle" fill="rgba(255,255,255,0.85)" fontSize="10" fontWeight="600">
              Kitchen
            </text>
            {/* Home pin */}
            <circle cx="288" cy="48" r="8" fill="#F4D35E" />
            <circle cx="288" cy="48" r="3.5" fill="#13262A" />
            <text x="288" y="31" textAnchor="middle" fill="#F4D35E" fontSize="10" fontWeight="700">
              {order.address.label}
            </text>
            {/* Active rider marker */}
            <g transform={`translate(${riderCoords.x}, ${riderCoords.y})`}>
              <circle r="13" fill="rgba(244,211,94,0.28)" />
              <circle r="7" fill="#FFFFFF" stroke="#0F4C5C" strokeWidth="2.5" />
            </g>
          </svg>

          <div className="mt-2 pt-3 border-t border-white/15 flex items-center justify-between text-white">
            <div>
              <p className="font-display font-extrabold text-[18px] leading-tight">
                {currentMeta.label}
              </p>
              <p className="text-[12.5px] text-white/80 mt-0.5">{currentMeta.detail}</p>
            </div>
            {!isDelivered && (
              <button
                type="button"
                onClick={() => onAdvanceStep(order.id)}
                className="min-h-[38px] px-3 rounded-xl bg-[#F4D35E] hover:bg-[#F7DC79] text-[#13262A] text-[12px] font-bold shrink-0 cursor-pointer transition-colors"
              >
                Next step
              </button>
            )}
          </div>
        </div>

        {/* Order Status Steps */}
        <section aria-label="Order status steps" className="bg-white rounded-3xl p-4 shadow-[0_2px_12px_rgba(15,76,92,0.05)]">
          <h2 className="font-display font-bold text-[15px] text-[#13262A] mb-4">
            Order progress
          </h2>
          <ol className="space-y-4">
            {ORDER_STEPS.map((step, idx) => {
              const completed = idx <= currentIdx;
              const isCurrent = idx === currentIdx;
              return (
                <li key={step.id} className="flex items-start gap-3.5 relative">
                  {idx < ORDER_STEPS.length - 1 && (
                    <span
                      aria-hidden="true"
                      className={`absolute left-[13px] top-7 bottom-[-16px] w-[2px] ${
                        idx < currentIdx ? 'bg-[#0F4C5C]' : 'bg-[#E2EAE8]'
                      }`}
                    />
                  )}
                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 z-10 ${
                      isCurrent
                        ? 'bg-[#F4D35E] text-[#13262A] ring-4 ring-[#FDF6D8]'
                        : completed
                        ? 'bg-[#0F4C5C] text-white'
                        : 'bg-[#EDF2F1] text-[#8CA0A4]'
                    }`}
                  >
                    {completed ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : <span className="w-2 h-2 rounded-full bg-current" />}
                  </span>
                  <div className="pt-0.5 min-w-0">
                    <p
                      className={`font-display font-bold text-[14.5px] leading-tight ${
                        completed ? 'text-[#13262A]' : 'text-[#8CA0A4]'
                      }`}
                    >
                      {step.label}
                    </p>
                    <p className="text-[12.5px] text-[#526A6F] mt-0.5">{step.detail}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        {/* Delivery Partner Details */}
        <section aria-label="Delivery partner" className="bg-white rounded-3xl p-4 shadow-[0_2px_12px_rgba(15,76,92,0.05)]">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-12 h-12 rounded-2xl bg-[#E5F0F2] text-[#0F4C5C] flex items-center justify-center shrink-0">
                <Bike className="w-6 h-6" />
              </span>
              <div className="min-w-0">
                <p className="font-display font-bold text-[15px] text-[#13262A] truncate">
                  {order.partner.name}
                </p>
                <p className="text-[12px] text-[#526A6F] flex items-center gap-1 tabular-nums">
                  <Star className="w-3.5 h-3.5 fill-[#F4D35E] text-[#D4A919]" />
                  {order.partner.rating.toFixed(1)} · {order.partner.tripsCompleted.toLocaleString()} deliveries
                </p>
                <p className="text-[11.5px] text-[#526A6F] truncate">{order.partner.vehicle}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                aria-label={`Message ${order.partner.name}`}
                onClick={() =>
                  setContactNotice(`Sent a quick ping to ${order.partner.name}.`)
                }
                className="w-10 h-10 rounded-xl bg-[#E5F0F2] text-[#0F4C5C] flex items-center justify-center hover:bg-[#D5E6E9] cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label={`Call ${order.partner.name}`}
                onClick={() =>
                  setContactNotice(`Dialing ${order.partner.name} (${order.partner.phone})…`)
                }
                className="w-10 h-10 rounded-xl bg-[#0F4C5C] text-[#F4D35E] flex items-center justify-center hover:bg-[#0A3844] cursor-pointer"
              >
                <Phone className="w-4 h-4" />
              </button>
            </div>
          </div>

          {contactNotice && (
            <p className="mt-3 text-[12.5px] font-medium text-[#0F4C5C] bg-[#E5F0F2]/70 rounded-xl px-3 py-2">
              {contactNotice}
            </p>
          )}
        </section>

        {/* Order & address summary */}
        <section className="bg-white rounded-3xl p-4 shadow-[0_2px_12px_rgba(15,76,92,0.05)] space-y-3">
          <div className="flex items-start gap-2.5 text-[13px]">
            <MapPin className="w-4 h-4 text-[#0F4C5C] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-[#13262A]">Delivering to {order.address.label}</p>
              <p className="text-[#526A6F]">{order.address.line1}, {order.address.area}</p>
            </div>
          </div>
          <div className="pt-3 border-t border-[#EDF2F1] text-[13px]">
            <p className="font-semibold text-[#13262A] mb-1.5">{order.restaurantName}</p>
            {order.items.map((item) => (
              <div key={item.name} className="flex justify-between text-[#526A6F] py-0.5 tabular-nums">
                <span>{item.quantity} × {item.name}</span>
                <span>{formatINR(item.price * item.quantity)}</span>
              </div>
            ))}
            <div className="flex justify-between font-bold text-[#13262A] pt-2 mt-1 border-t border-[#EDF2F1] tabular-nums">
              <span>Total ({order.paymentMethod.toUpperCase()})</span>
              <span>{formatINR(order.grandTotal)}</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
