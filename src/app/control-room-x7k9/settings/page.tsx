'use client';

import React, { useState, useEffect } from 'react';
import { WebsiteSettings } from '@/types';
import { useApp } from '@/lib/context/app-context';
import {
  Settings,
  Save,
  ShieldCheck,
  CheckCircle2,
  Lock,
  KeyRound,
  ShieldAlert,
  FileSpreadsheet,
  Copy,
  Check,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import { GOOGLE_APPS_SCRIPT_CODE } from '@/lib/services/google-sheets';

export default function AdminSettingsPage() {
  const { settings: globalSettings, updateSettingsState, showToast } = useApp();
  const [settings, setSettings] = useState<WebsiteSettings>(globalSettings);
  const [isSaving, setIsSaving] = useState(false);

  // Security credentials state
  const [securityEmail, setSecurityEmail] = useState('admin@nstechsphere.store');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isUpdatingSecurity, setIsUpdatingSecurity] = useState(false);

  // Google Sheets automation state
  const [isTestingWebhook, setIsTestingWebhook] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [newBlockedPhone, setNewBlockedPhone] = useState('');

  const handleCopyScript = () => {
    navigator.clipboard.writeText(GOOGLE_APPS_SCRIPT_CODE);
    setCopiedCode(true);
    showToast('Apps Script code copied to clipboard!', 'success');
    setTimeout(() => setCopiedCode(false), 3000);
  };

  const handleTestWebhook = async () => {
    const url = settings.google_sheets?.webhook_url?.trim();
    if (!url) {
      showToast('Please enter a Webhook URL first', 'error');
      return;
    }
    setIsTestingWebhook(true);
    setTestResult(null);
    try {
      const res = await fetch('/api/admin/google-sheets/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          webhookUrl: url,
          sheetName: settings.google_sheets?.sheet_name || 'NS Order Management',
        }),
      });
      const data = await res.json();
      setTestResult(data);
      if (data.success) {
        showToast('Webhook connection verified successfully!', 'success');
      } else {
        showToast(data.message || 'Connection test failed', 'error');
      }
    } catch {
      setTestResult({ success: false, message: 'Failed to communicate with webhook service' });
      showToast('Error communicating with webhook service', 'error');
    } finally {
      setIsTestingWebhook(false);
    }
  };

  useEffect(() => {
    fetch('/api/settings')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setSettings(data);
      });

    fetch('/api/admin/security')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.admin_email) setSecurityEmail(data.admin_email);
      });
  }, []);

  const handleSecuritySave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword && newPassword !== confirmPassword) {
      showToast('New passwords do not match!', 'error');
      return;
    }
    setIsUpdatingSecurity(true);
    try {
      const res = await fetch('/api/admin/security', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: securityEmail.trim(),
          currentPassword,
          newPassword: newPassword || undefined,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast('Admin email and password updated successfully!', 'success');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        try {
          const auth = JSON.parse(localStorage.getItem('ns_admin_auth') || '{}');
          auth.email = data.admin_email;
          localStorage.setItem('ns_admin_auth', JSON.stringify(auth));
        } catch {}
      } else {
        showToast(data.message || 'Failed to update credentials', 'error');
      }
    } catch {
      showToast('Error communicating with security service', 'error');
    } finally {
      setIsUpdatingSecurity(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      if (res.ok) {
        const updated = await res.json();
        updateSettingsState(updated);
        showToast('Settings saved and synchronized across storefront!', 'success');
      }
    } catch {
      showToast('Failed to save settings', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-neutral-200 dark:border-neutral-800">
        <h1 className="text-xl sm:text-2xl font-black text-foreground tracking-tight">
          Centralized Website Settings
        </h1>
        <p className="text-xs text-neutral-400 mt-0.5">
          Modify the brand identity, WhatsApp support line, delivery charges, and commerce configuration dynamically.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6 w-full">
        {/* 1. General & Brand */}
        <div className="p-6 rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 space-y-4 shadow-sm">
          <h2 className="text-xs font-bold uppercase tracking-wider text-foreground">
            Brand Identity & Contact
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-neutral-500 block mb-1">
                Website Brand Name *
              </label>
              <input
                type="text"
                value={settings.general.brand_name}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    general: { ...settings.general, brand_name: e.target.value },
                  })
                }
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none"
                required
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-neutral-500 block mb-1">
                Tagline / Slogan
              </label>
              <input
                type="text"
                value={settings.general.tagline}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    general: { ...settings.general, tagline: e.target.value },
                  })
                }
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-semibold text-neutral-500 block mb-1">
                WhatsApp Support Number
              </label>
              <input
                type="text"
                value={settings.general.whatsapp}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    general: { ...settings.general, whatsapp: e.target.value },
                  })
                }
                placeholder="01642603236"
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none font-mono"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-neutral-500 block mb-1">
                Customer Care Helpline
              </label>
              <input
                type="text"
                value={settings.general.phone}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    general: { ...settings.general, phone: e.target.value },
                  })
                }
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none font-mono"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-neutral-500 block mb-1">
                Support Email
              </label>
              <input
                type="email"
                value={settings.general.email}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    general: { ...settings.general, email: e.target.value },
                  })
                }
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-neutral-500 block mb-1">
              Store / Business Address
            </label>
            <input
              type="text"
              value={settings.general.address}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  general: { ...settings.general, address: e.target.value },
                })
              }
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-neutral-500 block mb-1">
              Brand Logo URL & Live Preview
            </label>
            <div className="flex items-center gap-4">
              <div className="relative w-14 h-14 rounded-full overflow-hidden shrink-0 shadow-md ring-2 ring-amber-400/50 bg-white dark:bg-neutral-900 p-0.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={settings.general.logo_url || '/images/logo.png'}
                  alt="Logo Preview"
                  className="w-full h-full object-cover rounded-full"
                />
              </div>
              <input
                type="text"
                value={settings.general.logo_url || '/images/logo.png'}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    general: { ...settings.general, logo_url: e.target.value },
                  })
                }
                placeholder="/images/logo.png"
                className="flex-1 text-xs px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none font-mono"
              />
            </div>
          </div>
        </div>

        {/* 2. Commerce & Shipping */}
        <div className="p-6 rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 space-y-4 shadow-sm">
          <h2 className="text-xs font-bold uppercase tracking-wider text-foreground">
            Commerce & Delivery Charges
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-neutral-500 block mb-1">
                Inside Dhaka Delivery Fee (৳)
              </label>
              <input
                type="number"
                value={settings.shipping.inside_dhaka_fee}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    shipping: {
                      ...settings.shipping,
                      inside_dhaka_fee: Number(e.target.value),
                    },
                  })
                }
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none font-mono"
                required
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-neutral-500 block mb-1">
                Outside Dhaka Delivery Fee (৳)
              </label>
              <input
                type="number"
                value={settings.shipping.outside_dhaka_fee}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    shipping: {
                      ...settings.shipping,
                      outside_dhaka_fee: Number(e.target.value),
                    },
                  })
                }
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none font-mono"
                required
              />
            </div>
          </div>
        </div>

        {/* Google Sheets Order Automation (Matched to Reference Architecture) */}
        <div className="p-6 sm:p-7 rounded-3xl border border-emerald-500/30 bg-emerald-500/5 dark:bg-emerald-950/20 space-y-6 shadow-sm">
          {/* Header & Toggle Switch */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-emerald-500/20">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 shrink-0">
                <FileSpreadsheet className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-sm sm:text-base font-bold text-foreground">
                    Google Sheets Order Automation
                  </h2>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-700 dark:text-emerald-300">
                    Real-Time
                  </span>
                </div>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                  Automatically sync every customer order to your Google Sheet in real time.
                </p>
              </div>
            </div>

            {/* Toggle Switch */}
            <div className="flex items-center gap-3 shrink-0 self-start sm:self-center">
              <span className="text-xs font-bold text-foreground">
                {settings.google_sheets?.enabled ? 'Enabled' : 'Disabled'}
              </span>
              <button
                type="button"
                onClick={() =>
                  setSettings({
                    ...settings,
                    google_sheets: {
                      enabled: !settings.google_sheets?.enabled,
                      webhook_url: settings.google_sheets?.webhook_url || '',
                      sheet_name: settings.google_sheets?.sheet_name || 'NS Order Management',
                      auto_sync: true,
                    },
                  })
                }
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                  settings.google_sheets?.enabled ? 'bg-emerald-600' : 'bg-neutral-300 dark:bg-neutral-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    settings.google_sheets?.enabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Webhook URL Input & Test Connection */}
          <div className="space-y-4">
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-foreground block mb-1.5">
                Google Apps Script Webhook URL
              </label>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <input
                  type="url"
                  placeholder="https://script.google.com/macros/s/AKfycb.../exec"
                  value={settings.google_sheets?.webhook_url || ''}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      google_sheets: {
                        enabled: settings.google_sheets?.enabled ?? false,
                        webhook_url: e.target.value,
                        sheet_name: settings.google_sheets?.sheet_name || 'NS Order Management',
                        auto_sync: true,
                      },
                    })
                  }
                  className="flex-1 text-xs px-4 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-foreground outline-none font-mono focus:border-emerald-500 transition-colors"
                />
                <button
                  type="button"
                  onClick={handleTestWebhook}
                  disabled={isTestingWebhook || !settings.google_sheets?.webhook_url}
                  className="px-5 py-2.5 rounded-xl border border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-bold hover:bg-emerald-500/20 active:scale-95 transition-all disabled:opacity-40 disabled:pointer-events-none flex items-center justify-center gap-2 shrink-0"
                >
                  {isTestingWebhook ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Testing...</span>
                    </>
                  ) : (
                    <span>Test Connection</span>
                  )}
                </button>
              </div>
              <p className="text-[11px] text-neutral-400 mt-1">
                Paste the Web app URL generated from your Google Sheet's Apps Script.
              </p>
            </div>

            {/* Target Tab Name */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-foreground block mb-1.5">
                  Target Sheet Tab Name
                </label>
                <input
                  type="text"
                  placeholder="NS Order Management"
                  value={settings.google_sheets?.sheet_name || 'NS Order Management'}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      google_sheets: {
                        enabled: settings.google_sheets?.enabled ?? false,
                        webhook_url: settings.google_sheets?.webhook_url || '',
                        sheet_name: e.target.value,
                        auto_sync: true,
                      },
                    })
                  }
                  className="w-full text-xs px-4 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-foreground outline-none font-medium focus:border-emerald-500 transition-colors"
                />
                <p className="text-[11px] text-neutral-400 mt-1">
                  Default: <strong>NS Order Management</strong> (Inside your same Google Sheet).
                </p>
              </div>
            </div>

            {/* Test Connection Result Alert */}
            {testResult && (
              <div
                className={`p-3.5 rounded-xl text-xs flex items-center gap-2.5 ${
                  testResult.success
                    ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                    : 'bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300'
                }`}
              >
                {testResult.success ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                )}
                <span>{testResult.message}</span>
              </div>
            )}

            {/* 2-Minute Setup Guide (Matched to Reference Architecture) */}
            <div className="p-5 rounded-2xl bg-neutral-900 text-neutral-200 border border-neutral-800 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-800">
                <div className="flex items-center gap-2 text-xs font-bold text-white">
                  <span>📕</span>
                  <span>How to set up Google Sheet (2-Minute Guide):</span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyScript}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 hover:text-white text-xs font-bold border border-neutral-700 active:scale-95 transition-all self-start sm:self-auto"
                >
                  {copiedCode ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Script Code</span>
                    </>
                  )}
                </button>
              </div>

              <ol className="text-xs text-neutral-300 space-y-2 list-decimal list-inside leading-relaxed">
                <li>
                  Open your Google Sheet (where <span className="text-emerald-400 font-semibold">CN Oreder Management</span> already exists).
                </li>
                <li>
                  From top menu, click <strong className="text-white">Extensions &gt; Apps Script</strong>.
                </li>
                <li>
                  Replace existing code by clicking <strong className="text-white">'Copy Script Code'</strong> above, paste and <strong>Save (💾)</strong>.
                </li>
                <li>
                  Click <strong className="text-white">Deploy &gt; Manage deployments</strong> (or New deployment). Select <strong className="text-white">'Web app'</strong> from gear icon.
                </li>
                <li>
                  Set Execute as: <strong className="text-white">'Me'</strong> and Who has access: <strong className="text-emerald-400 font-bold">'Anyone'</strong>. Click Deploy.
                </li>
                <li>
                  Copy the Web app URL and paste it into the field above, toggle <strong className="text-emerald-400">ON</strong>, and click <strong>Save Settings</strong> below.
                </li>
              </ol>

              <div className="pt-2 border-t border-neutral-800/80 text-[11px] text-neutral-400">
                <span>
                  Our script automatically routes NS TechSphere orders to <strong className="text-neutral-200">NS Order Management</strong> tab and Crazy Needs orders to <strong className="text-neutral-200">CN Order Management</strong> tab!
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Social Media Links */}
        <div className="p-6 rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 space-y-4 shadow-sm">
          <h2 className="text-xs font-bold uppercase tracking-wider text-foreground">
            Social Channels
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-semibold text-neutral-500 block mb-1">
                Facebook Page URL
              </label>
              <input
                type="url"
                value={settings.social.facebook}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    social: { ...settings.social, facebook: e.target.value },
                  })
                }
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-neutral-500 block mb-1">
                Instagram URL
              </label>
              <input
                type="url"
                value={settings.social.instagram}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    social: { ...settings.social, instagram: e.target.value },
                  })
                }
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-neutral-500 block mb-1">
                YouTube URL
              </label>
              <input
                type="url"
                value={settings.social.youtube}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    social: { ...settings.social, youtube: e.target.value },
                  })
                }
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none"
              />
            </div>
          </div>
        </div>

        {/* 4.5 Google SEO, Search Console & Analytics */}
        <div className="p-6 rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 space-y-4 shadow-sm">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-foreground">
              Google SEO, Search Console &amp; Analytics
            </h2>
            <p className="text-[11px] text-neutral-400 mt-0.5">
              Connect Google Search Console &amp; Google Analytics 4 instantly without touching code.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-semibold text-neutral-500 block mb-1">
                Google Search Console Verification Code
              </label>
              <input
                type="text"
                value={settings.seo?.google_site_verification || ''}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    seo: { ...(settings.seo || {}), google_site_verification: e.target.value },
                  })
                }
                placeholder="Paste verification code or full <meta> tag"
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none font-mono"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-neutral-500 block mb-1">
                Google Analytics 4 (GA4) ID
              </label>
              <input
                type="text"
                value={settings.seo?.google_analytics_id || ''}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    seo: { ...(settings.seo || {}), google_analytics_id: e.target.value },
                  })
                }
                placeholder="G-XXXXXXXXXX"
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none font-mono"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-neutral-500 block mb-1">
                Bing Webmaster Verification (Optional)
              </label>
              <input
                type="text"
                value={settings.seo?.bing_site_verification || ''}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    seo: { ...(settings.seo || {}), bing_site_verification: e.target.value },
                  })
                }
                placeholder="Optional Bing msvalidate.01 code"
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-neutral-100 dark:border-neutral-800 text-[11px]">
            <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-900/60 border border-neutral-200/70 dark:border-neutral-800">
              <div className="font-bold text-neutral-500 uppercase text-[10px] mb-0.5">
                XML Sitemap URL (Submit in Search Console)
              </div>
              <div className="font-mono font-semibold text-foreground select-all break-all">
                https://nstechsphere.store/sitemap.xml
              </div>
            </div>
            <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-900/60 border border-neutral-200/70 dark:border-neutral-800">
              <div className="font-bold text-neutral-500 uppercase text-[10px] mb-0.5">
                Google Merchant Center Product Feed URL
              </div>
              <div className="font-mono font-semibold text-foreground select-all break-all">
                https://nstechsphere.store/api/feeds/google-shopping.xml
              </div>
            </div>
          </div>
        </div>

        {/* 4.6 Anti-Fake-Order Shield & Blocked Phone Blacklist */}
        <div className="p-6 rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 space-y-4 shadow-sm">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-foreground">
              Anti-Fake-Order Shield &amp; Phone Blacklist
            </h2>
            <p className="text-[11px] text-neutral-400 mt-0.5">
              Protects your checkout &amp; ad landing pages against fake COD orders, spam bots, invalid mobile numbers, and repeat pranksters.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-neutral-500 block mb-1">
                Same-Phone Repeat Order Cooldown (Minutes)
              </label>
              <input
                type="number"
                min="0"
                max="1440"
                value={settings.anti_fraud?.cooldown_minutes ?? 30}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    anti_fraud: {
                      blocked_phones: settings.anti_fraud?.blocked_phones || [],
                      max_pending_per_phone: settings.anti_fraud?.max_pending_per_phone ?? 2,
                      cooldown_minutes: Number(e.target.value) || 0,
                    },
                  })
                }
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-neutral-500 block mb-1">
                Max Active Pending Orders per Phone (24h)
              </label>
              <input
                type="number"
                min="1"
                max="20"
                value={settings.anti_fraud?.max_pending_per_phone ?? 2}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    anti_fraud: {
                      blocked_phones: settings.anti_fraud?.blocked_phones || [],
                      cooldown_minutes: settings.anti_fraud?.cooldown_minutes ?? 30,
                      max_pending_per_phone: Math.max(1, Number(e.target.value) || 2),
                    },
                  })
                }
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none"
              />
            </div>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-neutral-100 dark:border-neutral-800">
            <label className="text-xs font-semibold text-neutral-500 block">
              Permanently Blocked Phone Numbers (Fake Order Blacklist)
            </label>
            <div className="flex gap-2">
              <input
                type="tel"
                value={newBlockedPhone}
                onChange={(e) => setNewBlockedPhone(e.target.value)}
                placeholder="e.g. 017XXXXXXXX"
                className="flex-1 text-xs px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none font-mono"
              />
              <button
                type="button"
                onClick={() => {
                  const digits = newBlockedPhone.replace(/[^0-9]/g, '');
                  const clean = digits.startsWith('8801') && digits.length === 13 ? `0${digits.slice(3)}` : digits;
                  if (clean.length < 10) return;
                  const existing = settings.anti_fraud?.blocked_phones || [];
                  if (!existing.includes(clean)) {
                    setSettings({
                      ...settings,
                      anti_fraud: {
                        cooldown_minutes: settings.anti_fraud?.cooldown_minutes ?? 30,
                        max_pending_per_phone: settings.anti_fraud?.max_pending_per_phone ?? 2,
                        blocked_phones: [...existing, clean],
                      },
                    });
                  }
                  setNewBlockedPhone('');
                }}
                className="px-4 py-2 rounded-xl bg-black text-white dark:bg-white dark:text-black text-xs font-bold shrink-0"
              >
                + Block Number
              </button>
            </div>

            {(settings.anti_fraud?.blocked_phones || []).length > 0 ? (
              <div className="flex flex-wrap gap-2 pt-1">
                {(settings.anti_fraud?.blocked_phones || []).map((phone) => (
                  <span
                    key={phone}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900 text-xs font-mono font-bold"
                  >
                    <span>{phone}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setSettings({
                          ...settings,
                          anti_fraud: {
                            cooldown_minutes: settings.anti_fraud?.cooldown_minutes ?? 30,
                            max_pending_per_phone: settings.anti_fraud?.max_pending_per_phone ?? 2,
                            blocked_phones: (settings.anti_fraud?.blocked_phones || []).filter(
                              (p) => p !== phone
                            ),
                          },
                        })
                      }
                      className="text-red-500 hover:text-red-800 font-black"
                      title="Remove from blacklist"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-[11px] text-neutral-400">
                No phone numbers blocked yet. You can also block any fake orderer in 1 click directly from the Orders page.
              </p>
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={isSaving}
          className="flex items-center gap-2 px-6 py-3 rounded-full bg-black text-white dark:bg-white dark:text-black text-xs font-bold uppercase tracking-wider hover:opacity-90 transition-smooth shadow-md disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          <span>{isSaving ? 'Synchronizing...' : 'Save Settings'}</span>
        </button>
      </form>

      {/* 5. Dedicated Super Admin Security & Password Management */}
      <div className="pt-6 border-t border-neutral-200 dark:border-neutral-800">
        <div className="p-6 rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 space-y-5 shadow-sm">
          <div className="flex items-center gap-3 pb-3 border-b border-neutral-200 dark:border-neutral-800">
            <div className="p-2 rounded-xl bg-neutral-100 dark:bg-neutral-900 text-foreground border border-neutral-200 dark:border-neutral-800">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-foreground">
                Control Room Security & Admin Password
              </h2>
              <p className="text-xs text-neutral-400">
                Change your Super Admin email address and password for logging into the secure Control Room.
              </p>
            </div>
          </div>

          <form onSubmit={handleSecuritySave} className="space-y-4 max-w-2xl">
            <div>
              <label className="text-xs font-semibold text-neutral-500 block mb-1">
                Admin Email Address *
              </label>
              <input
                type="email"
                value={securityEmail}
                onChange={(e) => setSecurityEmail(e.target.value)}
                required
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none font-mono"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-semibold text-neutral-500 block mb-1">
                  Current Password
                </label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Required to change pass"
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-neutral-500 block mb-1">
                  New Password
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Leave blank to keep"
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-neutral-500 block mb-1">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new pass"
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-background text-foreground outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isUpdatingSecurity}
              className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-black text-white dark:bg-white dark:text-black text-xs font-bold uppercase tracking-wider hover:opacity-90 transition-smooth shadow-md disabled:opacity-50"
            >
              <KeyRound className="w-4 h-4" />
              <span>{isUpdatingSecurity ? 'Updating...' : 'Update Admin Credentials'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
