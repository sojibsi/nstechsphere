'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  CheckCircle2,
  Package,
  Printer,
  ArrowRight,
  MapPin,
  Phone,
  ShieldCheck,
  Clock,
} from 'lucide-react';
import { Order } from '@/types';
import { formatPrice } from '@/lib/utils';
import { useApp } from '@/lib/context/app-context';

export default function OrderConfirmationPage() {
  const params = useParams();
  const orderNumber = typeof params?.orderNumber === 'string' ? params.orderNumber : '';

  const { settings, language, t } = useApp();
  const isBn = language === 'bn';
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!orderNumber) {
      setIsLoading(false);
      return;
    }

    // 1. Instant recovery from local cache if user just checked out
    try {
      const cached = localStorage.getItem('ns_last_order');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed?.order_number?.toUpperCase() === orderNumber.toUpperCase()) {
          setOrder(parsed);
          setIsLoading(false);
        }
      }
    } catch {}

    // 2. Fetch fresh order details from server
    fetch(`/api/orders?number=${encodeURIComponent(orderNumber)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: Order | null) => {
        if (data && data.order_number) {
          setOrder(data);
          try {
            localStorage.setItem('ns_last_order', JSON.stringify(data));
          } catch {}
        }
      })
      .catch(() => {})
      .finally(() => {
        setIsLoading(false);
      });
  }, [orderNumber]);

  const brandName = settings.general?.brand_name || 'NS TechSphere';
  const currencySymbol = settings.general?.currency_symbol || '৳';

  return (
    <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 py-8 sm:py-12 space-y-8">
      {/* Success Hero Header */}
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto shadow-lg animate-in zoom-in-90 duration-300">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <div className="inline-flex items-center px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold uppercase tracking-wider">
          <span>{isBn ? 'অর্ডার সফলভাবে সম্পন্ন হয়েছে' : 'Order Successfully Placed'}</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-black text-foreground tracking-tight">
          {isBn ? 'আপনার অর্ডারের জন্য ধন্যবাদ!' : 'Thank You for Your Order!'}
        </h1>
        <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400">
          {isBn
            ? 'আমরা আপনার অর্ডারের তথ্য পেয়েছি এবং আমাদের টিম আপনার পার্সেল প্রস্তুত করছে। অর্ডারটি আমাদের সিস্টেমে সংরক্ষিত হয়েছে।'
            : 'We have received your order details and our fulfillment team is preparing your package. A confirmation has been registered in our system and synced live.'}
        </p>
        <div className="inline-block px-4 py-1.5 rounded-full bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 font-mono text-xs font-bold text-foreground">
          {isBn ? 'অর্ডার রেফারেন্স:' : 'Order Reference:'}{' '}
          <span className="text-emerald-600 dark:text-emerald-400">{orderNumber}</span>
        </div>
      </div>

      {/* Invoice Card */}
      {order ? (
        <div className="rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950/60 p-6 sm:p-10 space-y-8 shadow-sm">
          {/* Header of Invoice */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-neutral-200 dark:border-neutral-800 gap-4">
            <div className="flex items-center gap-3">
              <div className="relative w-12 h-12 rounded-full overflow-hidden shrink-0 shadow-sm ring-1 ring-amber-400/50 bg-white dark:bg-neutral-900 p-0.5">
                <Image
                  src="/images/logo.png"
                  alt="NS TechSphere"
                  width={48}
                  height={48}
                  className="w-full h-full object-cover rounded-full"
                  priority
                />
              </div>
              <div>
                <div className="font-extrabold text-lg text-foreground uppercase tracking-tight">
                  {brandName}
                </div>
                <div className="text-xs text-neutral-400">
                  {isBn
                    ? 'প্রযুক্তির বিশ্ব এক্সপ্লোর করুন।'
                    : settings.general?.tagline || 'Explore the World of Technology.'}
                </div>
                <div className="text-[11px] text-neutral-400 mt-0.5">
                  {order.created_at
                    ? new Date(order.created_at).toLocaleDateString(isBn ? 'bn-BD' : 'en-BD', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : new Date().toLocaleDateString()}
                </div>
              </div>
            </div>

            <div className="flex flex-col items-start sm:items-end gap-1.5">
              <span className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold uppercase tracking-wider">
                {isBn ? 'স্ট্যাটাস:' : 'Status:'}{' '}
                {((t[`status_${order.order_status}` as keyof typeof t] as string) ||
                  order.order_status?.toUpperCase() ||
                  'PENDING')}
              </span>
              <span className="text-xs text-neutral-400">
                {t.paymentMethod}:{' '}
                <strong className="text-foreground">
                  {order.payment_method === 'cod'
                    ? isBn
                      ? 'ক্যাশ অন ডেলিভারি (COD)'
                      : 'Cash on Delivery (COD)'
                    : order.payment_method?.toUpperCase()}
                </strong>
              </span>
            </div>
          </div>

          {/* Customer & Shipping Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs text-neutral-500">
            <div className="space-y-1">
              <span className="font-bold text-foreground uppercase tracking-wider text-[11px] block mb-1">
                {t.customerInformation}
              </span>
              <div className="font-semibold text-foreground text-sm">{order.customer_name}</div>
              <div className="flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-neutral-400" />
                <span className="font-mono">{order.customer_phone}</span>
              </div>
              {order.customer_email && <div>{order.customer_email}</div>}
            </div>

            <div className="space-y-1">
              <span className="font-bold text-foreground uppercase tracking-wider text-[11px] block mb-1">
                {isBn ? 'ডেলিভারি ঠিকানা' : 'Delivery Destination'}
              </span>
              <div className="flex items-start gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-neutral-400 mt-0.5 shrink-0" />
                <span className="text-foreground">
                  {[order.full_address, order.area, order.district, order.division]
                    .filter(Boolean)
                    .join(', ')}
                </span>
              </div>
              {order.order_notes && (
                <div className="text-[11px] text-neutral-400 italic mt-1">
                  {isBn ? 'নোট:' : 'Note:'} {order.order_notes}
                </div>
              )}
            </div>
          </div>

          {/* Order Items Table */}
          {order.items && order.items.length > 0 && (
            <div className="border border-neutral-200 dark:border-neutral-800 rounded-2xl overflow-hidden">
              <table className="w-full text-xs">
                <thead className="bg-neutral-50 dark:bg-neutral-900/60 border-b border-neutral-200 dark:border-neutral-800 text-neutral-500 font-semibold uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="py-3 px-4 text-left">{isBn ? 'পণ্যের বিবরণ' : 'Item Description'}</th>
                    <th className="py-3 px-4 text-center">{isBn ? 'একক মূল্য' : 'Unit Price'}</th>
                    <th className="py-3 px-4 text-center">{isBn ? 'পরিমাণ' : 'Qty'}</th>
                    <th className="py-3 px-4 text-right">{isBn ? 'মোট' : 'Total'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                  {order.items.map((item) => (
                    <tr key={item.id}>
                      <td className="py-3.5 px-4 font-medium text-foreground">
                        <div>{item.product_name}</div>
                        {item.variant_name && (
                          <div className="text-[11px] text-neutral-400">{item.variant_name}</div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-center text-neutral-500">
                        {formatPrice(item.unit_price, currencySymbol)}
                      </td>
                      <td className="py-3.5 px-4 text-center font-bold text-foreground">
                        {item.quantity}
                      </td>
                      <td className="py-3.5 px-4 text-right font-semibold text-foreground">
                        {formatPrice(item.total_price, currencySymbol)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Total Calculation */}
          <div className="flex justify-end">
            <div className="w-full max-w-xs space-y-2 text-xs text-neutral-500">
              <div className="flex justify-between">
                <span>{t.subtotal}:</span>
                <span className="font-semibold text-foreground">
                  {formatPrice(order.subtotal, currencySymbol)}
                </span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-foreground font-semibold">
                  <span>{t.discount}:</span>
                  <span>-{formatPrice(order.discount, currencySymbol)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>{t.deliveryFee}:</span>
                <span className="font-semibold text-foreground">
                  {formatPrice(order.shipping_charge, currencySymbol)}
                </span>
              </div>
              <div className="flex justify-between text-base font-black text-foreground pt-3 border-t border-neutral-200 dark:border-neutral-800">
                <span>{t.grandTotal}:</span>
                <span className="text-emerald-600 dark:text-emerald-400">
                  {formatPrice(order.grand_total, currencySymbol)}
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-between pt-6 border-t border-neutral-200 dark:border-neutral-800 gap-4">
            <Link
              href="/products"
              className="text-xs font-semibold text-neutral-500 hover:text-foreground transition-colors flex items-center gap-1.5"
            >
              <ArrowRight className="w-3.5 h-3.5 rotate-180" />
              <span>{t.continueShopping}</span>
            </Link>

            <div className="flex items-center gap-3">
              <Link
                href={`/track-order?number=${order.order_number}`}
                className="px-5 py-2.5 rounded-full bg-black text-white dark:bg-white dark:text-black text-xs font-bold hover:opacity-90 transition-all shadow-sm"
              >
                {isBn ? 'লাইভ অর্ডার ট্র্যাক করুন' : 'Track Order Live'}
              </Link>
            </div>
          </div>
        </div>
      ) : (
        /* Fallback Resilient Card (If direct lookup hasn't arrived, still shows positive confirmation) */
        <div className="rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950/60 p-6 sm:p-10 space-y-6 text-center max-w-xl mx-auto shadow-sm">
          <Package className="w-12 h-12 text-emerald-500 mx-auto" />
          <div className="space-y-2">
            <h2 className="text-lg font-bold text-foreground">
              {isBn ? 'অর্ডার সফলভাবে নিবন্ধিত হয়েছে' : 'Order Registered & Recorded'}
            </h2>
            <p className="text-xs text-neutral-400">
              {isBn
                ? 'আপনার অর্ডারটি আমাদের সিস্টেমে সংরক্ষিত হয়েছে। অর্ডার নম্বর ব্যবহার করে যেকোনো সময় লাইভ ডেলিভারি স্ট্যাটাস দেখতে পারবেন।'
                : 'Your order has been recorded into our system. You can monitor the live delivery progress anytime using your order reference.'}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-neutral-100 dark:bg-neutral-900 text-xs space-y-1">
            <div className="font-mono font-bold text-foreground">{orderNumber}</div>
            <div className="text-[11px] text-neutral-400">
              {isBn ? 'হোয়াটসঅ্যাপ হেল্পলাইন: 01642603236' : 'Helpline WhatsApp: 01642603236'}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              href={`/track-order?number=${orderNumber}`}
              className="w-full sm:w-auto px-6 py-2.5 rounded-full bg-black text-white dark:bg-white dark:text-black text-xs font-bold hover:opacity-90 transition-all"
            >
              {t.trackOrder}
            </Link>
            <Link
              href="/products"
              className="w-full sm:w-auto px-6 py-2.5 rounded-full border border-neutral-300 dark:border-neutral-700 text-xs font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors"
            >
              {isBn ? 'শপে ফিরে যান' : 'Back to Shop'}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
