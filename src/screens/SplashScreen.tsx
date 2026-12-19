import React, { useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import { QuickPlateLogo } from '../components/QuickPlateLogo';

interface SplashScreenProps {
  onContinue: () => void;
  autoAdvance?: boolean;
}

export function SplashScreen({ onContinue, autoAdvance = false }: SplashScreenProps) {
  useEffect(() => {
    if (!autoAdvance) return;
    const timer = window.setTimeout(onContinue, 2200);
    return () => window.clearTimeout(timer);
  }, [autoAdvance, onContinue]);

  return (
    <div className="relative flex flex-col justify-between min-h-full bg-[#0F4C5C] text-white px-7 py-10 overflow-hidden">
      {/* Subtle geometric plate rings */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-24 w-72 h-72 rounded-full border-[24px] border-white/[0.06]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-20 w-64 h-64 rounded-full border-[18px] border-[#F4D35E]/[0.14]"
      />

      <div className="relative flex items-center justify-between">
        <span className="text-[12px] font-medium tracking-wide text-white/75">
          Fresh local delivery
        </span>
        <span className="w-8 h-1 rounded-full bg-[#F4D35E]" aria-hidden="true" />
      </div>

      <div className="relative flex flex-col items-center text-center animate-qp-scale-in my-auto py-10">
        <div className="p-4 rounded-[28px] bg-white/10 backdrop-blur-sm shadow-lg shadow-[#0A3844]/30 mb-6">
          <QuickPlateLogo variant="inverted" showWordmark={false} className="scale-[1.6]" />
        </div>
        <h1 className="font-display font-extrabold text-[40px] leading-none tracking-tight">
          Quick<span className="text-[#F4D35E]">Plate</span>
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-white/80 max-w-[260px]">
          Thoughtfully prepared neighborhood meals, arriving warm and right on time.
        </p>
      </div>

      <div className="relative space-y-4">
        <button
          type="button"
          onClick={onContinue}
          className="w-full min-h-[52px] rounded-2xl bg-[#F4D35E] hover:bg-[#F7DC79] text-[#13262A] font-display font-extrabold text-[15px] flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer shadow-md shadow-[#0A3844]/25"
        >
          <span>Get started</span>
          <ArrowRight className="w-4 h-4" />
        </button>
        <p className="text-center text-[12px] text-white/65">
          Clean ingredients · Honest pricing · Fast doorstep drops
        </p>
      </div>
    </div>
  );
}
