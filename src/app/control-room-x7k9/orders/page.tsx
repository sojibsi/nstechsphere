'use client';

import React, { useState, useEffect } from 'react';
import { Order, OrderStatus, PaymentStatus } from '@/types';
import { formatPrice } from '@/lib/utils';
import {
  ShoppingBag,
  Search,
  Filter,
  CheckCircle2,
  Truck,
  Printer,
  ChevronDown,
  Eye,
  X,
  Phone,
  MapPin,
  FileSpreadsheet,
  RefreshCw,
  Trash2,
  ShieldBan,
  ShieldCheck,
} from 'lucide-react';

function normalizePhoneShort(raw: string): string {
  const digits = String(raw || '').replace(/[^0-9]/g, '');
  if (digits.startsWith('8801') && digits.length === 13) return `0${digits.slice(3)}`;
  if (digits.startsWith('1') && digits.length === 10) return `0${digits}`;
  return digits;
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncingSheet, setIsSyncingSheet] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isBulkProcessing, setIsBulkProcessing] = useState(false);
  const [blockedPhones, setBlockedPhones] = useState<string[]>([]);
  const [antiFraudMeta, setAntiFraudMeta] = useState<{
    cooldown_minutes?: number;
    max_pending_per_phone?: number;
  }>({});

  const loadOrders = () => {
    setIsLoading(true);
    Promise.all([
      fetch(`/api/orders?_t=${Date.now()}`, { cache: 'no-store' }).then((res) =>
        res.ok ? res.json() : []
      ),
      fetch(`/api/settings?_t=${Date.now()}`, { cache: 'no-store' }).then((res) =>
        res.ok ? res.json() : null
      ),
    ])
      .then(([ordersData, settingsData]) => {
        setOrders(Array.isArray(ordersData) ? ordersData : []);
        if (settingsData?.anti_fraud) {
          setBlockedPhones(
            Array.isArray(settingsData.anti_fraud.blocked_phones)
              ? settingsData.anti_fraud.blocked_phones
              : []
          );
          setAntiFraudMeta({
            cooldown_minutes: settingsData.anti_fraud.cooldown_minutes,
            max_pending_per_phone: settingsData.anti_fraud.max_pending_per_phone,
          });
        }
      })
      .finally(() => setIsLoading(false));
  };

  const handleToggleBlockPhone = async (rawPhone: string) => {
    const clean = normalizePhoneShort(rawPhone);
    if (!clean) return;
    const isAlreadyBlocked = blockedPhones.some((p) => normalizePhoneShort(p) === clean);
    const nextList = isAlreadyBlocked
      ? blockedPhones.filter((p) => normalizePhoneShort(p) !== clean)
      : [...blockedPhones, clean];

    const res = await fetch('/api/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        anti_fraud: {
          ...antiFraudMeta,
          blocked_phones: nextList,
        },
      }),
    });
    if (res.ok) {
      setBlockedPhones(nextList);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleUpdateStatus = async (orderId: string, newStatus: OrderStatus) => {
    await fetch(`/api/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ order_status: newStatus }),
    });
    loadOrders();
    if (selectedOrder && selectedOrder.id === orderId) {
      setSelectedOrder({ ...selectedOrder, order_status: newStatus });
    }
  };

  const handleUpdatePayment = async (orderId: string, newStatus: PaymentStatus) => {
    await fetch(`/api/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ payment_status: newStatus }),
    });
    loadOrders();
    if (selectedOrder && selectedOrder.id === orderId) {
      setSelectedOrder({ ...selectedOrder, payment_status: newStatus });
    }
  };

  const handleUpdateTracking = async (orderId: string, trackingNumber: string) => {
    await fetch(`/api/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tracking_number: trackingNumber }),
    });
    loadOrders();
  };

  const handleSyncOrderToSheet = async (orderId: string) => {
    setIsSyncingSheet(true);
    try {
      const res = await fetch('/api/admin/google-sheets/sync-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId }),
      });
      const data = await res.json();
      if (data.success) {
        alert(data.message || 'Order synced successfully to Google Sheet!');
      } else {
        alert(data.message || 'Failed to sync order. Check your webhook settings.');
      }
    } catch {
      alert('Error communicating with Google Sheets service.');
    } finally {
      setIsSyncingSheet(false);
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    if (!confirm('Are you sure you want to permanently delete this order?')) return;
    await fetch(`/api/orders/${orderId}`, { method: 'DELETE' });
    setSelectedIds((prev) => prev.filter((id) => id !== orderId));
    if (selectedOrder && selectedOrder.id === orderId) {
      setSelectedOrder(null);
    }
    loadOrders();
  };

  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectAll = (filteredIds: string[]) => {
    if (selectedIds.length === filteredIds.length && filteredIds.length > 0) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredIds);
    }
  };

  const handleBulkStatus = async (status: OrderStatus) => {
    if (selectedIds.length === 0) return;
    setIsBulkProcessing(true);
    try {
      await fetch('/api/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update',
          ids: selectedIds,
          updates: { order_status: status },
        }),
      });
      setSelectedIds([]);
      loadOrders();
    } finally {
      setIsBulkProcessing(false);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (
      !confirm(
        `Are you sure you want to permanently delete ${selectedIds.length} selected order(s)?`
      )
    ) {
      return;
    }
    setIsBulkProcessing(true);
    try {
      await fetch('/api/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'delete',
          ids: selectedIds,
        }),
      });
      setSelectedIds([]);
      loadOrders();
    } finally {
      setIsBulkProcessing(false);
    }
  };

  const handleBulkSyncToSheet = async () => {
    if (selectedIds.length === 0) return;
    setIsBulkProcessing(true);
    let successCount = 0;
    try {
      for (const orderId of selectedIds) {
        try {
          const res = await fetch('/api/admin/google-sheets/sync-order', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ orderId }),
          });
          const data = await res.json();
          if (data.success) successCount++;
        } catch {}
      }
      alert(`Synced ${successCount} of ${selectedIds.length} orders to Google Sheet.`);
    } finally {
      setIsBulkProcessing(false);
    }
  };

  const filtered = orders.filter((o) => {
    const matchesSearch =
      o.order_number.toLowerCase().includes(search.toLowerCase()) ||
      o.customer_name.toLowerCase().includes(search.toLowerCase()) ||
      o.customer_phone.includes(search);
    const matchesStatus = statusFilter === 'all' || o.order_status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-200 dark:border-neutral-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-foreground tracking-tight">
            Order Fulfillment & Management
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            Process customer orders, update tracking numbers, and manage invoices.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 rounded-xl px-3 py-2 text-foreground outline-none cursor-pointer"
          >
            <option value="all">All Statuses ({orders.length})</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Search & Active Selection Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 p-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 max-w-sm w-full">
          <Search className="w-4 h-4 text-neutral-400 ml-2 shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order #, phone, or name..."
            className="text-xs bg-transparent text-foreground outline-none w-full"
          />
        </div>

        {selectedIds.length > 0 && (
          <div className="flex items-center gap-2 text-xs text-neutral-500 font-medium">
            <span>{selectedIds.length} of {filtered.length} selected</span>
            <button
              onClick={() => setSelectedIds([])}
              className="text-[11px] underline hover:text-foreground ml-1"
            >
              Clear
            </button>
          </div>
        )}
      </div>

      {/* Floating Bulk Actions Bar */}
      {selectedIds.length > 0 && (
        <div className="sticky top-20 z-30 p-3 sm:px-5 sm:py-3.5 rounded-2xl bg-black/90 dark:bg-white/95 text-white dark:text-black backdrop-blur-md shadow-2xl flex flex-wrap items-center justify-between gap-3 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-center gap-2 text-xs font-bold">
            <span className="w-6 h-6 rounded-full bg-white/20 dark:bg-black/10 flex items-center justify-center text-[11px]">
              {selectedIds.length}
            </span>
            <span>Orders Selected</span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              disabled={isBulkProcessing}
              onClick={() => handleBulkStatus('confirmed')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 dark:bg-black/10 hover:bg-white/20 dark:hover:bg-black/20 text-xs font-semibold transition-colors disabled:opacity-50"
              title="Confirm all selected orders"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-blue-400 dark:text-blue-600" />
              <span>Confirm</span>
            </button>

            <button
              disabled={isBulkProcessing}
              onClick={() => handleBulkStatus('delivered')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 dark:bg-black/10 hover:bg-white/20 dark:hover:bg-black/20 text-xs font-semibold transition-colors disabled:opacity-50"
              title="Mark all selected orders as delivered"
            >
              <Truck className="w-3.5 h-3.5 text-emerald-400 dark:text-emerald-600" />
              <span>Delivered</span>
            </button>

            <button
              disabled={isBulkProcessing}
              onClick={() => handleBulkStatus('cancelled')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 dark:bg-black/10 hover:bg-white/20 dark:hover:bg-black/20 text-xs font-semibold transition-colors disabled:opacity-50"
              title="Cancel all selected orders"
            >
              <X className="w-3.5 h-3.5 text-amber-400 dark:text-amber-600" />
              <span>Cancel</span>
            </button>

            <button
              disabled={isBulkProcessing}
              onClick={handleBulkSyncToSheet}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 dark:bg-emerald-500/10 dark:text-emerald-700 hover:bg-emerald-500/30 text-xs font-semibold transition-colors disabled:opacity-50"
              title="Sync selected orders to Google Sheet"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Sync Sheet</span>
            </button>

            <button
              disabled={isBulkProcessing}
              onClick={handleBulkDelete}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-500/20 text-red-300 dark:bg-red-500/10 dark:text-red-600 hover:bg-red-500/30 text-xs font-bold transition-colors disabled:opacity-50"
              title="Permanently delete all selected orders"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete ({selectedIds.length})</span>
            </button>

            <button
              onClick={() => setSelectedIds([])}
              className="p-1.5 rounded-xl hover:bg-white/10 dark:hover:bg-black/10 text-neutral-400 hover:text-white dark:hover:text-black transition-colors"
              title="Deselect All"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Orders Table */}
      <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-neutral-50 dark:bg-neutral-900/60 border-b border-neutral-200 dark:border-neutral-800 text-neutral-500 font-semibold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-4 w-10 text-center">
                  <input
                    type="checkbox"
                    aria-label="Select all orders"
                    checked={filtered.length > 0 && selectedIds.length === filtered.length}
                    onChange={() => handleSelectAll(filtered.map((o) => o.id))}
                    className="w-4 h-4 rounded border-neutral-300 dark:border-neutral-700 text-black dark:text-white cursor-pointer accent-black dark:accent-white"
                  />
                </th>
                <th className="py-3 px-4">Order Ref</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Total (BDT)</th>
                <th className="py-3 px-4">Payment</th>
                <th className="py-3 px-4">Fulfillment</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {filtered.map((order) => {
                const isSelected = selectedIds.includes(order.id);

                return (
                  <tr
                    key={order.id}
                    className={`transition-colors ${
                      isSelected
                        ? 'bg-neutral-100/70 dark:bg-neutral-900/60'
                        : 'hover:bg-neutral-50/50 dark:hover:bg-neutral-900/30'
                    }`}
                  >
                    <td className="py-3.5 px-4 text-center">
                      <input
                        type="checkbox"
                        aria-label={`Select order ${order.order_number}`}
                        checked={isSelected}
                        onChange={() => handleToggleSelect(order.id)}
                        className="w-4 h-4 rounded border-neutral-300 dark:border-neutral-700 text-black dark:text-white cursor-pointer accent-black dark:accent-white"
                      />
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-foreground">
                      {order.order_number}
                    </td>
                    <td className="py-3.5 px-4 text-neutral-400 text-[11px]">
                      {new Date(order.created_at).toLocaleDateString('en-BD', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-foreground">{order.customer_name}</div>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-[11px] text-neutral-400 font-mono">
                          {order.customer_phone}
                        </span>
                        {blockedPhones.some(
                          (p) => normalizePhoneShort(p) === normalizePhoneShort(order.customer_phone)
                        ) ? (
                          <button
                            type="button"
                            onClick={() => handleToggleBlockPhone(order.customer_phone)}
                            title="Unblock this phone number"
                            className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300 text-[9.5px] font-bold hover:opacity-80"
                          >
                            <ShieldCheck className="w-2.5 h-2.5" />
                            <span>Blocked</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleToggleBlockPhone(order.customer_phone)}
                            title="Block fake-order phone number permanently"
                            className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded border border-neutral-200 dark:border-neutral-800 text-neutral-400 hover:border-red-400 hover:text-red-600 text-[9.5px] font-bold transition-colors"
                          >
                            <ShieldBan className="w-2.5 h-2.5" />
                            <span>Block</span>
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-foreground">
                      {formatPrice(order.grand_total)}
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        value={order.payment_status}
                        onChange={(e) => handleUpdatePayment(order.id, e.target.value as PaymentStatus)}
                        className="text-[11px] font-bold uppercase rounded-md border border-neutral-200 dark:border-neutral-800 bg-background px-2 py-1 outline-none"
                      >
                        <option value="unpaid">Unpaid</option>
                        <option value="paid">Paid</option>
                        <option value="refunded">Refunded</option>
                      </select>
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        value={order.order_status}
                        onChange={(e) => handleUpdateStatus(order.id, e.target.value as OrderStatus)}
                        className="text-[11px] font-bold uppercase rounded-md border border-neutral-200 dark:border-neutral-800 bg-background px-2 py-1 outline-none"
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="processing">Processing</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-1.5">
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-700 text-xs font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors"
                        title="View Order Details"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View</span>
                      </button>
                      <button
                        onClick={() => handleDeleteOrder(order.id)}
                        className="p-1.5 text-neutral-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors"
                        title="Delete Order"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Details Modal / Drawer */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto liquid-glass-elevated border border-neutral-300 dark:border-neutral-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-200 dark:border-neutral-800">
              <div>
                <span className="text-[10px] font-mono text-neutral-400 font-bold uppercase">
                  Order Details
                </span>
                <h2 className="text-base font-black text-foreground font-mono">
                  {selectedOrder.order_number}
                </h2>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="p-1 text-neutral-400 hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Customer & Shipping info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-neutral-500">
              <div className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-background space-y-1">
                <span className="font-bold text-foreground block text-[11px] uppercase tracking-wider mb-1">
                  Customer Info
                </span>
                <div className="font-semibold text-foreground">{selectedOrder.customer_name}</div>
                <div>{selectedOrder.customer_phone}</div>
                {selectedOrder.customer_email && <div>{selectedOrder.customer_email}</div>}
              </div>

              <div className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-background space-y-1">
                <span className="font-bold text-foreground block text-[11px] uppercase tracking-wider mb-1">
                  Delivery Destination
                </span>
                <div className="text-foreground leading-normal">
                  {selectedOrder.full_address}, {selectedOrder.area}, {selectedOrder.district}
                </div>
                {selectedOrder.order_notes && (
                  <div className="text-[11px] text-neutral-400 italic mt-1">
                    Note: {selectedOrder.order_notes}
                  </div>
                )}
              </div>
            </div>

            {/* Tracking Input */}
            <div className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-background space-y-2">
              <label className="text-xs font-semibold text-neutral-500 block">
                Consignment / Tracking Number:
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  defaultValue={selectedOrder.tracking_number || ''}
                  id="trackingInput"
                  placeholder="e.g. TRK-DH-84912"
                  className="flex-1 text-xs px-3 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none font-mono"
                />
                <button
                  onClick={() => {
                    const el = document.getElementById('trackingInput') as HTMLInputElement;
                    if (el) handleUpdateTracking(selectedOrder.id, el.value);
                  }}
                  className="px-4 py-2 rounded-lg bg-black text-white dark:bg-white dark:text-black text-xs font-bold uppercase tracking-wider hover:opacity-90"
                >
                  Save
                </button>
              </div>
            </div>

            {/* Items */}
            <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl overflow-hidden">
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
                  {selectedOrder.items.map((item) => (
                    <tr key={item.id}>
                      <td className="py-3 px-4 font-semibold text-foreground">
                        <div>{item.product_name}</div>
                        {item.variant_name && (
                          <div className="text-[11px] text-neutral-400 font-normal">
                            {item.variant_name}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center">{formatPrice(item.unit_price)}</td>
                      <td className="py-3 px-4 text-center font-bold">{item.quantity}</td>
                      <td className="py-3 px-4 text-right font-bold">
                        {formatPrice(item.total_price)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Totals */}
            <div className="flex justify-between items-center text-xs font-bold pt-2 border-t border-neutral-200 dark:border-neutral-800 text-foreground">
              <span>Grand Total:</span>
              <span className="text-base font-black">{formatPrice(selectedOrder.grand_total)}</span>
            </div>

            {/* Action Bar (Google Sheets Sync + Delete) */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-neutral-200 dark:border-neutral-800">
              <button
                type="button"
                onClick={() => handleDeleteOrder(selectedOrder.id)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-red-500/30 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 text-xs font-bold transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Order</span>
              </button>

              <button
                type="button"
                onClick={() => handleSyncOrderToSheet(selectedOrder.id)}
                disabled={isSyncingSheet}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-bold hover:bg-emerald-500/20 active:scale-95 transition-all disabled:opacity-50"
              >
                {isSyncingSheet ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Syncing to Sheet...</span>
                  </>
                ) : (
                  <>
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                    <span>Sync to Google Sheet</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
