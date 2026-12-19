import React, { useState } from 'react';
import { ArrowRight, ChevronLeft } from 'lucide-react';
import { ONBOARDING_SLIDES } from '../data/seed';
import { FoodImage } from '../components/FoodImage';
import { QuickPlateLogo } from '../components/QuickPlateLogo';

interface OnboardingScreenProps {
  onFinish: () => void;
  onSkip: () => void;
}

export function OnboardingScreen({ onFinish, onSkip }: OnboardingScreenProps) {
  const [slideIndex, setSlideIndex] = useState(0);
  const slide = ONBOARDING_SLIDES[slideIndex];
  const isLast = slideIndex === ONBOARDING_SLIDES.length - 1;

  const handleNext = () => {
    if (isLast) {
      onFinish();
    } else {
      setSlideIndex((prev) => prev + 1);
    }
  };

  return (
    <div className="flex flex-col min-h-full bg-[#F7F9F8] px-5 pt-5 pb-7">
      {/* Top row */}
      <div className="flex items-center justify-between mb-5">
        <QuickPlateLogo variant="compact" />
        <button
          type="button"
          onClick={onSkip}
          className="min-h-[40px] px-3 text-[13px] font-semibold text-[#526A6F] hover:text-[#0F4C5C] transition-colors cursor-pointer"
        >
          Skip
        </button>
      </div>

      {/* Hero Visual Card */}
      <div className="relative rounded-[28px] overflow-hidden bg-white shadow-[0_8px_28px_rgba(15,76,92,0.09)] aspect-[4/3.6] animate-qp-fade-up" key={slide.id}>
        <FoodImage
          src={slide.image}
          alt={slide.title}
          fallbackLabel={slide.title}
          className="w-full h-full"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A3844]/75 via-transparent to-transparent" />
        <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-white">
          <span className="text-[12px] font-semibold text-[#F4D35E]">
            {slide.accentStat}
          </span>
          <span className="text-[12px] font-medium text-white/90 tabular-nums">
            {slideIndex + 1} / {ONBOARDING_SLIDES.length}
          </span>
        </div>
      </div>

      {/* Slide copy */}
      <div className="mt-7 flex-1 flex flex-col justify-between">
        <div>
          <p className="text-[12px] font-bold tracking-wide text-[#1C6E82] uppercase">
            {slide.eyebrow}
          </p>
          <h1 className="mt-2 font-display font-extrabold text-[28px] leading-[1.18] text-[#13262A] [text-wrap:balance]">
            {slide.title}
          </h1>
          <p className="mt-3 text-[14.5px] leading-relaxed text-[#526A6F]">
            {slide.description}
          </p>
        </div>

        <div className="mt-8 space-y-5">
          {/* Progress dots */}
          <div className="flex items-center gap-2" role="tablist" aria-label="Onboarding slides">
            {ONBOARDING_SLIDES.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={idx === slideIndex}
                aria-label={`Slide ${idx + 1}: ${item.title}`}
                onClick={() => setSlideIndex(idx)}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === slideIndex
                    ? 'w-8 bg-[#0F4C5C]'
                    : 'w-2 bg-[#CBD8D6] hover:bg-[#9FB5B2]'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-3">
            {slideIndex > 0 && (
              <button
                type="button"
                onClick={() => setSlideIndex((prev) => prev - 1)}
                aria-label="Previous slide"
                className="min-h-[52px] min-w-[52px] rounded-2xl bg-white border border-[#DCE6E4] text-[#0F4C5C] flex items-center justify-center hover:bg-[#E5F0F2] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}
            <button
              type="button"
              onClick={handleNext}
              className="flex-1 min-h-[52px] rounded-2xl bg-[#0F4C5C] hover:bg-[#0A3844] text-white font-display font-bold text-[15px] flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer shadow-sm"
            >
              <span>{isLast ? 'Continue to sign in' : 'Next'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
