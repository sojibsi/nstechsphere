'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Order, OrderStatus, PaymentMethod, PaymentStatus, Product } from '@/types';
import { formatPrice } from '@/lib/utils';
import { BangladeshLocationSelector } from '@/components/checkout/BangladeshLocationSelector';
import {
  X,
  Pencil,
  Save,
  Plus,
  Minus,
  Trash2,
  FileSpreadsheet,
  RefreshCw,
  ShieldBan,
  ShieldCheck,
  User,
  MapPin,
  Package,
  Receipt,
  CheckCircle2,
  AlertCircle,
  Search,
  RotateCcw,
} from 'lucide-react';

interface EditableItem {
  id: string;
  product_id: string;
  variant_id?: string;
  product_name: string;
  variant_name: string;
  sku: string;
  unit_price: number;
  quantity: number;
  image_url?: string;
}

interface OrderDetailModalProps {
  order: Order;
  initialEditMode?: boolean;
  isSyncingSheet: boolean;
  isBlocked: boolean;
  onClose: () => void;
  onSaved: (updatedOrder: Order) => void;
  onDelete: (orderId: string) => void;
  onSyncSheet: (orderId: string) => void;
  onToggleBlockPhone: (phone: string) => void;
  onUpdateTracking: (orderId: string, trackingNumber: string) => Promise<void>;
}

const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cod: 'Cash on Delivery',
  bkash: 'bKash',
  nagad: 'Nagad',
  sslcommerz: 'SSLCommerz',
};

function buildEditableItems(order: Order): EditableItem[] {
  return (order.items || []).map((item, idx) => ({
    id: item.id || `oi-edit-${idx}`,
    product_id: item.product_id || 'custom-item',
    variant_id: item.variant_id,
    product_name: item.product_name || '',
    variant_name: item.variant_name || '',
    sku: item.sku || 'CUSTOM',
    unit_price: Number(item.unit_price) || 0,
    quantity: Math.max(1, Number(item.quantity) || 1),
    image_url: item.image_url,
  }));
}

