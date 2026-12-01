'use client';

import React from 'react';
import { useApp } from '@/lib/context/app-context';

export function WhatsAppButton() {
  const { settings, language } = useApp();
  const rawNumber = settings?.general?.whatsapp || '01642603236';
  let cleanNumber = rawNumber.replace(/[^0-9]/g, '');

  // Format Bangladesh mobile to international 880XXXXXXXXXX
  if (cleanNumber.startsWith('01') && cleanNumber.length === 11) {
    cleanNumber = `88${cleanNumber}`;
  } else if (!cleanNumber.startsWith('880') && cleanNumber.startsWith('1')) {
    cleanNumber = `880${cleanNumber}`;
  }

  const brand = settings?.general?.brand_name || 'NS TechSphere';
  const whatsappUrl = `https://wa.me/${cleanNumber}?text=${encodeURIComponent(
    language === 'bn'
      ? `আসসালামু আলাইকুম ${brand}, আমি একটি প্রোডাক্ট সম্পর্কে জানতে চাচ্ছি।`
      : `Hello ${brand}, I would like to inquire about a product.`
  )}`;

  const labelText =
    language === 'bn'
      ? `হোয়াটসঅ্যাপে চ্যাট করুন (${rawNumber})`
      : `Chat on WhatsApp (${rawNumber})`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={labelText}
      title={labelText}
      className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-50 hidden md:flex items-center justify-center w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-[#25D366] text-white shadow-xl hover:scale-110 active:scale-95 transition-transform duration-200 whatsapp-glow group focus:outline-none"
    >
      {/* Official WhatsApp SVG Logo Icon */}
      <svg
        viewBox="0 0 24 24"
        className="w-7 h-7 sm:w-8 sm:h-8 fill-current text-white transition-transform duration-200 group-hover:scale-105"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
      </svg>
    </a>
  );
}
