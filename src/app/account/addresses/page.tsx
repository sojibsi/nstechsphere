'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Plus, Trash2, ChevronRight, Check } from 'lucide-react';
import { useApp } from '@/lib/context/app-context';

interface SavedAddress {
  id: string;
  label: string;
  recipientName: string;
  phone: string;
  division: string;
  district: string;
  area: string;
  fullAddress: string;
  isDefault: boolean;
}

export default function AddressesPage() {
  const { language, t } = useApp();
  const isBn = language === 'bn';

  const [addresses, setAddresses] = useState<SavedAddress[]>([
    {
      id: 'addr-1',
      label: 'Home (Dhaka)',
      recipientName: 'Asif Mahmud',
      phone: '+8801711223344',
      division: 'Dhaka',
      district: 'Dhaka',
      area: 'Banani',
      fullAddress: 'House 22, Road 11, Block D, Banani',
      isDefault: true,
    },
  ]);

  const [isAdding, setIsAdding] = useState(false);
  const [label, setLabel] = useState('Office');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [area, setArea] = useState('');
  const [fullAddress, setFullAddress] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !fullAddress) return;

    const newAddr: SavedAddress = {
      id: `addr-${Date.now()}`,
      label,
      recipientName: name,
      phone,
      division: 'Dhaka',
      district: 'Dhaka',
      area,
      fullAddress,
      isDefault: false,
    };

    setAddresses([...addresses, newAddr]);
    setIsAdding(false);
    setName('');
    setPhone('');
    setArea('');
    setFullAddress('');
  };

  const handleDelete = (id: string) => {
    setAddresses(addresses.filter((a) => a.id !== id));
  };

  return (
    <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pt-1 pb-8 space-y-5">
      {/* Compact Centered Header Directly Below Search Bar */}
      <div className="text-center flex flex-col items-center space-y-1.5 pb-4 border-b border-neutral-200/80 dark:border-neutral-800">
        <nav className="flex items-center justify-center gap-1 text-[11px] text-neutral-400">
          <Link href="/" className="hover:text-[#B91C1C] transition-colors">
            {isBn ? 'হোম' : 'Home'}
          </Link>
          <ChevronRight className="w-3 h-3" />
          <Link href="/account" className="hover:text-[#B91C1C] transition-colors">
            {t.myAccount}
          </Link>
          <ChevronRight className="w-3 h-3" />
          <span className="text-foreground font-semibold">{t.savedAddresses}</span>
        </nav>

        <h1 className="text-xl sm:text-2xl md:text-[30px] font-black tracking-tight text-foreground leading-tight">
          {isBn ? 'সংরক্ষিত ডেলিভারি ঠিকানা' : 'Saved Delivery Addresses'}
        </h1>
        <p className="text-xs sm:text-[13px] text-neutral-500 dark:text-neutral-400 max-w-xl">
          {isBn
            ? 'দ্রুত চেকআউটের জন্য আপনার ডেলিভারি ঠিকানাগুলো সংরক্ষণ করে রাখুন।'
            : 'Maintain quick delivery destinations for one-click checkout.'}
        </p>

        <button
          onClick={() => setIsAdding(!isAdding)}
          className="mt-1 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-black text-white dark:bg-white dark:text-black hover:bg-[#B91C1C] dark:hover:bg-[#B91C1C] dark:hover:text-white text-xs font-bold transition-colors shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{isAdding ? (isBn ? 'বাতিল' : 'Cancel') : t.addAddress}</span>
        </button>
      </div>

      {isAdding && (
        <form
          onSubmit={handleAdd}
          className="p-6 rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950/60 space-y-4 shadow-sm"
        >
          <h2 className="text-sm font-bold uppercase tracking-wider">
            {isBn ? 'নতুন ডেলিভারি ঠিকানা' : 'New Shipping Destination'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-neutral-500 block mb-1">
                {isBn ? 'লেবেল (যেমন: বাসা, অফিস)' : 'Label (e.g. Home, Office)'}
              </label>
              <input
                type="text"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none"
                required
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-neutral-500 block mb-1">
                {isBn ? 'প্রাপকের পূর্ণ নাম' : 'Recipient Full Name'}
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-neutral-500 block mb-1">
                {t.mobileNumber}
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none"
                required
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-neutral-500 block mb-1">
                {t.area}
              </label>
              <input
                type="text"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none"
                required
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-neutral-500 block mb-1">
              {t.fullAddress}
            </label>
            <textarea
              value={fullAddress}
              onChange={(e) => setFullAddress(e.target.value)}
              rows={2}
              className="w-full text-xs px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none resize-none"
              required
            />
          </div>

          <button
            type="submit"
            className="py-2.5 px-6 rounded-full bg-black text-white dark:bg-white dark:text-black text-xs font-bold uppercase tracking-wider hover:opacity-90"
          >
            {isBn ? 'ঠিকানা সংরক্ষণ করুন' : 'Save Address'}
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {addresses.map((addr) => (
          <div
            key={addr.id}
            className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950/40 space-y-3 relative"
          >
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded-md bg-neutral-100 dark:bg-neutral-900 text-[10px] font-bold uppercase tracking-wider">
                {addr.label}
              </span>
              <button
                onClick={() => handleDelete(addr.id)}
                className="text-neutral-400 hover:text-red-500 transition-colors p-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="text-xs font-bold text-foreground">{addr.recipientName}</div>
            <div className="text-xs text-neutral-500">{addr.phone}</div>
            <div className="text-xs text-neutral-400 leading-normal">
              {addr.fullAddress}, {addr.area}, {addr.district}
            </div>

            {addr.isDefault && (
              <div className="flex items-center gap-1 text-[10px] text-neutral-500 font-semibold pt-2 border-t border-neutral-100 dark:border-neutral-900">
                <Check className="w-3 h-3 text-foreground" />
                <span>{isBn ? 'প্রধান ডেলিভারি ঠিকানা' : 'Default Delivery Location'}</span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