export function OrderDetailModal({
  order,
  initialEditMode = false,
  isSyncingSheet,
  isBlocked,
  onClose,
  onSaved,
  onDelete,
  onSyncSheet,
  onToggleBlockPhone,
  onUpdateTracking,
}: OrderDetailModalProps) {
  const [isEditing, setIsEditing] = useState(initialEditMode);
  const [isSaving, setIsSaving] = useState(false);
  const [isSavingTracking, setIsSavingTracking] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Quick tracking input in View Mode
  const [quickTracking, setQuickTracking] = useState(order.tracking_number || '');

  // Editable form state
  const [customerName, setCustomerName] = useState(order.customer_name || '');
  const [customerPhone, setCustomerPhone] = useState(order.customer_phone || '');
  const [customerEmail, setCustomerEmail] = useState(order.customer_email || '');
  const [division, setDivision] = useState(order.division || '');
  const [district, setDistrict] = useState(order.district || '');
  const [area, setArea] = useState(order.area || '');
  const [fullAddress, setFullAddress] = useState(order.full_address || '');
  const [orderNotes, setOrderNotes] = useState(order.order_notes || '');
  const [internalNotes, setInternalNotes] = useState(order.internal_notes || '');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(order.payment_method || 'cod');
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>(order.payment_status || 'unpaid');
  const [orderStatus, setOrderStatus] = useState<OrderStatus>(order.order_status || 'pending');
  const [trackingNumber, setTrackingNumber] = useState(order.tracking_number || '');
  const [shippingCharge, setShippingCharge] = useState<number>(Number(order.shipping_charge) || 0);
  const [discount, setDiscount] = useState<number>(Number(order.discount) || 0);
  const [items, setItems] = useState<EditableItem[]>(() => buildEditableItems(order));

  // Product catalog picker for adding products to an existing order
  const [showProductPicker, setShowProductPicker] = useState(false);
  const [catalogProducts, setCatalogProducts] = useState<Product[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(false);
  const [productQuery, setProductQuery] = useState('');

  // Sync form state whenever the selected order changes
  const resetFormFromOrder = (src: Order) => {
    setCustomerName(src.customer_name || '');
    setCustomerPhone(src.customer_phone || '');
    setCustomerEmail(src.customer_email || '');
    setDivision(src.division || '');
    setDistrict(src.district || '');
    setArea(src.area || '');
    setFullAddress(src.full_address || '');
    setOrderNotes(src.order_notes || '');
    setInternalNotes(src.internal_notes || '');
    setPaymentMethod(src.payment_method || 'cod');
    setPaymentStatus(src.payment_status || 'unpaid');
    setOrderStatus(src.order_status || 'pending');
    setTrackingNumber(src.tracking_number || '');
    setQuickTracking(src.tracking_number || '');
    setShippingCharge(Number(src.shipping_charge) || 0);
    setDiscount(Number(src.discount) || 0);
    setItems(buildEditableItems(src));
  };

  useEffect(() => {
    resetFormFromOrder(order);
    setIsEditing(initialEditMode);
    setFeedback(null);
    setShowProductPicker(false);
  }, [order.id, initialEditMode]);

  // Lazy load store catalog only when admin opens the product picker
  useEffect(() => {
    if (!showProductPicker || catalogProducts.length > 0) return;
    setIsLoadingProducts(true);
    fetch(`/api/products?_t=${Date.now()}`, { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        setCatalogProducts(Array.isArray(data) ? data : []);
      })
      .finally(() => setIsLoadingProducts(false));
  }, [showProductPicker, catalogProducts.length]);

  const filteredCatalog = useMemo(() => {
    const q = productQuery.trim().toLowerCase();
    if (!q) return catalogProducts.slice(0, 20);
    return catalogProducts
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.sku || '').toLowerCase().includes(q) ||
          (p.name_bn || '').toLowerCase().includes(q)
      )
      .slice(0, 20);
  }, [catalogProducts, productQuery]);

  // Live totals calculation
  const liveSubtotal = useMemo(() => {
    return (
      Math.round(
        items.reduce((sum, item) => {
          const price = Math.max(0, Number(item.unit_price) || 0);
          const qty = Math.max(1, Math.floor(Number(item.quantity) || 1));
          return sum + price * qty;
        }, 0) * 100
      ) / 100
    );
  }, [items]);

  const liveGrandTotal = useMemo(() => {
    const ship = Math.max(0, Number(shippingCharge) || 0);
    const disc = Math.max(0, Number(discount) || 0);
    return Math.max(0, Math.round((liveSubtotal - disc + ship) * 100) / 100);
  }, [liveSubtotal, discount, shippingCharge]);

  const handleUpdateItem = (index: number, patch: Partial<EditableItem>) => {
    setItems((prev) => prev.map((it, idx) => (idx === index ? { ...it, ...patch } : it)));
  };

  const handleRemoveItem = (index: number) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleAddCatalogProduct = (product: Product) => {
    const unitPrice = Number(product.sale_price ?? product.regular_price) || 0;
    const newItem: EditableItem = {
      id: `oi-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      product_id: product.id,
      product_name: product.name,
      variant_name: '',
      sku: product.sku || 'ITEM',
      unit_price: unitPrice,
      quantity: 1,
      image_url: product.images?.[0]?.image_url,
    };
    setItems((prev) => [...prev, newItem]);
    setShowProductPicker(false);
    setProductQuery('');
  };

  const handleAddCustomItem = () => {
    setItems((prev) => [
      ...prev,
      {
        id: `oi-custom-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        product_id: 'custom-item',
        product_name: '',
        variant_name: '',
        sku: 'CUSTOM',
        unit_price: 0,
        quantity: 1,
      },
    ]);
  };

  const handleQuickTrackingSave = async () => {
    setIsSavingTracking(true);
    setFeedback(null);
    try {
      await onUpdateTracking(order.id, quickTracking.trim());
      setFeedback({ type: 'success', message: 'Tracking number updated.' });
    } catch {
      setFeedback({ type: 'error', message: 'Failed to save tracking number.' });
    } finally {
      setIsSavingTracking(false);
    }
  };

  const handleSaveOrderEdits = async () => {
    setFeedback(null);

    if (customerName.trim().length < 2) {
      setFeedback({ type: 'error', message: 'Customer name must be at least 2 characters.' });
      return;
    }
    if (customerPhone.trim().length < 6) {
      setFeedback({ type: 'error', message: 'Please provide a valid customer phone number.' });
      return;
    }
    if (fullAddress.trim().length < 3) {
      setFeedback({ type: 'error', message: 'Full street address is required.' });
      return;
    }
    if (items.length === 0) {
      setFeedback({ type: 'error', message: 'Order must contain at least one item.' });
      return;
    }
    const hasEmptyName = items.some((it) => it.product_name.trim().length === 0);
    if (hasEmptyName) {
      setFeedback({ type: 'error', message: 'Every order item must have a product name.' });
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        customer_name: customerName.trim(),
        customer_phone: customerPhone.trim(),
        customer_email: customerEmail.trim(),
        division: division.trim() || order.division || 'Dhaka',
        district: district.trim() || order.district || 'Dhaka',
        area: area.trim() || order.area || 'Dhaka',
        full_address: fullAddress.trim(),
        order_notes: orderNotes.trim(),
        internal_notes: internalNotes.trim(),
        payment_method: paymentMethod,
        payment_status: paymentStatus,
        order_status: orderStatus,
        tracking_number: trackingNumber.trim(),
        shipping_charge: Math.max(0, Number(shippingCharge) || 0),
        discount: Math.max(0, Number(discount) || 0),
        items: items.map((it) => ({
          id: it.id,
          product_id: it.product_id,
          variant_id: it.variant_id,
          product_name: it.product_name.trim(),
          variant_name: it.variant_name.trim() || undefined,
          sku: it.sku.trim() || 'CUSTOM',
          unit_price: Math.max(0, Number(it.unit_price) || 0),
          quantity: Math.max(1, Math.floor(Number(it.quantity) || 1)),
          image_url: it.image_url,
        })),
      };

      const res = await fetch(`/api/orders/${order.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', message: data?.error || 'Failed to update order.' });
        return;
      }

      onSaved(data as Order);
      resetFormFromOrder(data as Order);
      setIsEditing(false);
      setFeedback({
        type: 'success',
        message: 'Order customer details and pricing saved successfully.',
      });
    } catch {
      setFeedback({ type: 'error', message: 'Network error while saving order changes.' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelEdit = () => {
    resetFormFromOrder(order);
    setIsEditing(false);
    setFeedback(null);
    setShowProductPicker(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-black/65 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-3xl max-h-[92vh] flex flex-col liquid-glass-elevated border border-neutral-300 dark:border-neutral-800 rounded-3xl shadow-2xl overflow-hidden">
        {/* Sticky Modal Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 sm:px-7 py-4 border-b border-neutral-200 dark:border-neutral-800 bg-white/80 dark:bg-neutral-950/85 backdrop-blur-md shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono text-neutral-400 font-bold uppercase tracking-wider">
                {isEditing ? 'Edit Order Details & Pricing' : 'Order Details'}
              </span>
              {order.updated_at && (
                <span className="px-1.5 py-0.5 rounded bg-neutral-100 dark:bg-neutral-900 text-[9.5px] font-semibold text-neutral-500">
                  Edited{' '}
                  {new Date(order.updated_at).toLocaleDateString('en-BD', {
                    month: 'short',
                    day: 'numeric',
                  })}
                </span>
              )}
            </div>
            <h2 className="text-base sm:text-lg font-black text-foreground font-mono">
              {order.order_number}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {!isEditing ? (
              <button
                type="button"
                onClick={() => {
                  resetFormFromOrder(order);
                  setFeedback(null);
                  setIsEditing(true);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-black text-white dark:bg-white dark:text-black text-xs font-bold hover:opacity-90 active:scale-95 transition-all"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit Order</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  disabled={isSaving}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 text-xs font-semibold text-foreground hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors disabled:opacity-50"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Cancel</span>
                </button>
                <button
                  type="button"
                  onClick={handleSaveOrderEdits}
                  disabled={isSaving}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-black text-white dark:bg-white dark:text-black text-xs font-bold hover:opacity-90 active:scale-95 transition-all disabled:opacity-50"
                >
                  {isSaving ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-3.5 h-3.5" />
                      <span>Save Changes</span>
                    </>
                  )}
                </button>
              </>
            )}

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-neutral-400 hover:text-foreground hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-5 space-y-5">
          {/* Feedback Banner */}
          {feedback && (
            <div
              className={`flex items-center gap-2 px-4 py-3 rounded-xl text-xs font-semibold border ${
                feedback.type === 'success'
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                  : 'bg-red-500/10 border-red-500/30 text-red-700 dark:text-red-300'
              }`}
            >
              {feedback.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{feedback.message}</span>
            </div>
          )}

          {!isEditing ? (
            /* ================= VIEW MODE ================= */
            <>
              {/* Quick Meta Badges */}
              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                <span className="px-2.5 py-1 rounded-lg bg-neutral-100 dark:bg-neutral-900 font-bold uppercase text-foreground">
                  Status: {order.order_status}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-neutral-100 dark:bg-neutral-900 font-bold uppercase text-foreground">
                  Payment: {order.payment_status} ({PAYMENT_METHOD_LABELS[order.payment_method] || order.payment_method})
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-neutral-100 dark:bg-neutral-900 text-neutral-500 font-medium">
                  Placed:{' '}
                  {new Date(order.created_at).toLocaleString('en-BD', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>

              {/* Customer & Shipping Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-neutral-500">
                <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-background space-y-1.5">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-foreground text-[11px] uppercase tracking-wider flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5" />
                      Customer Info
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleBlockPhone(order.customer_phone)}
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold transition-colors ${
                        isBlocked
                          ? 'bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300'
                          : 'border border-neutral-200 dark:border-neutral-800 text-neutral-500 hover:border-red-400 hover:text-red-600'
                      }`}
                    >
                      {isBlocked ? (
                        <>
                          <ShieldCheck className="w-3 h-3" />
                          <span>Blocked</span>
                        </>
                      ) : (
                        <>
                          <ShieldBan className="w-3 h-3" />
                          <span>Block Phone</span>
                        </>
                      )}
                    </button>
                  </div>
                  <div className="font-bold text-foreground text-sm">{order.customer_name}</div>
                  <div className="font-mono text-foreground">{order.customer_phone}</div>
                  {order.customer_email && <div>{order.customer_email}</div>}
                  {order.client_ip && (
                    <div className="text-[10.5px] text-neutral-400 font-mono pt-1">
                      IP: {order.client_ip}
                    </div>
                  )}
                </div>

                <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-background space-y-1.5">
                  <span className="font-bold text-foreground text-[11px] uppercase tracking-wider flex items-center gap-1.5 mb-1">
                    <MapPin className="w-3.5 h-3.5" />
                    Delivery Destination
                  </span>
                  <div className="text-foreground font-medium leading-relaxed">
                    {order.full_address}
                  </div>
                  <div className="text-[11px] text-neutral-500">
                    {[order.area, order.district, order.division].filter(Boolean).join(', ')}
                  </div>
                  {order.order_notes && (
                    <div className="text-[11px] text-neutral-500 bg-neutral-100 dark:bg-neutral-900 rounded-lg px-2.5 py-1.5 mt-1">
                      <span className="font-bold text-foreground">Customer Note:</span> {order.order_notes}
                    </div>
                  )}
                  {order.internal_notes && (
                    <div className="text-[11px] text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/20 rounded-lg px-2.5 py-1.5 mt-1">
                      <span className="font-bold">Admin Note:</span> {order.internal_notes}
                    </div>
                  )}
                </div>
              </div>

              {/* Tracking Input */}
              <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-background space-y-2">
                <label className="text-xs font-bold text-neutral-500 block">
                  Consignment / Tracking Number
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={quickTracking}
                    onChange={(e) => setQuickTracking(e.target.value)}
                    placeholder="e.g. TRK-DH-84912"
                    className="flex-1 text-xs px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none font-mono"
                  />
                  <button
                    type="button"
                    onClick={handleQuickTrackingSave}
                    disabled={isSavingTracking}
                    className="px-4 py-2 rounded-xl bg-black text-white dark:bg-white dark:text-black text-xs font-bold uppercase tracking-wider hover:opacity-90 disabled:opacity-50"
                  >
                    {isSavingTracking ? 'Saving...' : 'Save'}
                  </button>
                </div>
              </div>

              {/* Items Table */}
              <div className="border border-neutral-200 dark:border-neutral-800 rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead className="bg-neutral-50 dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800 text-[10px] uppercase font-semibold text-neutral-500">
                      <tr>
                        <th className="py-2.5 px-4 text-left">Item</th>
                        <th className="py-2.5 px-4 text-center">Unit Price</th>
                        <th className="py-2.5 px-4 text-center">Qty</th>
                        <th className="py-2.5 px-4 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                      {order.items.map((item) => (
                        <tr key={item.id}>
                          <td className="py-3 px-4 font-semibold text-foreground">
                            <div className="flex items-center gap-3">
                              {item.image_url && (
                                <img
                                  src={item.image_url}
                                  alt={item.product_name}
                                  className="w-9 h-9 rounded-lg object-cover border border-neutral-200 dark:border-neutral-800 shrink-0"
                                />
                              )}
                              <div>
                                <div>{item.product_name}</div>
                                {item.variant_name && (
                                  <div className="text-[11px] text-neutral-400 font-normal">
                                    {item.variant_name}
                                  </div>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-center font-mono">
                            {formatPrice(item.unit_price)}
                          </td>
                          <td className="py-3 px-4 text-center font-bold">{item.quantity}</td>
                          <td className="py-3 px-4 text-right font-bold font-mono">
                            {formatPrice(item.total_price)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Price Breakdown */}
              <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/40 space-y-2 text-xs">
                <div className="flex justify-between text-neutral-500">
                  <span>Items Subtotal</span>
                  <span className="font-semibold font-mono text-foreground">
                    {formatPrice(order.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-neutral-500">
                  <span>Delivery Charge</span>
                  <span className="font-semibold font-mono text-foreground">
                    {order.shipping_charge === 0 ? 'FREE (৳0)' : formatPrice(order.shipping_charge)}
                  </span>
                </div>
                {order.discount > 0 && (
                  <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                    <span>Discount</span>
                    <span className="font-semibold font-mono">-{formatPrice(order.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between items-center pt-2.5 border-t border-neutral-200 dark:border-neutral-800 text-foreground">
                  <span className="font-bold text-sm">Grand Total</span>
                  <span className="text-lg font-black font-mono">
                    {formatPrice(order.grand_total)}
                  </span>
                </div>
              </div>
            </>
          ) : (
            /* ================= EDIT MODE ================= */
            <div className="space-y-5">
              {/* Section 1: Customer & Payment Info */}
              <div className="p-4 sm:p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-background space-y-4">
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-foreground">
                  <User className="w-4 h-4" />
                  <span>Customer & Payment Details</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="text-[11px] font-bold text-neutral-500 block mb-1">
                      Customer Name *
                    </label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full text-xs px-3 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none focus:border-black dark:focus:border-white"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-neutral-500 block mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="text"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="w-full text-xs px-3 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground font-mono outline-none focus:border-black dark:focus:border-white"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-neutral-500 block mb-1">
                      Email (Optional)
                    </label>
                    <input
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="customer@email.com"
                      className="w-full text-xs px-3 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none focus:border-black dark:focus:border-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5">
                  <div>
                    <label className="text-[11px] font-bold text-neutral-500 block mb-1">
                      Payment Method
                    </label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                      className="w-full text-xs px-3 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none"
                    >
                      <option value="cod">Cash on Delivery</option>
                      <option value="bkash">bKash</option>
                      <option value="nagad">Nagad</option>
                      <option value="sslcommerz">SSLCommerz</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-neutral-500 block mb-1">
                      Payment Status
                    </label>
                    <select
                      value={paymentStatus}
                      onChange={(e) => setPaymentStatus(e.target.value as PaymentStatus)}
                      className="w-full text-xs px-3 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none"
                    >
                      <option value="unpaid">Unpaid</option>
                      <option value="pending">Pending</option>
                      <option value="paid">Paid</option>
                      <option value="failed">Failed</option>
                      <option value="refunded">Refunded</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-neutral-500 block mb-1">
                      Order Status
                    </label>
                    <select
                      value={orderStatus}
                      onChange={(e) => setOrderStatus(e.target.value as OrderStatus)}
                      className="w-full text-xs px-3 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none"
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="processing">Processing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                      <option value="returned">Returned</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-neutral-500 block mb-1">
                      Tracking Number
                    </label>
                    <input
                      type="text"
                      value={trackingNumber}
                      onChange={(e) => setTrackingNumber(e.target.value)}
                      placeholder="TRK-..."
                      className="w-full text-xs px-3 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground font-mono outline-none focus:border-black dark:focus:border-white"
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Delivery Address & Notes */}
              <div className="p-4 sm:p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-background space-y-4">
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-foreground">
                  <MapPin className="w-4 h-4" />
                  <span>Delivery Address & Notes</span>
                </div>

                <BangladeshLocationSelector
                  division={division}
                  district={district}
                  thana={area}
                  isBn={false}
                  onDivisionChange={setDivision}
                  onDistrictChange={setDistrict}
                  onThanaChange={setArea}
                />

                <div>
                  <label className="text-[11px] font-bold text-neutral-500 block mb-1">
                    Full Street Address *
                  </label>
                  <textarea
                    rows={2}
                    value={fullAddress}
                    onChange={(e) => setFullAddress(e.target.value)}
                    placeholder="House, Road, Block, Landmark..."
                    className="w-full text-xs px-3 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none focus:border-black dark:focus:border-white resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="text-[11px] font-bold text-neutral-500 block mb-1">
                      Customer Delivery Note
                    </label>
                    <input
                      type="text"
                      value={orderNotes}
                      onChange={(e) => setOrderNotes(e.target.value)}
                      placeholder="Delivery instructions from customer"
                      className="w-full text-xs px-3 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none focus:border-black dark:focus:border-white"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-neutral-500 block mb-1">
                      Admin Internal Note (Private)
                    </label>
                    <input
                      type="text"
                      value={internalNotes}
                      onChange={(e) => setInternalNotes(e.target.value)}
                      placeholder="Only visible to admins"
                      className="w-full text-xs px-3 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none focus:border-black dark:focus:border-white"
                    />
                  </div>
                </div>
              </div>

              {/* Section 3: Order Items & Pricing */}
              <div className="p-4 sm:p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-background space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-foreground">
                    <Package className="w-4 h-4" />
                    <span>Order Items & Unit Prices ({items.length})</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowProductPicker((prev) => !prev)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-black text-white dark:bg-white dark:text-black text-[11px] font-bold hover:opacity-90 transition-opacity"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Product</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleAddCustomItem}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-700 text-[11px] font-bold text-foreground hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Custom Item</span>
                    </button>
                  </div>
                </div>

                {/* Catalog Product Picker */}
                {showProductPicker && (
                  <div className="p-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900/60 space-y-2.5">
                    <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-background">
                      <Search className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                      <input
                        type="text"
                        value={productQuery}
                        onChange={(e) => setProductQuery(e.target.value)}
                        placeholder="Search store products by name or SKU..."
                        className="w-full text-xs bg-transparent text-foreground outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowProductPicker(false)}
                        className="text-neutral-400 hover:text-foreground"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="max-h-48 overflow-y-auto divide-y divide-neutral-200 dark:divide-neutral-800 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-background">
                      {isLoadingProducts ? (
                        <div className="p-3 text-center text-xs text-neutral-400">
                          Loading catalog...
                        </div>
                      ) : filteredCatalog.length === 0 ? (
                        <div className="p-3 text-center text-xs text-neutral-400">
                          No matching products found.
                        </div>
                      ) : (
                        filteredCatalog.map((prod) => (
                          <button
                            key={prod.id}
                            type="button"
                            onClick={() => handleAddCatalogProduct(prod)}
                            className="w-full flex items-center justify-between gap-3 px-3 py-2 text-left hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              {prod.images?.[0]?.image_url && (
                                <img
                                  src={prod.images[0].image_url}
                                  alt={prod.name}
                                  className="w-8 h-8 rounded object-cover shrink-0 border border-neutral-200 dark:border-neutral-800"
                                />
                              )}
                              <div className="min-w-0">
                                <div className="text-xs font-semibold text-foreground truncate">
                                  {prod.name}
                                </div>
                                <div className="text-[10px] text-neutral-400 font-mono">
                                  SKU: {prod.sku}
                                </div>
                              </div>
                            </div>
                            <span className="text-xs font-bold font-mono text-foreground shrink-0">
                              {formatPrice(prod.sale_price ?? prod.regular_price)}
                            </span>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {/* Editable Item Rows */}
                <div className="space-y-3">
                  {items.map((item, idx) => {
                    const lineTotal =
                      Math.round(
                        Math.max(0, Number(item.unit_price) || 0) *
                          Math.max(1, Math.floor(Number(item.quantity) || 1)) *
                          100
                      ) / 100;

                    return (
                      <div
                        key={item.id}
                        className="p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/60 dark:bg-neutral-900/30 space-y-3"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
                          <div className="sm:col-span-5">
                            <label className="text-[10px] font-bold uppercase text-neutral-400 block mb-1">
                              Product Name *
                            </label>
                            <input
                              type="text"
                              value={item.product_name}
                              onChange={(e) =>
                                handleUpdateItem(idx, { product_name: e.target.value })
                              }
                              placeholder="Product name"
                              className="w-full text-xs px-2.5 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none focus:border-black dark:focus:border-white"
                            />
                          </div>

                          <div className="sm:col-span-3">
                            <label className="text-[10px] font-bold uppercase text-neutral-400 block mb-1">
                              Variant (Optional)
                            </label>
                            <input
                              type="text"
                              value={item.variant_name}
                              onChange={(e) =>
                                handleUpdateItem(idx, { variant_name: e.target.value })
                              }
                              placeholder="Color / Size"
                              className="w-full text-xs px-2.5 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none focus:border-black dark:focus:border-white"
                            />
                          </div>

                          <div className="sm:col-span-2">
                            <label className="text-[10px] font-bold uppercase text-neutral-400 block mb-1">
                              Unit Price (৳)
                            </label>
                            <input
                              type="number"
                              min={0}
                              step="1"
                              value={item.unit_price}
                              onChange={(e) =>
                                handleUpdateItem(idx, {
                                  unit_price: Math.max(0, Number(e.target.value) || 0),
                                })
                              }
                              className="w-full text-xs px-2.5 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-background text-foreground font-mono font-bold outline-none focus:border-black dark:focus:border-white"
                            />
                          </div>

                          <div className="sm:col-span-2">
                            <label className="text-[10px] font-bold uppercase text-neutral-400 block mb-1">
                              Qty
                            </label>
                            <div className="flex items-center border border-neutral-300 dark:border-neutral-700 rounded-lg bg-background overflow-hidden">
                              <button
                                type="button"
                                onClick={() =>
                                  handleUpdateItem(idx, {
                                    quantity: Math.max(1, item.quantity - 1),
                                  })
                                }
                                className="px-2 py-2 text-neutral-500 hover:text-foreground hover:bg-neutral-100 dark:hover:bg-neutral-900"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <input
                                type="number"
                                min={1}
                                value={item.quantity}
                                onChange={(e) =>
                                  handleUpdateItem(idx, {
                                    quantity: Math.max(1, parseInt(e.target.value, 10) || 1),
                                  })
                                }
                                className="w-full text-center text-xs font-bold font-mono bg-transparent text-foreground outline-none py-1.5"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  handleUpdateItem(idx, { quantity: item.quantity + 1 })
                                }
                                className="px-2 py-2 text-neutral-500 hover:text-foreground hover:bg-neutral-100 dark:hover:bg-neutral-900"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-1.5 border-t border-neutral-200/70 dark:border-neutral-800/70 text-[11px]">
                          <span className="text-neutral-500 font-mono">
                            Line Total:{' '}
                            <strong className="text-foreground">{formatPrice(lineTotal)}</strong>
                          </span>

                          <button
                            type="button"
                            onClick={() => handleRemoveItem(idx)}
                            disabled={items.length <= 1}
                            className="inline-flex items-center gap-1 text-red-500 hover:text-red-600 font-semibold disabled:opacity-30 disabled:cursor-not-allowed"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Section 4: Delivery Charge, Discount & Live Grand Total */}
              <div className="p-4 sm:p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/40 space-y-4">
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-foreground">
                  <Receipt className="w-4 h-4" />
                  <span>Price Summary & Adjustments</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-neutral-500 block">
                      Delivery Charge (৳)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step="1"
                      value={shippingCharge}
                      onChange={(e) => setShippingCharge(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full text-xs px-3 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground font-mono font-bold outline-none focus:border-black dark:focus:border-white"
                    />
                    <div className="flex items-center gap-1.5 pt-0.5">
                      {[
                        { label: 'Free ৳0', value: 0 },
                        { label: 'Dhaka ৳70', value: 70 },
                        { label: 'Outside ৳130', value: 130 },
                      ].map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => setShippingCharge(preset.value)}
                          className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition-colors ${
                            shippingCharge === preset.value
                              ? 'bg-black text-white dark:bg-white dark:text-black border-black dark:border-white'
                              : 'border-neutral-300 dark:border-neutral-700 text-neutral-500 hover:text-foreground'
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-neutral-500 block">
                      Discount Amount (৳)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step="1"
                      value={discount}
                      onChange={(e) => setDiscount(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full text-xs px-3 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground font-mono font-bold outline-none focus:border-black dark:focus:border-white"
                    />
                    <p className="text-[10px] text-neutral-400">
                      Deducted directly from items subtotal before delivery charge.
                    </p>
                  </div>
                </div>

                {/* Live Calculated Breakdown */}
                <div className="pt-3 border-t border-neutral-200 dark:border-neutral-800 space-y-1.5 text-xs">
                  <div className="flex justify-between text-neutral-500">
                    <span>Items Subtotal</span>
                    <span className="font-mono font-semibold text-foreground">
                      {formatPrice(liveSubtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-neutral-500">
                    <span>Delivery Charge</span>
                    <span className="font-mono font-semibold text-foreground">
                      {shippingCharge === 0 ? 'FREE (৳0)' : `+${formatPrice(shippingCharge)}`}
                    </span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                      <span>Discount</span>
                      <span className="font-mono font-semibold">-{formatPrice(discount)}</span>
                    </div>
                  )}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-neutral-200 dark:border-neutral-800">
                    <span className="text-sm font-black text-foreground">Updated Grand Total</span>
                    <div className="flex items-center gap-2">
                      {liveGrandTotal !== order.grand_total && (
                        <span className="text-[11px] font-mono text-neutral-400 line-through">
                          {formatPrice(order.grand_total)}
                        </span>
                      )}
                      <span className="text-lg font-black font-mono text-foreground">
                        {formatPrice(liveGrandTotal)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Footer Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 sm:px-7 py-3.5 border-t border-neutral-200 dark:border-neutral-800 bg-white/80 dark:bg-neutral-950/85 backdrop-blur-md shrink-0">
          {!isEditing ? (
            <>
              <button
                type="button"
                onClick={() => onDelete(order.id)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-red-500/30 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 text-xs font-bold transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Order</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onSyncSheet(order.id)}
                  disabled={isSyncingSheet}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-bold hover:bg-emerald-500/20 active:scale-95 transition-all disabled:opacity-50"
                >
                  {isSyncingSheet ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Syncing...</span>
                    </>
                  ) : (
                    <>
                      <FileSpreadsheet className="w-3.5 h-3.5" />
                      <span>Sync to Sheet</span>
                    </>
                  )}
                </button>
              </div>
            </>
          ) : (
            <>
              <span className="text-[11px] text-neutral-500 font-medium">
                Changes update invoice, customer history, and tracking instantly.
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  disabled={isSaving}
                  className="px-4 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 text-xs font-semibold text-foreground hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveOrderEdits}
                  disabled={isSaving}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-black text-white dark:bg-white dark:text-black text-xs font-bold hover:opacity-90 active:scale-95 transition-all disabled:opacity-50"
                >
                  {isSaving ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-3.5 h-3.5" />
                      <span>Save Changes</span>
                    </>
                  )}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
