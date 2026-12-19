import React, { useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ShieldCheck } from 'lucide-react';
import { QuickPlateLogo } from '../components/QuickPlateLogo';
import { DEMO_OTP, validateOtpCode, validatePhoneNumber } from '../utils/commerce';

interface LoginScreenProps {
  initialPhone?: string;
  onSuccess: (phone: string, name?: string) => void;
  onSkip?: () => void;
}

export function LoginScreen({ initialPhone = '', onSuccess, onSkip }: LoginScreenProps) {
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phoneInput, setPhoneInput] = useState(initialPhone);
  const [nameInput, setNameInput] = useState('');
  const [otpDigits, setOtpDigits] = useState(['', '', '', '']);
  const [error, setError] = useState<string | null>(null);
  const [resentNote, setResentNote] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validatePhoneNumber(phoneInput);
    if (!res.valid) {
      setError(res.error);
      return;
    }
    setError(null);
    setPhoneInput(res.cleaned);
    setOtpDigits(['', '', '', '']);
    setResentNote(false);
    setStep('otp');
    window.setTimeout(() => inputRefs.current[0]?.focus(), 80);
  };

  const handleOtpChange = (index: number, value: string) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    const next = [...otpDigits];
    next[index] = digit;
    setOtpDigits(next);
    setError(null);
    if (digit && index < 3) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleFillDemoOtp = () => {
    setOtpDigits(DEMO_OTP.split(''));
    setError(null);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const code = otpDigits.join('');
    const check = validateOtpCode(code, DEMO_OTP);
    if (!check.valid) {
      setError(check.error);
      return;
    }
    setError(null);
    onSuccess(phoneInput, nameInput.trim() || undefined);
  };

  return (
    <div className="flex flex-col min-h-full bg-[#F7F9F8]">
      {/* Deep teal top header */}
      <div className="bg-[#0F4C5C] text-white px-5 pt-6 pb-8 rounded-b-[32px]">
        <div className="flex items-center justify-between">
          {step === 'otp' ? (
            <button
              type="button"
              onClick={() => {
                setStep('phone');
                setError(null);
              }}
              aria-label="Back to phone number"
              className="min-h-[44px] min-w-[44px] rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          ) : (
            <QuickPlateLogo variant="inverted" />
          )}
          {onSkip && (
            <button
              type="button"
              onClick={onSkip}
              className="min-h-[40px] px-3 text-[13px] font-semibold text-[#F4D35E] hover:text-white transition-colors cursor-pointer"
            >
              Browse first
            </button>
          )}
        </div>

        <h1 className="mt-6 font-display font-extrabold text-[26px] leading-tight">
          {step === 'phone' ? 'Sign in with your phone' : 'Enter verification code'}
        </h1>
        <p className="mt-2 text-[14px] text-white/80 leading-relaxed">
          {step === 'phone'
            ? 'We will send a 4-digit one-time passcode to get your plate moving.'
            : `We sent a 4-digit code to +91 ${phoneInput}.`}
        </p>
      </div>

      {/* Form surface */}
      <div className="flex-1 px-5 pt-6 pb-8 flex flex-col justify-between">
        {step === 'phone' ? (
          <form onSubmit={handleSendOtp} className="space-y-5" noValidate>
            <div>
              <label
                htmlFor="qp-phone"
                className="block text-[13px] font-semibold text-[#13262A] mb-2"
              >
                Mobile number
              </label>
              <div className="flex items-center bg-white border border-[#D4E0DE] focus-within:border-[#0F4C5C] focus-within:ring-2 focus-within:ring-[#0F4C5C]/15 rounded-2xl px-4 min-h-[54px] transition-all">
                <span className="text-[15px] font-semibold text-[#0F4C5C] pr-3 border-r border-[#E2EAE8] tabular-nums">
                  +91
                </span>
                <input
                  id="qp-phone"
                  type="tel"
                  inputMode="numeric"
                  placeholder="98765 43210"
                  value={phoneInput}
                  onChange={(e) => {
                    setPhoneInput(e.target.value);
                    setError(null);
                  }}
                  className="flex-1 bg-transparent pl-3 text-[16px] font-medium text-[#13262A] placeholder:text-[#8CA0A4] focus:outline-none tabular-nums"
                  autoComplete="tel-national"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="qp-name"
                className="block text-[13px] font-semibold text-[#13262A] mb-2"
              >
                Your name <span className="font-normal text-[#526A6F]">(optional for new accounts)</span>
              </label>
              <input
                id="qp-name"
                type="text"
                placeholder="e.g. Ananya Rao"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="w-full bg-white border border-[#D4E0DE] focus:border-[#0F4C5C] focus:ring-2 focus:ring-[#0F4C5C]/15 rounded-2xl px-4 min-h-[52px] text-[15px] text-[#13262A] placeholder:text-[#8CA0A4] focus:outline-none transition-all"
                autoComplete="name"
              />
            </div>

            {error && (
              <p role="alert" className="text-[13px] font-medium text-[#7C2D53] bg-[#FBF0F4] rounded-xl px-3.5 py-2.5">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full min-h-[52px] rounded-2xl bg-[#0F4C5C] hover:bg-[#0A3844] text-white font-display font-bold text-[15px] flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer shadow-sm"
            >
              <span>Send OTP</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                setPhoneInput('9876543210');
                setNameInput('Ananya Rao');
                setError(null);
              }}
              className="w-full min-h-[44px] rounded-xl text-[13px] font-semibold text-[#0F4C5C] hover:bg-[#E5F0F2] transition-colors cursor-pointer"
            >
              Fill sample number (9876543210)
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-5" noValidate>
            <div className="bg-[#FDF6D8] rounded-2xl px-4 py-3 flex items-center justify-between gap-2">
              <div className="text-[13px] text-[#13262A]">
                <span className="font-semibold">Demo code:</span>{' '}
                <span className="font-bold tracking-widest tabular-nums">{DEMO_OTP}</span>
              </div>
              <button
                type="button"
                onClick={handleFillDemoOtp}
                className="text-[12px] font-bold text-[#0F4C5C] underline underline-offset-2 cursor-pointer"
              >
                Auto-fill
              </button>
            </div>

            <div>
              <label className="block text-[13px] font-semibold text-[#13262A] mb-3">
                4-digit passcode
              </label>
              <div className="grid grid-cols-4 gap-3">
                {otpDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      inputRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    aria-label={`OTP digit ${idx + 1}`}
                    value={digit}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    className="h-14 text-center rounded-2xl bg-white border border-[#D4E0DE] focus:border-[#0F4C5C] focus:ring-2 focus:ring-[#0F4C5C]/15 text-[22px] font-display font-extrabold text-[#0F4C5C] focus:outline-none tabular-nums"
                  />
                ))}
              </div>
            </div>

            {error && (
              <p role="alert" className="text-[13px] font-medium text-[#7C2D53] bg-[#FBF0F4] rounded-xl px-3.5 py-2.5">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full min-h-[52px] rounded-2xl bg-[#0F4C5C] hover:bg-[#0A3844] text-white font-display font-bold text-[15px] flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer shadow-sm"
            >
              <span>Verify & continue</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="flex items-center justify-between text-[13px]">
              <button
                type="button"
                onClick={() => setStep('phone')}
                className="font-medium text-[#526A6F] hover:text-[#0F4C5C] cursor-pointer"
              >
                Change number
              </button>
              <button
                type="button"
                onClick={() => setResentNote(true)}
                className="font-semibold text-[#0F4C5C] cursor-pointer"
              >
                {resentNote ? `Code resent (${DEMO_OTP})` : 'Resend code'}
              </button>
            </div>
          </form>
        )}

        <div className="mt-8 flex items-start gap-2.5 text-[12px] text-[#526A6F]">
          <ShieldCheck className="w-4 h-4 text-[#0F4C5C] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            Your phone number stays private and is used only for delivery updates. No password required.
          </p>
        </div>
      </div>
    </div>
  );
}
