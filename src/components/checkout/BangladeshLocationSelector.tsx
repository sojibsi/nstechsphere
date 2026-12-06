'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BANGLADESH_LOCATIONS,
  BdLocationOption,
  findDistrictInDivision,
  findDivisionByName,
} from '@/lib/data/bd-locations';
import { ChevronDown, Search, Check, X, MapPin } from 'lucide-react';

interface SearchableBoxProps {
  label: string;
  placeholder: string;
  searchPlaceholder: string;
  options: BdLocationOption[];
  value: string;
  disabled?: boolean;
  isBn: boolean;
  onChange: (valueEn: string) => void;
}

function SearchableBox({
  label,
  placeholder,
  searchPlaceholder,
  options,
  value,
  disabled = false,
  isBn,
  onChange,
}: SearchableBoxProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const selectedOption = useMemo(
    () =>
      options.find(
        (opt) =>
          opt.en.toLowerCase() === value.trim().toLowerCase() ||
          opt.bn === value.trim()
      ),
    [options, value]
  );

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (opt) =>
        opt.en.toLowerCase().includes(q) || opt.bn.toLowerCase().includes(q)
    );
  }, [options, query]);

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      return;
    }
    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 30);

    const handleOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };

    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen]);

  const displayValue = selectedOption
    ? isBn
      ? `${selectedOption.bn} (${selectedOption.en})`
      : `${selectedOption.en} (${selectedOption.bn})`
    : value || '';

  return (
    <div ref={wrapperRef} className="relative">
      <label className="text-xs font-bold text-neutral-600 dark:text-neutral-400 block mb-1.5">
        {label} *
      </label>

      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
        className={`w-full min-h-[42px] px-3.5 py-2 rounded-xl border text-left text-xs sm:text-[13px] flex items-center justify-between gap-2 transition-all ${
          disabled
            ? 'bg-neutral-100 dark:bg-neutral-900/50 border-neutral-200 dark:border-neutral-800 text-neutral-400 cursor-not-allowed'
            : isOpen
            ? 'bg-white dark:bg-neutral-950 border-black dark:border-white ring-2 ring-black/10 dark:ring-white/15 text-foreground'
            : 'bg-white dark:bg-neutral-950 border-neutral-300 dark:border-neutral-700 hover:border-black dark:hover:border-white text-foreground'
        }`}
      >
        <span className={`truncate ${displayValue ? 'font-semibold' : 'text-neutral-400'}`}>
          {displayValue || placeholder}
        </span>
        <ChevronDown
          className={`w-4 h-4 shrink-0 text-neutral-400 transition-transform duration-150 ${
            isOpen ? 'rotate-180 text-foreground' : ''
          }`}
        />
      </button>

      {isOpen && !disabled && (
        <div className="absolute left-0 right-0 top-full mt-1.5 z-50 rounded-2xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-950 shadow-[0_18px_45px_rgba(0,0,0,0.18)] overflow-hidden animate-in fade-in zoom-in-95 duration-150">
          {/* Search Box Inside Dropdown */}
          <div className="p-2 border-b border-neutral-100 dark:border-neutral-800 bg-neutral-50/80 dark:bg-neutral-900/80">
            <div className="relative flex items-center">
              <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-2.5 pointer-events-none" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full h-9 pl-8 pr-7 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-xs text-foreground placeholder:text-neutral-400 outline-none focus:border-black dark:focus:border-white"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    inputRef.current?.focus();
                  }}
                  aria-label="Clear search"
                  className="absolute right-2 p-0.5 text-neutral-400 hover:text-foreground"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Options List */}
          <div className="max-h-56 overflow-y-auto py-1">
            {filteredOptions.length === 0 ? (
              <div className="py-5 px-3 text-center text-xs text-neutral-400">
                {isBn ? 'কোনো ফলাফল পাওয়া যায়নি' : 'No matching location found'}
              </div>
            ) : (
              filteredOptions.map((opt) => {
                const isSelected =
                  opt.en.toLowerCase() === value.trim().toLowerCase() ||
                  opt.bn === value.trim();
                return (
                  <button
                    key={opt.en}
                    type="button"
                    onClick={() => {
                      onChange(opt.en);
                      setIsOpen(false);
                    }}
                    className={`w-full px-3.5 py-2.5 text-left text-xs flex items-center justify-between gap-2 transition-colors ${
                      isSelected
                        ? 'bg-black text-white dark:bg-white dark:text-black font-bold'
                        : 'text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-900 font-medium'
                    }`}
                  >
                    <span className="truncate">
                      {isBn ? (
                        <>
                          <span>{opt.bn}</span>
                          <span
                            className={`ml-1.5 text-[11px] ${
                              isSelected ? 'opacity-75' : 'text-neutral-400'
                            }`}
                          >
                            ({opt.en})
                          </span>
                        </>
                      ) : (
                        <>
                          <span>{opt.en}</span>
                          <span
                            className={`ml-1.5 text-[11px] ${
                              isSelected ? 'opacity-75' : 'text-neutral-400'
                            }`}
                          >
                            ({opt.bn})
                          </span>
                        </>
                      )}
                    </span>
                    {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

interface BangladeshLocationSelectorProps {
  division: string;
  district: string;
  thana: string;
  onDivisionChange: (division: string) => void;
  onDistrictChange: (district: string) => void;
  onThanaChange: (thana: string) => void;
  onDeliveryZoneAutoDetect?: (zone: 'inside_dhaka' | 'outside_dhaka') => void;
  isBn?: boolean;
}

export function BangladeshLocationSelector({
  division,
  district,
  thana,
  onDivisionChange,
  onDistrictChange,
  onThanaChange,
  onDeliveryZoneAutoDetect,
  isBn = true,
}: BangladeshLocationSelectorProps) {
  const divisionOptions: BdLocationOption[] = useMemo(
    () => BANGLADESH_LOCATIONS.map((d) => ({ en: d.en, bn: d.bn })),
    []
  );

  const selectedDivisionObj = useMemo(
    () => findDivisionByName(division),
    [division]
  );

  const districtOptions: BdLocationOption[] = useMemo(
    () =>
      selectedDivisionObj
        ? selectedDivisionObj.districts.map((dist) => ({ en: dist.en, bn: dist.bn }))
        : [],
    [selectedDivisionObj]
  );

  const selectedDistrictObj = useMemo(
    () => findDistrictInDivision(selectedDivisionObj, district),
    [selectedDivisionObj, district]
  );

  const thanaOptions: BdLocationOption[] = useMemo(
    () => (selectedDistrictObj ? selectedDistrictObj.thanas : []),
    [selectedDistrictObj]
  );

  const handleSelectDivision = (nextDiv: string) => {
    onDivisionChange(nextDiv);
    onDistrictChange('');
    onThanaChange('');
    if (onDeliveryZoneAutoDetect && nextDiv !== 'Dhaka') {
      onDeliveryZoneAutoDetect('outside_dhaka');
    }
  };

  const handleSelectDistrict = (nextDist: string) => {
    onDistrictChange(nextDist);
    onThanaChange('');
    if (onDeliveryZoneAutoDetect) {
      onDeliveryZoneAutoDetect(
        nextDist.toLowerCase() === 'dhaka' ? 'inside_dhaka' : 'outside_dhaka'
      );
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-neutral-500">
        <MapPin className="w-3.5 h-3.5 text-foreground shrink-0" />
        <span>
          {isBn
            ? 'বিভাগ → জেলা → থানা/উপজেলা সার্চ করে সিলেক্ট করুন'
            : 'Search & select Division → District → Thana / Upazila'}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <SearchableBox
          label={isBn ? 'বিভাগ (Division)' : 'Division'}
          placeholder={isBn ? 'বিভাগ নির্বাচন করুন' : 'Select Division'}
          searchPlaceholder={isBn ? 'বিভাগ খুঁজুন (ঢাকা / Dhaka)...' : 'Search division...'}
          options={divisionOptions}
          value={division}
          isBn={isBn}
          onChange={handleSelectDivision}
        />

        <SearchableBox
          label={isBn ? 'জেলা (District)' : 'District'}
          placeholder={
            selectedDivisionObj
              ? isBn
                ? 'জেলা নির্বাচন করুন'
                : 'Select District'
              : isBn
              ? 'আগে বিভাগ সিলেক্ট করুন'
              : 'Select division first'
          }
          searchPlaceholder={isBn ? 'জেলা খুঁজুন...' : 'Search district...'}
          options={districtOptions}
          value={district}
          disabled={!selectedDivisionObj}
          isBn={isBn}
          onChange={handleSelectDistrict}
        />

        <SearchableBox
          label={isBn ? 'থানা / উপজেলা (Thana)' : 'Thana / Upazila'}
          placeholder={
            selectedDistrictObj
              ? isBn
                ? 'থানা / উপজেলা নির্বাচন করুন'
                : 'Select Thana / Upazila'
              : isBn
              ? 'আগে জেলা সিলেক্ট করুন'
              : 'Select district first'
          }
          searchPlaceholder={isBn ? 'থানা খুঁজুন (মিরপুর / Mirpur)...' : 'Search thana / upazila...'}
          options={thanaOptions}
          value={thana}
          disabled={!selectedDistrictObj}
          isBn={isBn}
          onChange={onThanaChange}
        />
      </div>
    </div>
  );
}
