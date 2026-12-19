import React, { useState } from 'react';
import {
  MapPin,
  Plus,
  Check,
  Trash2,
  LogOut,
  User as UserIcon,
  Briefcase,
  Home,
} from 'lucide-react';
import type { SavedAddress, UserProfile } from '../types/app';

interface ProfileScreenProps {
  user: UserProfile;
  addresses: SavedAddress[];
  selectedAddressId: string;
  onSelectDefaultAddress: (id: string) => void;
  onAddAddress: (address: Omit<SavedAddress, 'id' | 'isDefault'>) => void;
  onDeleteAddress: (id: string) => void;
  onSignOut: () => void;
}

export function ProfileScreen({
  user,
  addresses,
  selectedAddressId,
  onSelectDefaultAddress,
  onAddAddress,
  onDeleteAddress,
  onSignOut,
}: ProfileScreenProps) {
  const [showForm, setShowForm] = useState(false);
  const [label, setLabel] = useState<SavedAddress['label']>('Home');
  const [line1, setLine1] = useState('');
  const [area, setArea] = useState('');
  const [landmark, setLandmark] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!line1.trim() || !area.trim()) {
      setFormError('Please enter both street address and neighborhood.');
      return;
    }
    onAddAddress({
      label,
      recipient: user.name,
      line1: line1.trim(),
      area: area.trim(),
      landmark: landmark.trim() || undefined,
    });
    setLine1('');
    setArea('');
    setLandmark('');
    setFormError(null);
    setShowForm(false);
  };

  const getAddressIcon = (addrLabel: SavedAddress['label']) => {
    if (addrLabel === 'Home') return Home;
    if (addrLabel === 'Work') return Briefcase;
    return MapPin;
  };

  return (
    <div className="bg-[#F7F9F8] min-h-full pb-6">
      {/* Header profile banner */}
      <header className="bg-[#0F4C5C] text-white px-5 pt-6 pb-7 rounded-b-[30px]">
        <div className="flex items-center gap-3.5">
          <span className="w-14 h-14 rounded-2xl bg-[#F4D35E] text-[#13262A] flex items-center justify-center shrink-0">
            <UserIcon className="w-7 h-7" />
          </span>
          <div className="min-w-0">
            <h1 className="font-display font-extrabold text-[21px] leading-tight truncate">
              {user.name}
            </h1>
            <p className="text-[13px] text-white/80 tabular-nums mt-0.5">
              +91 {user.phone}
            </p>
            <p className="text-[12px] text-[#F4D35E] mt-0.5">{user.email}</p>
          </div>
        </div>
      </header>

      <div className="px-4 mt-5 space-y-5">
        {/* Saved addresses */}
        <section aria-label="Saved addresses">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display font-extrabold text-[17px] text-[#13262A]">
              Saved addresses
            </h2>
            <button
              type="button"
              onClick={() => setShowForm((v) => !v)}
              className="min-h-[36px] px-3 rounded-xl bg-[#E5F0F2] hover:bg-[#D5E6E9] text-[#0F4C5C] text-[12.5px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" />
              {showForm ? 'Cancel' : 'Add new'}
            </button>
          </div>

          {showForm && (
            <form
              onSubmit={handleSave}
              className="bg-white rounded-3xl p-4 shadow-[0_2px_12px_rgba(15,76,92,0.06)] mb-3.5 space-y-3"
            >
              <div className="flex gap-2">
                {(['Home', 'Work', 'Other'] as SavedAddress['label'][]).map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setLabel(option)}
                    className={`flex-1 min-h-[38px] rounded-xl text-[13px] font-semibold border transition-colors cursor-pointer ${
                      label === option
                        ? 'bg-[#0F4C5C] border-[#0F4C5C] text-white'
                        : 'bg-[#F7F9F8] border-[#DCE6E4] text-[#13262A]'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
              <input
                type="text"
                aria-label="Street address"
                placeholder="Flat / House no. and street"
                value={line1}
                onChange={(e) => {
                  setLine1(e.target.value);
                  setFormError(null);
                }}
                className="w-full min-h-[44px] rounded-xl bg-[#F7F9F8] border border-[#D4E0DE] focus:border-[#0F4C5C] px-3.5 text-[13.5px] text-[#13262A] focus:outline-none"
              />
              <input
                type="text"
                aria-label="Area and city"
                placeholder="Area & city (e.g. HSR Layout, Bengaluru)"
                value={area}
                onChange={(e) => {
                  setArea(e.target.value);
                  setFormError(null);
                }}
                className="w-full min-h-[44px] rounded-xl bg-[#F7F9F8] border border-[#D4E0DE] focus:border-[#0F4C5C] px-3.5 text-[13.5px] text-[#13262A] focus:outline-none"
              />
              <input
                type="text"
                aria-label="Landmark"
                placeholder="Landmark (optional)"
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                className="w-full min-h-[44px] rounded-xl bg-[#F7F9F8] border border-[#D4E0DE] focus:border-[#0F4C5C] px-3.5 text-[13.5px] text-[#13262A] focus:outline-none"
              />
              {formError && (
                <p role="alert" className="text-[12.5px] font-medium text-[#7C2D53]">
                  {formError}
                </p>
              )}
              <button
                type="submit"
                className="w-full min-h-[46px] rounded-xl bg-[#0F4C5C] hover:bg-[#0A3844] text-white font-display font-bold text-[14px] cursor-pointer transition-colors"
              >
                Save address
              </button>
            </form>
          )}

          <div className="space-y-2.5">
            {addresses.map((addr) => {
              const Icon = getAddressIcon(addr.label);
              const isSelected = addr.id === selectedAddressId;
              return (
                <div
                  key={addr.id}
                  className={`bg-white rounded-2xl p-3.5 border flex items-start gap-3 transition-colors ${
                    isSelected ? 'border-[#0F4C5C]' : 'border-[#E2EAE8]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectDefaultAddress(addr.id)}
                    className="flex-1 flex items-start gap-3 text-left min-w-0 cursor-pointer"
                  >
                    <span
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        isSelected
                          ? 'bg-[#0F4C5C] text-[#F4D35E]'
                          : 'bg-[#EDF2F1] text-[#0F4C5C]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="flex items-center gap-2 font-display font-bold text-[14.5px] text-[#13262A]">
                        {addr.label}
                        {isSelected && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#15803D]">
                            <Check className="w-3 h-3" /> Default
                          </span>
                        )}
                      </span>
                      <span className="block text-[13px] text-[#526A6F] mt-0.5 leading-snug">
                        {addr.line1}, {addr.area}
                      </span>
                      {addr.landmark && (
                        <span className="block text-[12px] text-[#6B8287] mt-0.5">
                          {addr.landmark}
                        </span>
                      )}
                    </span>
                  </button>
                  {addresses.length > 1 && (
                    <button
                      type="button"
                      aria-label={`Delete ${addr.label} address`}
                      onClick={() => onDeleteAddress(addr.id)}
                      className="min-w-[36px] min-h-[36px] rounded-xl text-[#526A6F] hover:text-[#7C2D53] hover:bg-[#FBF0F4] flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Sign out */}
        <section className="pt-2">
          <button
            type="button"
            onClick={onSignOut}
            className="w-full min-h-[48px] rounded-2xl bg-white border border-[#E2EAE8] hover:border-[#7C2D53]/40 text-[#7C2D53] font-display font-bold text-[14px] flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sign out & view welcome screen
          </button>
        </section>
      </div>
    </div>
  );
}
