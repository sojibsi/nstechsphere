'use client';

import React, { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CustomerActivityItem, Order, PublicCustomer, Review } from '@/types';
import { formatPrice } from '@/lib/utils';
import {
  Users,
  Activity,
  ShoppingBag,
  DollarSign,
  Search,
  RefreshCw,
  Eye,
  X,
  Mail,
  Phone,
  MapPin,
  Clock,
  Globe,
  ShieldBan,
  ShieldCheck,
  Trash2,
  Star,
  Package,
  MessageSquare,
  History,
  Loader2,
} from 'lucide-react';

interface AdminCustomerRow extends PublicCustomer {
  order_count: number;
  total_spent: number;
  review_count: number;
  activity_count: number;
}

interface CustomerDetailPayload {
  customer: AdminCustomerRow;
  orders: Order[];
  reviews: (Review & { product_name?: string; product_slug?: string })[];
  activity_history: CustomerActivityItem[];
}

function AdminCustomersContent() {
  const searchParams = useSearchParams();
  const inspectParam = searchParams.get('inspect');

  const [customers, setCustomers] = useState<AdminCustomerRow[]>([]);
  const [activeNowCount, setActiveNowCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'online' | 'offline' | 'suspended'>('all');

  // Detail Modal State
  const [selectedId, setSelectedId] = useState<string | null>(inspectParam);
  const [detailData, setDetailData] = useState<CustomerDetailPayload | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailTab, setDetailTab] = useState<'orders' | 'reviews' | 'activity'>('orders');
  const [mutating, setMutating] = useState(false);

  const fetchCustomers = useCallback(async (silent = false) => {
    if (!silent) setIsRefreshing(true);
    try {
      const res = await fetch('/api/admin/customers', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      setCustomers(Array.isArray(data.customers) ? data.customers : []);
      setActiveNowCount(Number(data.activeNowCount || 0));
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchCustomers(true);
    const interval = setInterval(() => fetchCustomers(true), 15_000);
    return () => clearInterval(interval);
  }, [fetchCustomers]);

  const loadCustomerDetails = useCallback(async (id: string) => {
    setSelectedId(id);
    setDetailLoading(true);
    setDetailTab('orders');
    try {
      const res = await fetch(`/api/admin/customers/${id}`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setDetailData(data);
      } else {
        setDetailData(null);
      }
    } finally {
      setDetailLoading(false);
    }
  }, []);

  useEffect(() => {
    if (inspectParam) {
      loadCustomerDetails(inspectParam);
    }
  }, [inspectParam, loadCustomerDetails]);

  const handleToggleSuspend = async (cust: PublicCustomer) => {
    const nextStatus = cust.status === 'suspended' ? 'active' : 'suspended';
    setMutating(true);
    try {
      const res = await fetch(`/api/admin/customers/${cust.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        await fetchCustomers(true);
        await loadCustomerDetails(cust.id);
      }
    } finally {
      setMutating(false);
    }
  };

  const handleDeleteCustomer = async (cust: PublicCustomer) => {
    if (!window.confirm(`Permanently delete customer "${cust.full_name}" (${cust.email})?`)) {
      return;
    }
    setMutating(true);
    try {
      const res = await fetch(`/api/admin/customers/${cust.id}`, { method: 'DELETE' });
      if (res.ok) {
        setSelectedId(null);
        setDetailData(null);
        await fetchCustomers(true);
      }
    } finally {
      setMutating(false);
    }
  };

  const filteredCustomers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return customers.filter((c) => {
      if (statusFilter === 'online' && !c.is_online) return false;
      if (statusFilter === 'offline' && (c.is_online || c.status === 'suspended')) return false;
      if (statusFilter === 'suspended' && c.status !== 'suspended') return false;
      if (!q) return true;
      return (
        c.full_name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        (c.last_page || '').toLowerCase().includes(q)
      );
    });
  }, [customers, searchQuery, statusFilter]);

  const customersWithOrders = useMemo(
    () => customers.filter((c) => c.order_count > 0).length,
    [customers]
  );

  const totalCustomerSpend = useMemo(
    () => customers.reduce((sum, c) => sum + (c.total_spent || 0), 0),
    [customers]
  );

  const formatDate = (iso?: string) => {
    if (!iso) return 'N/A';
    try {
      return new Date(iso).toLocaleString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return iso;
    }
  };

  const formatRelative = (iso?: string) => {
    if (!iso) return 'Never';
    const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
    if (diffSec < 60) return `${diffSec}s ago`;
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h ago`;
    return `${Math.floor(diffHr / 24)}d ago`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-neutral-200 dark:border-neutral-800">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-900 text-xs font-bold text-emerald-700 dark:text-emerald-300 mb-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Live Presence Monitor • Auto-refreshing every 15s</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">
            Registered Customers & Live Users
          </h1>
          <p className="text-sm text-neutral-400 mt-1">
            Monitor signed-up customer profiles, see who is actively browsing right now, and inspect full order, review, and activity histories.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchCustomers(false)}
          disabled={isRefreshing}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-black text-white dark:bg-white dark:text-black text-xs font-bold uppercase tracking-wider hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          <span>Refresh Live</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-neutral-400">
            <span>Total Registered</span>
            <Users className="w-4 h-4 text-foreground" />
          </div>
          <div className="text-3xl font-black text-foreground">{customers.length}</div>
          <div className="text-xs text-neutral-400">All customer accounts</div>
        </div>

        <div className="p-5 rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/20 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            <span>Active Online Now</span>
            <Activity className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500" />
            </span>
            <span className="text-3xl font-black text-emerald-700 dark:text-emerald-300">
              {activeNowCount}
            </span>
          </div>
          <div className="text-xs text-emerald-700/80 dark:text-emerald-400/80">
            Currently active on website
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-neutral-400">
            <span>Buying Customers</span>
            <ShoppingBag className="w-4 h-4 text-foreground" />
          </div>
          <div className="text-3xl font-black text-foreground">{customersWithOrders}</div>
          <div className="text-xs text-neutral-400">Placed at least 1 order</div>
        </div>

        <div className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-neutral-400">
            <span>Total Member Spend</span>
            <DollarSign className="w-4 h-4 text-foreground" />
          </div>
          <div className="text-3xl font-black text-foreground">
            {formatPrice(totalCustomerSpend)}
          </div>
          <div className="text-xs text-neutral-400">Confirmed registered orders</div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'all', label: `All (${customers.length})` },
            { id: 'online', label: `Active Now (${activeNowCount})` },
            {
              id: 'offline',
              label: `Offline (${customers.filter((c) => !c.is_online && c.status !== 'suspended').length})`,
            },
            {
              id: 'suspended',
              label: `Suspended (${customers.filter((c) => c.status === 'suspended').length})`,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id as any)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
                statusFilter === tab.id
                  ? 'bg-black text-white dark:bg-white dark:text-black'
                  : 'bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-300 hover:border-black dark:hover:border-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, email, phone..."
            className="w-full h-10 pl-10 pr-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs text-foreground outline-none focus:border-black dark:focus:border-white"
          />
        </div>
      </div>

      {/* Customers Table */}
      <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 overflow-hidden shadow-subtle">
        {isLoading ? (
          <div className="py-16 flex items-center justify-center gap-2 text-xs text-neutral-400">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Loading registered customers...</span>
          </div>
        ) : filteredCustomers.length === 0 ? (
          <div className="py-16 text-center space-y-2">
            <Users className="w-10 h-10 mx-auto text-neutral-300" />
            <div className="text-sm font-bold text-foreground">No customers match this filter</div>
            <p className="text-xs text-neutral-400">
              When visitors sign up on the storefront, their accounts and live presence appear here immediately.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-neutral-50 dark:bg-neutral-900/60 border-b border-neutral-200 dark:border-neutral-800 text-neutral-500 font-semibold uppercase tracking-wider text-xs">
                <tr>
                  <th className="py-3.5 px-5">Customer</th>
                  <th className="py-3.5 px-5">Contact</th>
                  <th className="py-3.5 px-5">Live Status & Page</th>
                  <th className="py-3.5 px-5">Orders / Reviews</th>
                  <th className="py-3.5 px-5">Joined</th>
                  <th className="py-3.5 px-5 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                {filteredCustomers.map((c) => (
                  <tr
                    key={c.id}
                    className="hover:bg-neutral-50/70 dark:hover:bg-neutral-900/40 transition-colors"
                  >
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-3">
                        <div className="relative w-10 h-10 rounded-full bg-black text-white dark:bg-white dark:text-black flex items-center justify-center text-xs font-black uppercase shrink-0">
                          <div className="w-full h-full rounded-full overflow-hidden flex items-center justify-center">
                            {c.avatar_url ? (
                              <img
                                src={c.avatar_url}
                                alt={c.full_name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span>{(c.first_name?.[0] || 'U') + (c.last_name?.[0] || '')}</span>
                            )}
                          </div>
                          {c.is_online && (
                            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-neutral-950" />
                          )}
                        </div>
                        <div>
                          <div className="font-bold text-foreground flex items-center gap-2">
                            <span>{c.full_name}</span>
                            {c.status === 'suspended' && (
                              <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300 text-[10px] font-bold uppercase">
                                Suspended
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] font-mono text-neutral-400">{c.id}</div>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-5">
                      <div className="text-xs font-semibold text-foreground">{c.email}</div>
                      <div className="text-xs text-neutral-500 font-mono">{c.phone}</div>
                    </td>

                    <td className="py-4 px-5">
                      {c.is_online ? (
                        <div className="space-y-1">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-[11px] font-extrabold">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            Active Now
                          </span>
                          <div className="text-[11px] font-mono text-neutral-500">
                            On: <strong className="text-foreground">{c.last_page || '/'}</strong>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-0.5">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-neutral-100 dark:bg-neutral-900 text-neutral-500 text-[11px] font-bold">
                            <span className="w-2 h-2 rounded-full bg-neutral-400" />
                            Offline
                          </span>
                          <div className="text-[11px] text-neutral-400">
                            Last active: {formatRelative(c.last_active_at || c.last_login_at)}
                          </div>
                        </div>
                      )}
                    </td>

                    <td className="py-4 px-5">
                      <div className="text-xs font-bold text-foreground">
                        {c.order_count} orders • {formatPrice(c.total_spent)}
                      </div>
                      <div className="text-[11px] text-neutral-500">
                        {c.review_count} reviews • {c.activity_count} activities
                      </div>
                    </td>

                    <td className="py-4 px-5 text-xs text-neutral-500">
                      {formatDate(c.created_at)}
                    </td>

                    <td className="py-4 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => loadCustomerDetails(c.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-black text-white dark:bg-white dark:text-black text-xs font-bold hover:opacity-85 transition-opacity"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View Details</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CUSTOMER DETAILS MODAL */}
      {selectedId && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          onClick={() => {
            setSelectedId(null);
            setDetailData(null);
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl max-h-[88vh] overflow-y-auto rounded-[28px] bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 shadow-2xl p-5 sm:p-7 space-y-6"
          >
            {detailLoading || !detailData ? (
              <div className="py-20 flex flex-col items-center justify-center gap-3 text-neutral-400">
                <Loader2 className="w-6 h-6 animate-spin" />
                <span className="text-xs font-bold">Loading full customer dossier...</span>
              </div>
            ) : (
              <>
                {/* Modal Top Header */}
                <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-neutral-200 dark:border-neutral-800">
                  <div className="flex items-center gap-3.5">
                    <div className="relative w-14 h-14 rounded-2xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center text-lg font-black uppercase">
                      <div className="w-full h-full rounded-2xl overflow-hidden flex items-center justify-center">
                        {detailData.customer.avatar_url ? (
                          <img
                            src={detailData.customer.avatar_url}
                            alt={detailData.customer.full_name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span>
                            {(detailData.customer.first_name?.[0] || 'U') +
                              (detailData.customer.last_name?.[0] || '')}
                          </span>
                        )}
                      </div>
                      {detailData.customer.is_online && (
                        <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-neutral-950" />
                      )}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-xl font-black text-foreground">
                          {detailData.customer.full_name}
                        </h2>
                        {detailData.customer.is_online ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            Active Now
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full bg-neutral-100 dark:bg-neutral-900 text-neutral-500 text-[11px] font-bold">
                            Offline
                          </span>
                        )}
                        {detailData.customer.status === 'suspended' && (
                          <span className="px-2.5 py-0.5 rounded-full bg-red-100 text-red-700 text-[11px] font-bold uppercase">
                            Suspended
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-neutral-400 font-mono mt-0.5">
                        ID: {detailData.customer.id}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={mutating}
                      onClick={() => handleToggleSuspend(detailData.customer)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors ${
                        detailData.customer.status === 'suspended'
                          ? 'border-emerald-300 text-emerald-700 hover:bg-emerald-50'
                          : 'border-amber-300 text-amber-700 hover:bg-amber-50'
                      }`}
                    >
                      {detailData.customer.status === 'suspended' ? (
                        <>
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>Activate</span>
                        </>
                      ) : (
                        <>
                          <ShieldBan className="w-3.5 h-3.5" />
                          <span>Suspend</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      disabled={mutating}
                      onClick={() => handleDeleteCustomer(detailData.customer)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-bold transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedId(null);
                        setDetailData(null);
                      }}
                      className="p-2 rounded-xl bg-neutral-100 dark:bg-neutral-900 text-neutral-600 hover:text-foreground"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Full Profile Metadata Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                  <div className="p-3.5 rounded-2xl bg-neutral-50 dark:bg-neutral-900/60 border border-neutral-200/70 dark:border-neutral-800 space-y-1">
                    <div className="text-[10px] font-bold uppercase text-neutral-400 flex items-center gap-1">
                      <Mail className="w-3 h-3" /> Email Address
                    </div>
                    <div className="font-bold text-foreground break-all">{detailData.customer.email}</div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-neutral-50 dark:bg-neutral-900/60 border border-neutral-200/70 dark:border-neutral-800 space-y-1">
                    <div className="text-[10px] font-bold uppercase text-neutral-400 flex items-center gap-1">
                      <Phone className="w-3 h-3" /> Phone Number
                    </div>
                    <div className="font-bold font-mono text-foreground">{detailData.customer.phone}</div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-neutral-50 dark:bg-neutral-900/60 border border-neutral-200/70 dark:border-neutral-800 space-y-1">
                    <div className="text-[10px] font-bold uppercase text-neutral-400 flex items-center gap-1">
                      <Globe className="w-3 h-3" /> Current / Last Page
                    </div>
                    <div className="font-bold font-mono text-foreground truncate">
                      {detailData.customer.last_page || '/'}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-neutral-50 dark:bg-neutral-900/60 border border-neutral-200/70 dark:border-neutral-800 space-y-1">
                    <div className="text-[10px] font-bold uppercase text-neutral-400 flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> Delivery Address
                    </div>
                    <div className="font-semibold text-foreground">
                      {[detailData.customer.address, detailData.customer.city]
                        .filter(Boolean)
                        .join(', ') || 'Not provided yet'}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-neutral-50 dark:bg-neutral-900/60 border border-neutral-200/70 dark:border-neutral-800 space-y-1">
                    <div className="text-[10px] font-bold uppercase text-neutral-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> Last Active / Login
                    </div>
                    <div className="font-semibold text-foreground">
                      {formatDate(detailData.customer.last_active_at || detailData.customer.last_login_at)}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-neutral-50 dark:bg-neutral-900/60 border border-neutral-200/70 dark:border-neutral-800 space-y-1">
                    <div className="text-[10px] font-bold uppercase text-neutral-400 flex items-center gap-1">
                      <DollarSign className="w-3 h-3" /> Lifetime Value
                    </div>
                    <div className="font-black text-foreground">
                      {formatPrice(detailData.customer.total_spent)} ({detailData.orders.length} orders)
                    </div>
                  </div>
                </div>

                {/* History Sub-Tabs */}
                <div className="flex flex-wrap items-center gap-2 border-b border-neutral-200 dark:border-neutral-800 pb-3">
                  {[
                    { id: 'orders' as const, label: `Orders (${detailData.orders.length})`, icon: Package },
                    { id: 'reviews' as const, label: `Reviews (${detailData.reviews.length})`, icon: MessageSquare },
                    { id: 'activity' as const, label: `Activity Log (${detailData.activity_history.length})`, icon: History },
                  ].map((t) => {
                    const Icon = t.icon;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setDetailTab(t.id)}
                        className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
                          detailTab === t.id
                            ? 'bg-black text-white dark:bg-white dark:text-black'
                            : 'bg-neutral-100 dark:bg-neutral-900 text-neutral-600 dark:text-neutral-300'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{t.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Detail Tab Content */}
                {detailTab === 'orders' && (
                  <div className="space-y-3">
                    {detailData.orders.length === 0 ? (
                      <div className="text-xs text-neutral-400 py-6 text-center">
                        This customer has not placed any orders yet.
                      </div>
                    ) : (
                      detailData.orders.map((order) => (
                        <div
                          key={order.id}
                          className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 space-y-2"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="font-mono font-bold text-xs text-foreground">
                              #{order.order_number}
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="px-2.5 py-0.5 rounded-full bg-neutral-100 dark:bg-neutral-900 text-[10px] font-bold uppercase">
                                {order.order_status}
                              </span>
                              <span className="font-black text-xs text-foreground">
                                {formatPrice(order.grand_total)}
                              </span>
                            </div>
                          </div>
                          <div className="text-[11px] text-neutral-500">
                            {formatDate(order.created_at)} • {order.items?.length || 0} item(s) •{' '}
                            {order.full_address}, {order.area}, {order.district}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {detailTab === 'reviews' && (
                  <div className="space-y-3">
                    {detailData.reviews.length === 0 ? (
                      <div className="text-xs text-neutral-400 py-6 text-center">
                        This customer has not posted any product reviews yet.
                      </div>
                    ) : (
                      detailData.reviews.map((rev) => (
                        <div
                          key={rev.id}
                          className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            {rev.product_slug ? (
                              <Link
                                href={`/products/${rev.product_slug}`}
                                target="_blank"
                                className="text-xs font-bold text-foreground hover:underline"
                              >
                                {rev.product_name || 'Product'}
                              </Link>
                            ) : (
                              <span className="text-xs font-bold text-foreground">
                                {rev.product_name || 'Product'}
                              </span>
                            )}
                            <div className="flex items-center gap-0.5">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star
                                  key={i}
                                  className={`w-3 h-3 ${
                                    i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-neutral-300'
                                  }`}
                                />
                              ))}
                            </div>
                          </div>
                          <p className="text-xs text-neutral-600 dark:text-neutral-300">{rev.comment}</p>
                          <div className="text-[10px] text-neutral-400">{formatDate(rev.created_at)}</div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {detailTab === 'activity' && (
                  <div className="space-y-2">
                    {detailData.activity_history.length === 0 ? (
                      <div className="text-xs text-neutral-400 py-6 text-center">
                        No activity events recorded.
                      </div>
                    ) : (
                      detailData.activity_history.map((act) => (
                        <div
                          key={act.id}
                          className="flex items-center justify-between gap-3 p-3 rounded-xl bg-neutral-50 dark:bg-neutral-900/60 border border-neutral-100 dark:border-neutral-800 text-xs"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="px-2 py-0.5 rounded bg-black text-white dark:bg-white dark:text-black text-[10px] font-bold uppercase shrink-0">
                              {act.action}
                            </span>
                            <span className="font-semibold text-foreground truncate">{act.detail}</span>
                          </div>
                          <span className="text-[11px] text-neutral-400 whitespace-nowrap shrink-0">
                            {formatDate(act.created_at)}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminCustomersPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 flex justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-neutral-400" />
        </div>
      }
    >
      <AdminCustomersContent />
    </Suspense>
  );
}
