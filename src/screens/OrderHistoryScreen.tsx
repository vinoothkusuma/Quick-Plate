import React from 'react';
import { ChevronRight, RotateCcw, Clock, CheckCircle2, ReceiptText } from 'lucide-react';
import type { OrderRecord } from '../types/app';
import { FoodImage } from '../components/FoodImage';
import { formatINR } from '../utils/commerce';

interface OrderHistoryScreenProps {
  orders: OrderRecord[];
  onTrackOrder: (orderId: string) => void;
  onReorder: (order: OrderRecord) => void;
  onBrowseHome: () => void;
}

export function OrderHistoryScreen({
  orders,
  onTrackOrder,
  onReorder,
  onBrowseHome,
}: OrderHistoryScreenProps) {
  return (
    <div className="bg-[#F7F9F8] min-h-full pb-6">
      <header className="sticky top-0 z-20 bg-[#F7F9F8]/95 backdrop-blur-md px-4 pt-4 pb-3 border-b border-[#E7EEEC]">
        <h1 className="font-display font-extrabold text-[20px] text-[#13262A]">
          Order history
        </h1>
        <p className="text-[12.5px] text-[#526A6F] tabular-nums">
          {orders.length} {orders.length === 1 ? 'order' : 'orders'} placed with QuickPlate
        </p>
      </header>

      <div className="px-4 mt-4 space-y-3.5">
        {orders.length === 0 ? (
          <div className="bg-white rounded-3xl p-8 text-center shadow-[0_2px_12px_rgba(15,76,92,0.05)]">
            <ReceiptText className="w-8 h-8 text-[#0F4C5C]/40 mx-auto" />
            <h2 className="mt-3 font-display font-bold text-[17px] text-[#13262A]">
              No orders yet
            </h2>
            <p className="mt-1 text-[13px] text-[#526A6F]">
              Once you order a meal, your receipts and reorder shortcuts will live here.
            </p>
            <button
              type="button"
              onClick={onBrowseHome}
              className="mt-4 min-h-[44px] px-5 rounded-xl bg-[#0F4C5C] text-white text-[13.5px] font-semibold cursor-pointer"
            >
              Explore kitchens
            </button>
          </div>
        ) : (
          orders.map((order) => {
            const isActive = order.step !== 'delivered';
            return (
              <article
                key={order.id}
                className="bg-white rounded-3xl p-4 shadow-[0_2px_12px_rgba(15,76,92,0.05)]"
              >
                <div className="flex items-start gap-3">
                  <FoodImage
                    src={order.restaurantImage}
                    alt={order.restaurantName}
                    fallbackLabel={order.restaurantName}
                    className="w-16 h-16 rounded-2xl shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="font-display font-bold text-[16px] text-[#13262A] truncate">
                        {order.restaurantName}
                      </h2>
                      <span className="text-[14px] font-extrabold text-[#0F4C5C] tabular-nums shrink-0">
                        {formatINR(order.grandTotal)}
                      </span>
                    </div>
                    <p className="text-[12px] text-[#526A6F] mt-0.5 tabular-nums">
                      {order.id} · {order.placedAt}
                    </p>
                    <p
                      className={`mt-1.5 inline-flex items-center gap-1 text-[12px] font-semibold ${
                        isActive ? 'text-[#0F4C5C]' : 'text-[#15803D]'
                      }`}
                    >
                      {isActive ? (
                        <>
                          <Clock className="w-3.5 h-3.5" />
                          In progress · {order.etaMinutes} min
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Delivered
                        </>
                      )}
                    </p>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-[#EDF2F1]">
                  <p className="text-[13px] text-[#526A6F] line-clamp-2">
                    {order.items.map((i) => `${i.quantity} × ${i.name}`).join(', ')}
                  </p>
                </div>

                <div className="mt-3.5 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onTrackOrder(order.id)}
                    className="flex-1 min-h-[42px] rounded-xl bg-[#E5F0F2] hover:bg-[#D5E6E9] text-[#0F4C5C] font-display font-bold text-[13px] inline-flex items-center justify-center gap-1 transition-colors cursor-pointer"
                  >
                    {isActive ? 'Track live' : 'View details'}
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onReorder(order)}
                    className="flex-1 min-h-[42px] rounded-xl bg-[#0F4C5C] hover:bg-[#0A3844] text-white font-display font-bold text-[13px] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reorder
                  </button>
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}
