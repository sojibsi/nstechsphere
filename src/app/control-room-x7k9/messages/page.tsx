'use client';

import React, { useState, useEffect } from 'react';
import { SupportMessage, SupportMessageStatus } from '@/types';
import {
  Mail,
  Search,
  Trash2,
  Phone,
  MessageCircle,
  CheckCircle2,
  Clock,
  CircleDot,
  RefreshCw,
} from 'lucide-react';

export default function AdminSupportMessagesPage() {
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | SupportMessageStatus>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isBulkProcessing, setIsBulkProcessing] = useState(false);
  const [busyIds, setBusyIds] = useState<string[]>([]);

  const loadMessages = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/messages?_t=${Date.now()}`, { cache: 'no-store' });
      const data = res.ok ? await res.json() : [];
      setMessages(Array.isArray(data) ? data : []);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadMessages();
  }, []);

  const handleUpdateStatus = async (id: string, status: SupportMessageStatus) => {
    if (busyIds.includes(id)) return;
    setBusyIds((prev) => [...prev, id]);
    try {
      const res = await fetch(`/api/messages/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        const updated = await res.json();
        setMessages((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
      }
    } finally {
      setBusyIds((prev) => prev.filter((item) => item !== id));
    }
  };

  const handleDelete = async (id: string) => {
    if (busyIds.includes(id)) return;
    if (!confirm('Are you sure you want to permanently delete this support message?')) return;
    setBusyIds((prev) => [...prev, id]);
    try {
      const res = await fetch(`/api/messages/${id}`, { method: 'DELETE', cache: 'no-store' });
      if (!res.ok) {
        alert('Failed to delete message. Please try again.');
        return;
      }
      const data = await res.json();
      setSelectedIds((prev) => prev.filter((item) => item !== id));
      if (Array.isArray(data?.messages)) {
        setMessages(data.messages);
      } else {
        setMessages((prev) => prev.filter((m) => m.id !== id));
      }
    } finally {
      setBusyIds((prev) => prev.filter((item) => item !== id));
    }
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

  const handleBulkStatus = async (status: SupportMessageStatus) => {
    if (selectedIds.length === 0 || isBulkProcessing) return;
    setIsBulkProcessing(true);
    try {
      const res = await fetch('/api/messages', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update',
          ids: selectedIds,
          updates: { status },
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setSelectedIds([]);
        if (Array.isArray(data?.messages)) {
          setMessages(data.messages);
        } else {
          await loadMessages();
        }
      }
    } finally {
      setIsBulkProcessing(false);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0 || isBulkProcessing) return;
    if (
      !confirm(
        `Are you sure you want to permanently delete ${selectedIds.length} selected message(s)?`
      )
    ) {
      return;
    }
    setIsBulkProcessing(true);
    try {
      const res = await fetch('/api/messages', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'delete',
          ids: selectedIds,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setSelectedIds([]);
        if (Array.isArray(data?.messages)) {
          setMessages(data.messages);
        } else {
          await loadMessages();
        }
      }
    } finally {
      setIsBulkProcessing(false);
    }
  };

  const buildWhatsappReplyUrl = (msg: SupportMessage) => {
    let digits = (msg.customer_phone || '').replace(/[^0-9]/g, '');
    if (digits.startsWith('01')) digits = `88${digits}`;
    if (!digits.startsWith('880') && digits.length === 10) digits = `880${digits}`;
    const replyText = `Assalamu Alaikum ${msg.customer_name}, thank you for contacting NS TechSphere regarding "${msg.subject}" (Ref: ${msg.ticket_number}). `;
    return `https://wa.me/${digits}?text=${encodeURIComponent(replyText)}`;
  };

  const filtered = messages.filter((m) => {
    const q = search.toLowerCase().trim();
    const matchesSearch =
      !q ||
      m.customer_name.toLowerCase().includes(q) ||
      m.customer_phone.toLowerCase().includes(q) ||
      (m.customer_email || '').toLowerCase().includes(q) ||
      m.ticket_number.toLowerCase().includes(q) ||
      (m.order_number || '').toLowerCase().includes(q) ||
      m.subject.toLowerCase().includes(q) ||
      m.message.toLowerCase().includes(q);

    const matchesStatus = statusFilter === 'all' || m.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const unreadCount = messages.filter((m) => m.status === 'unread').length;
  const inProgressCount = messages.filter((m) => m.status === 'in_progress').length;
  const resolvedCount = messages.filter((m) => m.status === 'resolved').length;
  const isAllSelected =
    filtered.length > 0 && filtered.every((m) => selectedIds.includes(m.id));

  const getStatusBadge = (status: SupportMessageStatus) => {
    if (status === 'resolved') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
          <CheckCircle2 className="w-3 h-3" />
          <span>Resolved</span>
        </span>
      );
    }
    if (status === 'in_progress') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
          <Clock className="w-3 h-3" />
          <span>In Progress</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800">
        <CircleDot className="w-3 h-3" />
        <span>Unread</span>
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-200 dark:border-neutral-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-foreground tracking-tight flex items-center gap-2">
            <span>Customer Support Messages</span>
            {unreadCount > 0 && (
              <span className="px-2.5 py-0.5 rounded-full bg-blue-600 text-white text-xs font-bold">
                {unreadCount} New
              </span>
            )}
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            View, reply via WhatsApp, track status, and manage all inquiries submitted from Contact Us.
          </p>
        </div>

        <button
          onClick={loadMessages}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 text-xs font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Inbox</span>
        </button>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950">
          <div className="text-[11px] font-semibold text-neutral-400 uppercase">Total Tickets</div>
          <div className="text-2xl font-black text-foreground mt-1">{messages.length}</div>
        </div>
        <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950">
          <div className="text-[11px] font-semibold text-blue-500 uppercase">Unread</div>
          <div className="text-2xl font-black text-foreground mt-1">{unreadCount}</div>
        </div>
        <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950">
          <div className="text-[11px] font-semibold text-amber-500 uppercase">In Progress</div>
          <div className="text-2xl font-black text-foreground mt-1">{inProgressCount}</div>
        </div>
        <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950">
          <div className="text-[11px] font-semibold text-emerald-500 uppercase">Resolved</div>
          <div className="text-2xl font-black text-foreground mt-1">{resolvedCount}</div>
        </div>
      </div>

      {/* Search & Status Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="flex items-center gap-2 p-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 max-w-sm w-full">
            <Search className="w-4 h-4 text-neutral-400 ml-2 shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, phone, ticket #, message..."
              className="text-xs bg-transparent text-foreground outline-none w-full"
            />
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs">
            {(['all', 'unread', 'in_progress', 'resolved'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1 rounded-lg font-semibold capitalize transition-colors ${
                  statusFilter === tab
                    ? 'bg-black text-white dark:bg-white dark:text-black'
                    : 'text-neutral-500 hover:text-foreground'
                }`}
              >
                {tab.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        {filtered.length > 0 && (
          <label className="flex items-center gap-2 text-xs font-semibold text-neutral-500 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isAllSelected}
              onChange={() => handleSelectAll(filtered.map((m) => m.id))}
              className="w-4 h-4 rounded accent-black dark:accent-white cursor-pointer"
            />
            <span>Select All ({filtered.length})</span>
          </label>
        )}
      </div>

      {/* Floating Bulk Actions Bar */}
      {selectedIds.length > 0 && (
        <div className="sticky top-20 z-30 p-3 sm:px-5 sm:py-3.5 rounded-2xl bg-black/90 dark:bg-white/95 text-white dark:text-black backdrop-blur-md shadow-2xl flex flex-wrap items-center justify-between gap-3 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-center gap-2 text-xs font-bold">
            <span className="w-6 h-6 rounded-full bg-white/20 dark:bg-black/10 flex items-center justify-center text-[11px]">
              {selectedIds.length}
            </span>
            <span>Messages Selected</span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              disabled={isBulkProcessing}
              onClick={() => handleBulkStatus('resolved')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors disabled:opacity-50"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Mark Resolved</span>
            </button>

            <button
              disabled={isBulkProcessing}
              onClick={() => handleBulkStatus('unread')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 dark:bg-black/10 hover:bg-white/20 dark:hover:bg-black/20 text-xs font-semibold transition-colors disabled:opacity-50"
            >
              <CircleDot className="w-3.5 h-3.5" />
              <span>Mark Unread</span>
            </button>

            <button
              disabled={isBulkProcessing}
              onClick={handleBulkDelete}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors disabled:opacity-50"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete ({selectedIds.length})</span>
            </button>
          </div>
        </div>
      )}

      {/* Messages List */}
      <div className="space-y-3">
        {isLoading ? (
          <div className="py-16 text-center text-xs text-neutral-400 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950">
            Loading support messages...
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center space-y-2 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950">
            <Mail className="w-8 h-8 text-neutral-300 dark:text-neutral-700 mx-auto" />
            <p className="text-xs font-semibold text-neutral-500">No support messages found</p>
            <p className="text-[11px] text-neutral-400">
              Customer messages submitted from the Contact Us page will appear here automatically.
            </p>
          </div>
        ) : (
          filtered.map((msg) => {
            const isSelected = selectedIds.includes(msg.id);
            const isBusy = busyIds.includes(msg.id);

            return (
              <div
                key={msg.id}
                className={`p-5 rounded-2xl border transition-all bg-white dark:bg-neutral-950 space-y-3 ${
                  isBusy ? 'opacity-50 pointer-events-none' : ''
                } ${
                  isSelected
                    ? 'border-black dark:border-white ring-1 ring-black/10 dark:ring-white/10'
                    : msg.status === 'unread'
                    ? 'border-blue-200 dark:border-blue-900/60 shadow-sm'
                    : 'border-neutral-200 dark:border-neutral-800'
                }`}
              >
                {/* Top Row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-neutral-100 dark:border-neutral-800/80">
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleToggleSelect(msg.id)}
                      className="w-4 h-4 rounded accent-black dark:accent-white cursor-pointer"
                    />
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm text-foreground">{msg.customer_name}</span>
                        <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-neutral-100 dark:bg-neutral-900 text-neutral-500 border border-neutral-200 dark:border-neutral-800">
                          {msg.ticket_number}
                        </span>
                        {getStatusBadge(msg.status)}
                      </div>
                      <div className="flex items-center gap-3 flex-wrap text-[11px] text-neutral-500 mt-1">
                        <a
                          href={`tel:${msg.customer_phone}`}
                          className="inline-flex items-center gap-1 hover:text-foreground font-medium"
                        >
                          <Phone className="w-3 h-3" />
                          <span>{msg.customer_phone}</span>
                        </a>
                        {msg.customer_email && (
                          <a
                            href={`mailto:${msg.customer_email}`}
                            className="inline-flex items-center gap-1 hover:text-foreground"
                          >
                            <Mail className="w-3 h-3" />
                            <span>{msg.customer_email}</span>
                          </a>
                        )}
                        <span>• {new Date(msg.created_at).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  {/* Action Controls */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <a
                      href={buildWhatsappReplyUrl(msg)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#25D366] text-white text-xs font-bold hover:opacity-90 transition-opacity shadow-xs"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Reply on WhatsApp</span>
                    </a>

                    <select
                      value={msg.status}
                      onChange={(e) =>
                        handleUpdateStatus(msg.id, e.target.value as SupportMessageStatus)
                      }
                      className="text-xs px-2.5 py-1.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 text-foreground font-semibold outline-none cursor-pointer"
                    >
                      <option value="unread">Unread</option>
                      <option value="in_progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                    </select>

                    <button
                      onClick={() => handleDelete(msg.id)}
                      className="p-1.5 text-neutral-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors"
                      title="Delete Message"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Topic & Order Ref */}
                <div className="flex items-center gap-2 flex-wrap text-xs">
                  <span className="px-2.5 py-0.5 rounded-lg bg-neutral-100 dark:bg-neutral-900 font-semibold text-foreground border border-neutral-200 dark:border-neutral-800">
                    Topic: {msg.subject}
                  </span>
                  {msg.order_number && (
                    <span className="px-2.5 py-0.5 rounded-lg bg-neutral-100 dark:bg-neutral-900 font-mono text-neutral-600 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-800">
                      Order: {msg.order_number}
                    </span>
                  )}
                </div>

                {/* Message Body */}
                <p className="text-xs sm:text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed whitespace-pre-wrap bg-neutral-50/80 dark:bg-neutral-900/50 p-3.5 rounded-xl border border-neutral-100 dark:border-neutral-800/70">
                  {msg.message}
                </p>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
