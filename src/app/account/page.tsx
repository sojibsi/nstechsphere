'use client';

import React, { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { useApp } from '@/lib/context/app-context';
import { CustomerActivityItem, Order, Review } from '@/types';
import { formatPrice } from '@/lib/utils';
import {
  User,
  Package,
  Heart,
  MessageSquare,
  History,
  LogOut,
  LogIn,
  KeyRound,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Star,
  Truck,
  ShieldCheck,
  Edit3,
  Lock,
  ArrowRight,
  Phone,
  Mail,
  MapPin,
  Camera,
  Trash2,
  Upload,
} from 'lucide-react';

type AuthMode = 'login' | 'register' | 'forgot';
type ProfileTab = 'profile' | 'orders' | 'reviews' | 'activity';

interface EnrichedReview extends Review {
  product_name?: string;
  product_slug?: string;
  product_image?: string;
}

function AccountPortalContent() {
  const {
    customer,
    isAuthLoading,
    setCustomer,
    refreshCustomer,
    logoutCustomer,
    wishlist,
    language,
    showToast,
  } = useApp();

  const isBn = language === 'bn';
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialMode = (searchParams.get('mode') as AuthMode) || 'login';
  const initialTab = (searchParams.get('tab') as ProfileTab) || 'profile';

  const [authMode, setAuthMode] = useState<AuthMode>(
    ['login', 'register', 'forgot'].includes(initialMode) ? initialMode : 'login'
  );
  const [activeTab, setActiveTab] = useState<ProfileTab>(
    ['profile', 'orders', 'reviews', 'activity'].includes(initialTab) ? initialTab : 'profile'
  );

  // Sync URL query params if user navigates via Profile popup
  useEffect(() => {
    const modeParam = searchParams.get('mode') as AuthMode | null;
    if (modeParam && ['login', 'register', 'forgot'].includes(modeParam)) {
      setAuthMode(modeParam);
    }
    const tabParam = searchParams.get('tab') as ProfileTab | null;
    if (tabParam && ['profile', 'orders', 'reviews', 'activity'].includes(tabParam)) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  // --- Auth Form States ---
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPass, setShowLoginPass] = useState(false);

  const [regFirstName, setRegFirstName] = useState('');
  const [regLastName, setRegLastName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [showRegPass, setShowRegPass] = useState(false);

  // Forgot Password States
  const [forgotStep, setForgotStep] = useState<1 | 2>(1);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotPhone, setForgotPhone] = useState('');
  const [issuedCode, setIssuedCode] = useState('');
  const [forgotCode, setForgotCode] = useState('');
  const [forgotNewPass, setForgotNewPass] = useState('');
  const [forgotConfirmPass, setForgotConfirmPass] = useState('');

  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');

  // --- Profile & Whole History States ---
  const [historyLoading, setHistoryLoading] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [reviews, setReviews] = useState<EnrichedReview[]>([]);
  const [activityHistory, setActivityHistory] = useState<CustomerActivityItem[]>([]);

  // Edit Profile form
  const [editFirstName, setEditFirstName] = useState('');
  const [editLastName, setEditLastName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [editCity, setEditCity] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // Change Password form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  // Avatar Upload state
  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const resizeSquareAvatar = (file: File): Promise<File> => {
    return new Promise((resolve) => {
      if (file.type === 'image/gif') {
        resolve(file);
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          try {
            const size = 400;
            const canvas = document.createElement('canvas');
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext('2d');
            if (!ctx) {
              resolve(file);
              return;
            }
            const minSide = Math.min(img.width, img.height);
            const sx = (img.width - minSide) / 2;
            const sy = (img.height - minSide) / 2;
            ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
            canvas.toBlob(
              (blob) => {
                if (blob) {
                  resolve(new File([blob], 'avatar.jpg', { type: 'image/jpeg' }));
                } else {
                  resolve(file);
                }
              },
              'image/jpeg',
              0.88
            );
          } catch {
            resolve(file);
          }
        };
        img.onerror = () => resolve(file);
        img.src = String(reader.result || '');
      };
      reader.onerror = () => resolve(file);
      reader.readAsDataURL(file);
    });
  };

  const handleAvatarFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast(isBn ? 'অনুগ্রহ করে একটি সঠিক ছবির ফাইল নির্বাচন করুন' : 'Please select a valid image file', 'error');
      return;
    }

    setUploadingAvatar(true);
    try {
      const processedFile = await resizeSquareAvatar(file);
      const formData = new FormData();
      formData.append('file', processedFile);

      const res = await fetch('/api/auth/avatar', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(
          data.error || (isBn ? 'ছবি আপলোড করা যায়নি' : 'Failed to upload photo'),
          'error'
        );
        return;
      }
      if (data.customer) {
        setCustomer(data.customer);
      }
      showToast(
        isBn ? 'প্রোফাইল ছবি সফলভাবে আপডেট হয়েছে!' : 'Profile picture updated!',
        'success'
      );
      loadFullHistory();
    } catch {
      showToast(isBn ? 'নেটওয়ার্ক সমস্যা হয়েছে' : 'Network error while uploading photo', 'error');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleRemoveAvatar = async () => {
    setUploadingAvatar(true);
    try {
      const res = await fetch('/api/auth/avatar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'remove' }),
      });
      const data = await res.json();
      if (res.ok && data.customer) {
        setCustomer(data.customer);
        showToast(isBn ? 'প্রোফাইল ছবি মুছে ফেলা হয়েছে' : 'Profile picture removed', 'info');
        loadFullHistory();
      }
    } catch {
      showToast(isBn ? 'নেটওয়ার্ক সমস্যা হয়েছে' : 'Network error', 'error');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const loadFullHistory = useCallback(async () => {
    setHistoryLoading(true);
    try {
      const res = await fetch('/api/auth/me?history=true', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      if (data.customer) {
        setCustomer(data.customer);
        setEditFirstName(data.customer.first_name || '');
        setEditLastName(data.customer.last_name || '');
        setEditEmail(data.customer.email || '');
        setEditPhone(data.customer.phone || '');
        setEditAddress(data.customer.address || '');
        setEditCity(data.customer.city || '');
      }
      setOrders(Array.isArray(data.orders) ? data.orders : []);
      setReviews(Array.isArray(data.reviews) ? data.reviews : []);
      setActivityHistory(Array.isArray(data.activityHistory) ? data.activityHistory : []);
    } catch {
      // ignore transient errors
    } finally {
      setHistoryLoading(false);
    }
  }, [setCustomer]);

  useEffect(() => {
    if (customer?.id) {
      setEditFirstName(customer.first_name || '');
      setEditLastName(customer.last_name || '');
      setEditEmail(customer.email || '');
      setEditPhone(customer.phone || '');
      setEditAddress(customer.address || '');
      setEditCity(customer.city || '');
      loadFullHistory();
    }
  }, [customer?.id, loadFullHistory]);

  // --- Handlers ---
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: loginIdentifier.trim(),
          password: loginPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(
          data.error ||
            (isBn ? 'ইমেইল/ফোন বা পাসওয়ার্ড সঠিক নয়।' : 'Invalid email/phone or password.')
        );
        return;
      }
      setCustomer(data.customer);
      setLoginPassword('');
      showToast(isBn ? 'সফলভাবে লগইন হয়েছে!' : 'Logged in successfully!', 'success');
    } catch {
      setAuthError(isBn ? 'নেটওয়ার্ক সমস্যা হয়েছে। আবার চেষ্টা করুন।' : 'Network error. Please retry.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');

    if (regPassword !== regConfirmPassword) {
      setAuthError(isBn ? 'পাসওয়ার্ড এবং কনফার্ম পাসওয়ার্ড মেলেনি।' : 'Passwords do not match.');
      return;
    }

    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: regFirstName.trim(),
          lastName: regLastName.trim(),
          email: regEmail.trim(),
          phone: regPhone.trim(),
          password: regPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(
          data.error ||
            (isBn ? 'অ্যাকাউন্ট তৈরি করা যায়নি। আবার চেষ্টা করুন।' : 'Failed to create account.')
        );
        return;
      }
      setCustomer(data.customer);
      showToast(
        isBn ? 'স্বাগতম! আপনার অ্যাকাউন্ট তৈরি হয়েছে।' : 'Welcome! Your account has been created.',
        'success'
      );
    } catch {
      setAuthError(isBn ? 'নেটওয়ার্ক সমস্যা হয়েছে। আবার চেষ্টা করুন।' : 'Network error. Please retry.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleForgotRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'request',
          email: forgotEmail.trim(),
          phone: forgotPhone.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(
          data.error ||
            (isBn
              ? 'এই ইমেইল ও ফোন নম্বরের সাথে কোনো অ্যাকাউন্ট মেলেনি।'
              : 'No matching account found.')
        );
        return;
      }
      setIssuedCode(data.verificationCode || '');
      setForgotStep(2);
      setAuthSuccess(
        isBn
          ? 'অ্যাকাউন্ট যাচাই হয়েছে! নিচের ৬ সংখ্যার ভেরিফিকেশন কোড ব্যবহার করে নতুন পাসওয়ার্ড সেট করুন।'
          : 'Account verified! Use the 6-digit verification code below to set your new password.'
      );
    } catch {
      setAuthError(isBn ? 'নেটওয়ার্ক সমস্যা হয়েছে।' : 'Network error. Please retry.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleForgotReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');
    if (forgotNewPass !== forgotConfirmPass) {
      setAuthError(isBn ? 'নতুন পাসওয়ার্ড দুটি মেলেনি।' : 'New passwords do not match.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'reset',
          email: forgotEmail.trim(),
          phone: forgotPhone.trim(),
          code: forgotCode.trim(),
          newPassword: forgotNewPass,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(
          data.error || (isBn ? 'কোডটি সঠিক নয় বা মেয়াদ শেষ হয়েছে।' : 'Invalid or expired code.')
        );
        return;
      }
      showToast(
        isBn
          ? 'পাসওয়ার্ড সফলভাবে রিসেট হয়েছে! এখন লগইন করুন।'
          : 'Password reset successful! You can now log in.',
        'success'
      );
      setLoginIdentifier(forgotEmail.trim());
      setForgotStep(1);
      setIssuedCode('');
      setForgotCode('');
      setForgotNewPass('');
      setForgotConfirmPass('');
      setAuthMode('login');
      setAuthSuccess(
        isBn
          ? 'পাসওয়ার্ড আপডেট হয়েছে। নতুন পাসওয়ার্ড দিয়ে লগইন করুন।'
          : 'Password updated. Sign in with your new password.'
      );
    } catch {
      setAuthError(isBn ? 'নেটওয়ার্ক সমস্যা হয়েছে।' : 'Network error. Please retry.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await fetch('/api/auth/me', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: editFirstName.trim(),
          lastName: editLastName.trim(),
          email: editEmail.trim(),
          phone: editPhone.trim(),
          address: editAddress.trim(),
          city: editCity.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || (isBn ? 'প্রোফাইল আপডেট করা যায়নি' : 'Update failed'), 'error');
        return;
      }
      setCustomer(data.customer);
      showToast(isBn ? 'প্রোফাইল সফলভাবে আপডেট হয়েছে!' : 'Profile updated successfully!', 'success');
      loadFullHistory();
    } catch {
      showToast(isBn ? 'নেটওয়ার্ক সমস্যা হয়েছে' : 'Network error', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmNewPassword) {
      showToast(isBn ? 'নতুন পাসওয়ার্ড দুটি মেলেনি' : 'New passwords do not match', 'error');
      return;
    }
    setSavingPassword(true);
    try {
      const res = await fetch('/api/auth/me', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(
          data.error || (isBn ? 'বর্তমান পাসওয়ার্ড সঠিক নয়' : 'Failed to update password'),
          'error'
        );
        return;
      }
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      showToast(isBn ? 'পাসওয়ার্ড পরিবর্তন হয়েছে!' : 'Password changed successfully!', 'success');
      loadFullHistory();
    } catch {
      showToast(isBn ? 'নেটওয়ার্ক সমস্যা হয়েছে' : 'Network error', 'error');
    } finally {
      setSavingPassword(false);
    }
  };

  const formatDate = (iso?: string) => {
    if (!iso) return 'N/A';
    try {
      return new Date(iso).toLocaleString(isBn ? 'bn-BD' : 'en-GB', {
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

  const getOrderStatusBadge = (status: string) => {
    switch (status) {
      case 'delivered':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900';
      case 'cancelled':
        return 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-900';
      case 'shipped':
        return 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-900';
      default:
        return 'bg-neutral-100 text-neutral-800 border-neutral-200 dark:bg-neutral-900 dark:text-neutral-200 dark:border-neutral-800';
    }
  };

  if (isAuthLoading) {
    return (
      <div className="w-full px-4 py-20 flex flex-col items-center justify-center gap-3 text-neutral-500">
        <Loader2 className="w-6 h-6 animate-spin text-foreground" />
        <span className="text-xs font-bold">
          {isBn ? 'অ্যাকাউন্ট লোড হচ্ছে...' : 'Loading your account...'}
        </span>
      </div>
    );
  }

  // =========================================================================
  // LOGGED-OUT VIEW: LOGIN / SIGN UP / FORGOT PASSWORD
  // =========================================================================
  if (!customer) {
    return (
      <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pt-1 pb-12 space-y-6">
        {/* Compact Centered Header directly below Search Bar */}
        <div className="text-center flex flex-col items-center space-y-1 pb-4 border-b border-neutral-200/80 dark:border-neutral-800">
          <span className="text-[10.5px] font-bold uppercase tracking-wider text-neutral-400">
            {isBn ? 'কাস্টমার অ্যাকাউন্ট' : 'Customer Account'}
          </span>
          <h1 className="text-xl sm:text-2xl md:text-[30px] font-black tracking-tight text-foreground leading-tight">
            {authMode === 'register'
              ? isBn
                ? 'নতুন অ্যাকাউন্ট তৈরি করুন'
                : 'Create Account'
              : authMode === 'forgot'
              ? isBn
                ? 'পাসওয়ার্ড রিসেট করুন'
                : 'Reset Password'
              : isBn
              ? 'অ্যাকাউন্টে লগইন করুন'
              : 'Sign In to Your Account'}
          </h1>
          <p className="text-xs sm:text-[13px] text-neutral-500 dark:text-neutral-400 max-w-lg">
            {authMode === 'register'
              ? isBn
                ? 'অর্ডার হিস্ট্রি, রিভিউ এবং দ্রুত চেকআউটের জন্য আপনার তথ্য দিয়ে সাইন আপ করুন।'
                : 'Register with your details to track orders, post reviews, and enjoy faster checkout.'
              : authMode === 'forgot'
              ? isBn
                ? 'আপনার রেজিস্টার্ড ইমেইল এবং ফোন নম্বর দিয়ে সহজেই পাসওয়ার্ড রিসেট করুন।'
                : 'Verify your registered email and phone number to securely reset your password.'
              : isBn
              ? 'আপনার ফোন নম্বর অথবা ইমেইল এবং পাসওয়ার্ড দিয়ে লগইন করুন।'
              : 'Login using your phone number or email address and password.'}
          </p>
        </div>

        {/* Centered Monochrome Auth Card */}
        <div className="max-w-md mx-auto rounded-[28px] border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-5 sm:p-7 shadow-sm space-y-5">
          {/* Mode Switcher Pills */}
          <div className="grid grid-cols-2 p-1 rounded-2xl bg-neutral-100 dark:bg-neutral-900">
            <button
              type="button"
              onClick={() => {
                setAuthMode('login');
                setAuthError('');
                setAuthSuccess('');
              }}
              className={`py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all ${
                authMode === 'login'
                  ? 'bg-black text-white dark:bg-white dark:text-black shadow-xs'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-foreground'
              }`}
            >
              {isBn ? 'লগইন' : 'Sign In'}
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('register');
                setAuthError('');
                setAuthSuccess('');
              }}
              className={`py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all ${
                authMode === 'register'
                  ? 'bg-black text-white dark:bg-white dark:text-black shadow-xs'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-foreground'
              }`}
            >
              {isBn ? 'সাইন আপ' : 'Sign Up'}
            </button>
          </div>

          {authError && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 flex items-start gap-2 text-xs text-red-700 dark:text-red-300 font-semibold">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}

          {authSuccess && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 flex items-start gap-2 text-xs text-emerald-700 dark:text-emerald-300 font-semibold">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{authSuccess}</span>
            </div>
          )}

          {/* 1. LOGIN FORM */}
          {authMode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-foreground mb-1.5">
                  {isBn ? 'ফোন নম্বর অথবা ইমেইল *' : 'Phone Number or Email *'}
                </label>
                <input
                  type="text"
                  required
                  value={loginIdentifier}
                  onChange={(e) => setLoginIdentifier(e.target.value)}
                  placeholder={isBn ? '01XXXXXXXXX অথবা you@example.com' : '01XXXXXXXXX or you@example.com'}
                  className="w-full h-11 px-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/60 text-sm text-foreground outline-none focus:border-black dark:focus:border-white transition-colors"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-foreground">
                    {isBn ? 'পাসওয়ার্ড *' : 'Password *'}
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('forgot');
                      setForgotStep(1);
                      setAuthError('');
                      setAuthSuccess('');
                    }}
                    className="text-[11px] font-bold text-neutral-500 hover:text-[#B91C1C] transition-colors"
                  >
                    {isBn ? 'পাসওয়ার্ড ভুলে গেছেন?' : 'Forgot Password?'}
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showLoginPass ? 'text' : 'password'}
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full h-11 pl-4 pr-11 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/60 text-sm text-foreground outline-none focus:border-black dark:focus:border-white transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPass((v) => !v)}
                    aria-label="Toggle password visibility"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-foreground"
                  >
                    {showLoginPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={authSubmitting}
                className="w-full h-11 rounded-xl bg-black text-white dark:bg-white dark:text-black hover:bg-[#B91C1C] dark:hover:bg-[#B91C1C] dark:hover:text-white text-sm font-black flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
              >
                {authSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <LogIn className="w-4 h-4" />
                )}
                <span>{isBn ? 'লগইন করুন' : 'Sign In'}</span>
              </button>
            </form>
          )}

          {/* 2. REGISTER FORM */}
          {authMode === 'register' && (
            <form onSubmit={handleRegister} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">
                    {isBn ? 'প্রথম নাম (First Name) *' : 'First Name *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={regFirstName}
                    onChange={(e) => setRegFirstName(e.target.value)}
                    placeholder={isBn ? 'যেমন: রাহাত' : 'e.g. Rahat'}
                    className="w-full h-10 px-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/60 text-sm text-foreground outline-none focus:border-black dark:focus:border-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">
                    {isBn ? 'শেষ নাম (Last Name) *' : 'Last Name *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={regLastName}
                    onChange={(e) => setRegLastName(e.target.value)}
                    placeholder={isBn ? 'যেমন: হাসান' : 'e.g. Hasan'}
                    className="w-full h-10 px-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/60 text-sm text-foreground outline-none focus:border-black dark:focus:border-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-foreground mb-1">
                  {isBn ? 'ইমেইল অ্যাড্রেস *' : 'Email Address *'}
                </label>
                <input
                  type="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full h-10 px-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/60 text-sm text-foreground outline-none focus:border-black dark:focus:border-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-foreground mb-1">
                  {isBn ? 'ফোন নম্বর *' : 'Phone Number *'}
                </label>
                <input
                  type="tel"
                  required
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="w-full h-10 px-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/60 text-sm text-foreground outline-none focus:border-black dark:focus:border-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">
                    {isBn ? 'পাসওয়ার্ড *' : 'Password *'}
                  </label>
                  <div className="relative">
                    <input
                      type={showRegPass ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="Min 6 chars"
                      className="w-full h-10 pl-3.5 pr-9 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/60 text-sm text-foreground outline-none focus:border-black dark:focus:border-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegPass((v) => !v)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-foreground"
                    >
                      {showRegPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">
                    {isBn ? 'কনফার্ম পাসওয়ার্ড *' : 'Confirm Password *'}
                  </label>
                  <input
                    type={showRegPass ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={regConfirmPassword}
                    onChange={(e) => setRegConfirmPassword(e.target.value)}
                    placeholder="Repeat password"
                    className="w-full h-10 px-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/60 text-sm text-foreground outline-none focus:border-black dark:focus:border-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={authSubmitting}
                className="w-full h-11 rounded-xl bg-black text-white dark:bg-white dark:text-black hover:bg-[#B91C1C] dark:hover:bg-[#B91C1C] dark:hover:text-white text-sm font-black flex items-center justify-center gap-2 transition-colors disabled:opacity-50 mt-1"
              >
                {authSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <ShieldCheck className="w-4 h-4" />
                )}
                <span>{isBn ? 'অ্যাকাউন্ট তৈরি করুন' : 'Create Account'}</span>
              </button>
            </form>
          )}

          {/* 3. FORGOT PASSWORD FLOW */}
          {authMode === 'forgot' && (
            <div className="space-y-4">
              {forgotStep === 1 ? (
                <form onSubmit={handleForgotRequest} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-bold text-foreground mb-1">
                      {isBn ? 'রেজিস্টার্ড ইমেইল *' : 'Registered Email *'}
                    </label>
                    <input
                      type="email"
                      required
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full h-10 px-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/60 text-sm text-foreground outline-none focus:border-black dark:focus:border-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-foreground mb-1">
                      {isBn ? 'রেজিস্টার্ড ফোন নম্বর *' : 'Registered Phone Number *'}
                    </label>
                    <input
                      type="tel"
                      required
                      value={forgotPhone}
                      onChange={(e) => setForgotPhone(e.target.value)}
                      placeholder="01XXXXXXXXX"
                      className="w-full h-10 px-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/60 text-sm text-foreground outline-none focus:border-black dark:focus:border-white"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={authSubmitting}
                    className="w-full h-11 rounded-xl bg-black text-white dark:bg-white dark:text-black hover:bg-[#B91C1C] dark:hover:bg-[#B91C1C] dark:hover:text-white text-sm font-black flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                  >
                    {authSubmitting ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <KeyRound className="w-4 h-4" />
                    )}
                    <span>{isBn ? 'ভেরিফিকেশন কোড নিন' : 'Get Verification Code'}</span>
                  </button>
                </form>
              ) : (
                <form onSubmit={handleForgotReset} className="space-y-3.5">
                  {issuedCode && (
                    <div className="p-3.5 rounded-2xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-center space-y-1">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                        {isBn ? 'আপনার ৬-সংখ্যার ভেরিফিকেশন কোড' : 'Your 6-Digit Verification Code'}
                      </div>
                      <div className="text-2xl font-black font-mono tracking-[0.25em] text-foreground">
                        {issuedCode}
                      </div>
                      <div className="text-[10.5px] text-neutral-500">
                        {isBn ? '১৫ মিনিটের জন্য কার্যকর থাকবে' : 'Valid for 15 minutes'}
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-foreground mb-1">
                      {isBn ? 'ভেরিফিকেশন কোড লিখুন *' : 'Enter Verification Code *'}
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={forgotCode}
                      onChange={(e) => setForgotCode(e.target.value)}
                      placeholder="123456"
                      className="w-full h-10 px-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/60 text-sm font-mono tracking-widest text-foreground outline-none focus:border-black dark:focus:border-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-foreground mb-1">
                      {isBn ? 'নতুন পাসওয়ার্ড *' : 'New Password *'}
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={forgotNewPass}
                      onChange={(e) => setForgotNewPass(e.target.value)}
                      placeholder="Min 6 characters"
                      className="w-full h-10 px-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/60 text-sm text-foreground outline-none focus:border-black dark:focus:border-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-foreground mb-1">
                      {isBn ? 'নতুন পাসওয়ার্ড নিশ্চিত করুন *' : 'Confirm New Password *'}
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={forgotConfirmPass}
                      onChange={(e) => setForgotConfirmPass(e.target.value)}
                      placeholder="Repeat new password"
                      className="w-full h-10 px-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/60 text-sm text-foreground outline-none focus:border-black dark:focus:border-white"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={authSubmitting}
                    className="w-full h-11 rounded-xl bg-black text-white dark:bg-white dark:text-black hover:bg-[#B91C1C] dark:hover:bg-[#B91C1C] dark:hover:text-white text-sm font-black flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                  >
                    {authSubmitting ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4" />
                    )}
                    <span>{isBn ? 'নতুন পাসওয়ার্ড সেট করুন' : 'Update Password'}</span>
                  </button>
                </form>
              )}

              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setForgotStep(1);
                  setAuthError('');
                  setAuthSuccess('');
                }}
                className="w-full text-center text-xs font-bold text-neutral-500 hover:text-foreground transition-colors"
              >
                {isBn ? '← লগইন পেজে ফিরে যান' : '← Back to Sign In'}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // LOGGED-IN VIEW: CUSTOMER PROFILE, EDIT PROFILE, ORDERS, REVIEWS, HISTORY
  // =========================================================================
  return (
    <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pt-1 pb-12 space-y-6">
      {/* Compact Centered Header directly below Search Bar */}
      <div className="text-center flex flex-col items-center space-y-1 pb-4 border-b border-neutral-200/80 dark:border-neutral-800">
        <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-neutral-400">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          {isBn ? 'অ্যাক্টিভ কাস্টমার প্রোফাইল' : 'Active Customer Profile'}
        </span>
        <h1 className="text-xl sm:text-2xl md:text-[30px] font-black tracking-tight text-foreground leading-tight">
          {customer.full_name}
        </h1>
        <p className="text-xs sm:text-[13px] text-neutral-500 dark:text-neutral-400">
          {customer.email} • {customer.phone}
        </p>
      </div>

      {/* Hidden File Input for Avatar Upload */}
      <input
        ref={avatarInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
        onChange={handleAvatarFileChange}
        className="hidden"
      />

      {/* Top Profile Summary Strip */}
      <div className="rounded-[24px] border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-4 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => avatarInputRef.current?.click()}
            disabled={uploadingAvatar}
            title={isBn ? 'প্রোফাইল ছবি পরিবর্তন করুন' : 'Change profile picture'}
            className="group relative w-16 h-16 rounded-2xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center text-lg font-black uppercase shrink-0 overflow-visible focus:outline-none"
          >
            <div className="w-full h-full rounded-2xl overflow-hidden flex items-center justify-center border border-neutral-200 dark:border-neutral-800">
              {customer.avatar_url ? (
                <img
                  src={customer.avatar_url}
                  alt={customer.full_name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span>{(customer.first_name?.[0] || 'U') + (customer.last_name?.[0] || '')}</span>
              )}
            </div>
            {/* Hover / Uploading Camera Overlay */}
            <span className="absolute inset-0 rounded-2xl bg-black/55 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
              {uploadingAvatar ? (
                <Loader2 className="w-5 h-5 text-white animate-spin" />
              ) : (
                <Camera className="w-5 h-5 text-white" />
              )}
            </span>
            {/* Small Always-Visible Camera Badge */}
            <span className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-white flex items-center justify-center shadow-xs group-hover:bg-black group-hover:text-white dark:group-hover:bg-white dark:group-hover:text-black transition-colors">
              {uploadingAvatar ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <Camera className="w-3 h-3" />
              )}
            </span>
            <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-neutral-950" />
          </button>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-black text-foreground truncate">
                {customer.full_name}
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900 text-[10px] font-bold">
                {isBn ? 'অনলাইন' : 'Active Now'}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-neutral-500 mt-1">
              <span className="inline-flex items-center gap-1">
                <Mail className="w-3.5 h-3.5" />
                {customer.email}
              </span>
              <span className="inline-flex items-center gap-1">
                <Phone className="w-3.5 h-3.5" />
                {customer.phone}
              </span>
              {customer.address && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {customer.address}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/account/wishlist"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 text-xs font-bold text-foreground hover:border-black dark:hover:border-white transition-colors"
          >
            <Heart className="w-3.5 h-3.5" />
            <span>
              {isBn ? `পছন্দ (${wishlist.length})` : `Wishlist (${wishlist.length})`}
            </span>
          </Link>
          <button
            type="button"
            onClick={async () => {
              await logoutCustomer();
              router.push('/account');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-black text-white dark:bg-white dark:text-black hover:bg-[#B91C1C] dark:hover:bg-[#B91C1C] dark:hover:text-white text-xs font-extrabold transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{isBn ? 'লগআউট' : 'Logout'}</span>
          </button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => setActiveTab('orders')}
          className="text-left p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 hover:border-black dark:hover:border-white transition-colors"
        >
          <div className="text-[11px] font-bold text-neutral-500 uppercase">
            {isBn ? 'মোট অর্ডার' : 'Total Orders'}
          </div>
          <div className="text-2xl font-black text-foreground mt-0.5">{orders.length}</div>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('reviews')}
          className="text-left p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 hover:border-black dark:hover:border-white transition-colors"
        >
          <div className="text-[11px] font-bold text-neutral-500 uppercase">
            {isBn ? 'রিভিউ ও কমেন্ট' : 'My Reviews'}
          </div>
          <div className="text-2xl font-black text-foreground mt-0.5">{reviews.length}</div>
        </button>
        <Link
          href="/account/wishlist"
          className="text-left p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 hover:border-black dark:hover:border-white transition-colors"
        >
          <div className="text-[11px] font-bold text-neutral-500 uppercase">
            {isBn ? 'পছন্দের তালিকা' : 'Wishlist'}
          </div>
          <div className="text-2xl font-black text-foreground mt-0.5">{wishlist.length}</div>
        </Link>
        <button
          type="button"
          onClick={() => setActiveTab('activity')}
          className="text-left p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 hover:border-black dark:hover:border-white transition-colors"
        >
          <div className="text-[11px] font-bold text-neutral-500 uppercase">
            {isBn ? 'অ্যাক্টিভিটি লগ' : 'Activities'}
          </div>
          <div className="text-2xl font-black text-foreground mt-0.5">{activityHistory.length}</div>
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-neutral-200 dark:border-neutral-800 pb-3">
        {[
          { id: 'profile' as ProfileTab, label: isBn ? 'প্রোফাইল এডিট' : 'Edit Profile', icon: Edit3 },
          { id: 'orders' as ProfileTab, label: isBn ? `অর্ডার হিস্ট্রি (${orders.length})` : `Orders (${orders.length})`, icon: Package },
          { id: 'reviews' as ProfileTab, label: isBn ? `রিভিউ ও কমেন্ট (${reviews.length})` : `Reviews (${reviews.length})`, icon: MessageSquare },
          { id: 'activity' as ProfileTab, label: isBn ? 'সম্পূর্ণ হিস্ট্রি' : 'Activity History', icon: History },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-extrabold transition-all ${
                active
                  ? 'bg-black text-white dark:bg-white dark:text-black shadow-xs'
                  : 'bg-neutral-100 dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: EDIT PROFILE & PASSWORD */}
      {activeTab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Edit Personal Information */}
          <form
            onSubmit={handleSaveProfile}
            className="lg:col-span-7 rounded-[24px] border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-center gap-2 pb-2 border-b border-neutral-100 dark:border-neutral-800">
              <User className="w-4 h-4 text-foreground" />
              <h3 className="text-sm font-black uppercase tracking-wider text-foreground">
                {isBn ? 'ব্যক্তিগত তথ্য আপডেট করুন' : 'Edit Personal Information'}
              </h3>
            </div>

            {/* Profile Picture Upload Control */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-neutral-50 dark:bg-neutral-900/60 border border-neutral-200/70 dark:border-neutral-800">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl overflow-hidden bg-black text-white dark:bg-white dark:text-black flex items-center justify-center text-sm font-black uppercase shrink-0 border border-neutral-200 dark:border-neutral-700">
                  {customer.avatar_url ? (
                    <img
                      src={customer.avatar_url}
                      alt={customer.full_name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span>{(customer.first_name?.[0] || 'U') + (customer.last_name?.[0] || '')}</span>
                  )}
                </div>
                <div>
                  <div className="text-xs font-extrabold text-foreground">
                    {isBn ? 'প্রোফাইল ছবি' : 'Profile Picture'}
                  </div>
                  <div className="text-[11px] text-neutral-500">
                    {isBn ? 'JPG, PNG বা WebP (সর্বোচ্চ ৫ মেগাবাইট)' : 'JPG, PNG or WebP (max 5 MB)'}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={uploadingAvatar}
                  onClick={() => avatarInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-black text-white dark:bg-white dark:text-black hover:bg-[#B91C1C] dark:hover:bg-[#B91C1C] dark:hover:text-white text-xs font-extrabold transition-colors disabled:opacity-50"
                >
                  {uploadingAvatar ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {customer.avatar_url
                      ? isBn
                        ? 'ছবি পরিবর্তন'
                        : 'Change Photo'
                      : isBn
                      ? 'ছবি আপলোড'
                      : 'Upload Photo'}
                  </span>
                </button>
                {customer.avatar_url && (
                  <button
                    type="button"
                    disabled={uploadingAvatar}
                    onClick={handleRemoveAvatar}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 text-xs font-bold text-neutral-600 dark:text-neutral-300 hover:border-red-500 hover:text-red-600 transition-colors disabled:opacity-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{isBn ? 'মুছুন' : 'Remove'}</span>
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-foreground mb-1">
                  {isBn ? 'প্রথম নাম *' : 'First Name *'}
                </label>
                <input
                  type="text"
                  required
                  value={editFirstName}
                  onChange={(e) => setEditFirstName(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/60 text-sm text-foreground outline-none focus:border-black dark:focus:border-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-foreground mb-1">
                  {isBn ? 'শেষ নাম *' : 'Last Name *'}
                </label>
                <input
                  type="text"
                  required
                  value={editLastName}
                  onChange={(e) => setEditLastName(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/60 text-sm text-foreground outline-none focus:border-black dark:focus:border-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-foreground mb-1">
                  {isBn ? 'ইমেইল *' : 'Email Address *'}
                </label>
                <input
                  type="email"
                  required
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/60 text-sm text-foreground outline-none focus:border-black dark:focus:border-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-foreground mb-1">
                  {isBn ? 'ফোন নম্বর *' : 'Phone Number *'}
                </label>
                <input
                  type="tel"
                  required
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/60 text-sm text-foreground outline-none focus:border-black dark:focus:border-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-foreground mb-1">
                  {isBn ? 'শহর / জেলা' : 'City / District'}
                </label>
                <input
                  type="text"
                  value={editCity}
                  onChange={(e) => setEditCity(e.target.value)}
                  placeholder={isBn ? 'যেমন: ঢাকা' : 'e.g. Dhaka'}
                  className="w-full h-10 px-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/60 text-sm text-foreground outline-none focus:border-black dark:focus:border-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-foreground mb-1">
                  {isBn ? 'ডেলিভারি ঠিকানা' : 'Delivery Address'}
                </label>
                <input
                  type="text"
                  value={editAddress}
                  onChange={(e) => setEditAddress(e.target.value)}
                  placeholder={isBn ? 'বাসা, রোড, এলাকা...' : 'House, Road, Area...'}
                  className="w-full h-10 px-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/60 text-sm text-foreground outline-none focus:border-black dark:focus:border-white"
                />
              </div>
            </div>

            <div className="pt-1 flex justify-end">
              <button
                type="submit"
                disabled={savingProfile}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-black text-white dark:bg-white dark:text-black hover:bg-[#B91C1C] dark:hover:bg-[#B91C1C] dark:hover:text-white text-xs sm:text-sm font-black transition-colors disabled:opacity-50"
              >
                {savingProfile && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{isBn ? 'পরিবর্তন সংরক্ষণ করুন' : 'Save Profile Changes'}</span>
              </button>
            </div>
          </form>

          {/* Change Password Card */}
          <form
            onSubmit={handleChangePassword}
            className="lg:col-span-5 rounded-[24px] border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-center gap-2 pb-2 border-b border-neutral-100 dark:border-neutral-800">
              <Lock className="w-4 h-4 text-foreground" />
              <h3 className="text-sm font-black uppercase tracking-wider text-foreground">
                {isBn ? 'পাসওয়ার্ড পরিবর্তন করুন' : 'Change Password'}
              </h3>
            </div>

            <div>
              <label className="block text-xs font-bold text-foreground mb-1">
                {isBn ? 'বর্তমান পাসওয়ার্ড *' : 'Current Password *'}
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-10 px-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/60 text-sm text-foreground outline-none focus:border-black dark:focus:border-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-foreground mb-1">
                {isBn ? 'নতুন পাসওয়ার্ড *' : 'New Password *'}
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min 6 characters"
                className="w-full h-10 px-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/60 text-sm text-foreground outline-none focus:border-black dark:focus:border-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-foreground mb-1">
                {isBn ? 'নতুন পাসওয়ার্ড নিশ্চিত করুন *' : 'Confirm New Password *'}
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                placeholder="Repeat new password"
                className="w-full h-10 px-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/60 text-sm text-foreground outline-none focus:border-black dark:focus:border-white"
              />
            </div>

            <button
              type="submit"
              disabled={savingPassword}
              className="w-full h-10 rounded-xl bg-black text-white dark:bg-white dark:text-black hover:bg-[#B91C1C] dark:hover:bg-[#B91C1C] dark:hover:text-white text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
            >
              {savingPassword && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{isBn ? 'পাসওয়ার্ড আপডেট করুন' : 'Update Password'}</span>
            </button>
          </form>
        </div>
      )}

      {/* TAB 2: ORDERS HISTORY */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          {historyLoading ? (
            <div className="py-12 flex justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-neutral-400" />
            </div>
          ) : orders.length === 0 ? (
            <div className="rounded-[24px] border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-10 text-center space-y-3">
              <Package className="w-10 h-10 mx-auto text-neutral-300" />
              <p className="text-sm font-bold text-foreground">
                {isBn ? 'এখনো কোনো অর্ডার করা হয়নি' : 'No orders found yet'}
              </p>
              <Link
                href="/products"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-black text-white dark:bg-white dark:text-black text-xs font-black"
              >
                <span>{isBn ? 'শপিং শুরু করুন' : 'Start Shopping'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="rounded-[24px] border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-neutral-100 dark:border-neutral-800">
                  <div>
                    <div className="text-sm font-black font-mono text-foreground">
                      #{order.order_number}
                    </div>
                    <div className="text-[11px] text-neutral-500">{formatDate(order.created_at)}</div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase border ${getOrderStatusBadge(
                        order.order_status
                      )}`}
                    >
                      {order.order_status}
                    </span>
                    <span className="text-sm font-black text-foreground">
                      {formatPrice(order.grand_total)}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  {(order.items || []).map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 text-xs sm:text-sm"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {item.image_url && (
                          <img
                            src={item.image_url}
                            alt={item.product_name}
                            className="w-10 h-10 rounded-lg object-cover border border-neutral-200 dark:border-neutral-800 shrink-0"
                          />
                        )}
                        <div className="min-w-0">
                          <div className="font-bold text-foreground truncate">
                            {item.product_name}
                          </div>
                          <div className="text-[11px] text-neutral-500">
                            {item.quantity} × {formatPrice(item.unit_price)}
                          </div>
                        </div>
                      </div>
                      <div className="font-black text-foreground shrink-0">
                        {formatPrice(item.total_price)}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-2 border-t border-neutral-100 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-neutral-500">
                    {order.full_address}, {order.area}, {order.district}
                  </span>
                  <Link
                    href={`/track-order?order=${encodeURIComponent(order.order_number)}`}
                    className="inline-flex items-center gap-1.5 font-extrabold text-foreground hover:text-[#B91C1C] transition-colors"
                  >
                    <Truck className="w-3.5 h-3.5" />
                    <span>{isBn ? 'অর্ডার ট্র্যাক করুন' : 'Track Order'}</span>
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 3: REVIEWS & COMMENTS HISTORY */}
      {activeTab === 'reviews' && (
        <div className="space-y-4">
          {historyLoading ? (
            <div className="py-12 flex justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-neutral-400" />
            </div>
          ) : reviews.length === 0 ? (
            <div className="rounded-[24px] border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-10 text-center space-y-3">
              <MessageSquare className="w-10 h-10 mx-auto text-neutral-300" />
              <p className="text-sm font-bold text-foreground">
                {isBn
                  ? 'আপনি এখনো কোনো পণ্যে রিভিউ বা কমেন্ট করেননি'
                  : 'You have not posted any product reviews yet'}
              </p>
              <Link
                href="/products"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-black text-white dark:bg-white dark:text-black text-xs font-black"
              >
                <span>{isBn ? 'পণ্য দেখুন ও রিভিউ দিন' : 'Browse Products'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            reviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-[24px] border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-5 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  {rev.product_slug ? (
                    <Link
                      href={`/products/${rev.product_slug}`}
                      className="text-sm font-black text-foreground hover:text-[#B91C1C] transition-colors"
                    >
                      {rev.product_name || 'Product'}
                    </Link>
                  ) : (
                    <span className="text-sm font-black text-foreground">
                      {rev.product_name || 'Product'}
                    </span>
                  )}
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className={`w-3.5 h-3.5 ${
                          idx < rev.rating
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-neutral-300 dark:text-neutral-700'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
                  {rev.comment}
                </p>
                <div className="text-[11px] text-neutral-400">{formatDate(rev.created_at)}</div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 4: COMPLETE ACCOUNT ACTIVITY HISTORY */}
      {activeTab === 'activity' && (
        <div className="rounded-[24px] border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-5 sm:p-6">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-neutral-100 dark:border-neutral-800">
            <h3 className="text-sm font-black uppercase tracking-wider text-foreground">
              {isBn ? 'অ্যাকাউন্ট অ্যাক্টিভিটি টাইমলাইন' : 'Account Activity Timeline'}
            </h3>
            <button
              type="button"
              onClick={() => {
                refreshCustomer();
                loadFullHistory();
              }}
              className="text-xs font-bold text-neutral-500 hover:text-foreground transition-colors"
            >
              {isBn ? 'রিফ্রেশ' : 'Refresh'}
            </button>
          </div>

          {activityHistory.length === 0 ? (
            <p className="text-xs text-neutral-500 py-6 text-center">
              {isBn ? 'কোনো অ্যাক্টিভিটি রেকর্ড পাওয়া যায়নি।' : 'No activity recorded yet.'}
            </p>
          ) : (
            <div className="space-y-3">
              {activityHistory.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-3 p-3 rounded-xl bg-neutral-50 dark:bg-neutral-900/60 border border-neutral-100 dark:border-neutral-800"
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-black text-white dark:bg-white dark:text-black text-[10px] font-black uppercase">
                        {item.action}
                      </span>
                      <span className="text-xs sm:text-sm font-bold text-foreground truncate">
                        {item.detail}
                      </span>
                    </div>
                    {item.page && (
                      <div className="text-[11px] font-mono text-neutral-400">{item.page}</div>
                    )}
                  </div>
                  <div className="text-[11px] text-neutral-400 whitespace-nowrap shrink-0">
                    {formatDate(item.created_at)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function AccountOverviewPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full py-20 flex justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-neutral-400" />
        </div>
      }
    >
      <AccountPortalContent />
    </Suspense>
  );
}
