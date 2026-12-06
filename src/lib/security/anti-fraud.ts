import { Order } from '@/types';

const VALID_BD_MOBILE_REGEX = /^01[3-9]\d{8}$/;

const GARBAGE_WORDS = new Set([
  'test',
  'testing',
  'fake',
  'asdf',
  'asdfg',
  'asdfgh',
  'qwerty',
  'qwer',
  'zxcv',
  'xxx',
  'xxxx',
  'abcd',
  'abcde',
  'none',
  'null',
  'undefined',
  'admin',
  'spam',
  'demo',
  'aaa',
  'aaaa',
  'bbb',
  '1234',
  '12345',
  '123456',
]);

export function normalizeBdPhone(raw: string): string {
  const digits = String(raw || '').replace(/[^0-9]/g, '');
  if (digits.startsWith('8801') && digits.length === 13) {
    return `0${digits.slice(3)}`;
  }
  if (digits.startsWith('1') && digits.length === 10) {
    return `0${digits}`;
  }
  return digits;
}

export function validateBangladeshPhone(raw: string): {
  valid: boolean;
  normalized: string;
  reason?: string;
} {
  const normalized = normalizeBdPhone(raw);

  if (!VALID_BD_MOBILE_REGEX.test(normalized)) {
    return {
      valid: false,
      normalized,
      reason:
        'অনুগ্রহ করে সঠিক ১১ সংখ্যার বাংলাদেশি মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX, 018XXXXXXXX, 019XXXXXXXX)।',
    };
  }

  const tail8 = normalized.slice(3);

  // Reject numbers where 7+ digits are identical (e.g. 01700000000, 01711111111)
  if (/^(\d)\1{6,}$/.test(tail8) || /(.)\1{6,}/.test(normalized)) {
    return {
      valid: false,
      normalized,
      reason: 'অনুগ্রহ করে আপনার আসল মোবাইল নম্বর দিন।',
    };
  }

  // Reject sequential dummy patterns (e.g. 01712345678, 01787654321, 01701234567)
  const sequences = ['01234567', '12345678', '23456789', '98765432', '87654321', '76543210'];
  if (sequences.includes(tail8)) {
    return {
      valid: false,
      normalized,
      reason: 'অনুগ্রহ করে আপনার সচল আসল মোবাইল নম্বর দিন।',
    };
  }

  return { valid: true, normalized };
}

function isGarbageText(value: string): boolean {
  const clean = value.trim().toLowerCase();
  if (!clean) return true;
  if (GARBAGE_WORDS.has(clean)) return true;
  // Repeated single character like "aaaaaaa" or "......"
  if (/^(.)\1{4,}$/.test(clean.replace(/\s+/g, ''))) return true;
  return false;
}

export interface AntiFraudCheckInput {
  customer_name: string;
  customer_phone: string;
  full_address: string;
  honeypot?: string;
  form_loaded_at?: number;
  existingOrders: Order[];
  blockedPhones: string[];
  cooldownMinutes?: number;
  maxPendingPerPhone?: number;
}

export function validateOrderAntiFraud(input: AntiFraudCheckInput): {
  allowed: boolean;
  normalizedPhone: string;
  error?: string;
  statusCode?: number;
} {
  // 1. Honeypot trap (bots automatically fill hidden fields)
  if (input.honeypot && input.honeypot.trim().length > 0) {
    return {
      allowed: false,
      normalizedPhone: '',
      error: 'অর্ডার যাচাই ব্যর্থ হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।',
      statusCode: 400,
    };
  }

  // 2. Human speed check (reject automated bot submissions faster than 2 seconds)
  if (typeof input.form_loaded_at === 'number' && input.form_loaded_at > 0) {
    const elapsedMs = Date.now() - input.form_loaded_at;
    if (elapsedMs >= 0 && elapsedMs < 2000) {
      return {
        allowed: false,
        normalizedPhone: '',
        error: 'অনুগ্রহ করে তথ্য যাচাই করে কয়েক সেকেন্ড পর আবার অর্ডার কনফার্ম করুন।',
        statusCode: 429,
      };
    }
  }

  // 3. Strict Bangladesh mobile operator & pattern validation
  const phoneCheck = validateBangladeshPhone(input.customer_phone);
  if (!phoneCheck.valid) {
    return {
      allowed: false,
      normalizedPhone: phoneCheck.normalized,
      error: phoneCheck.reason,
      statusCode: 400,
    };
  }

  const normalizedPhone = phoneCheck.normalized;

  // 4. Admin Blocked Phone Blacklist check
  const blockedSet = new Set((input.blockedPhones || []).map((p) => normalizeBdPhone(p)));
  if (blockedSet.has(normalizedPhone)) {
    return {
      allowed: false,
      normalizedPhone,
      error:
        'এই মোবাইল নম্বরটি থেকে অনলাইন অর্ডার সাময়িকভাবে সীমাবদ্ধ করা হয়েছে। প্রয়োজনে আমাদের হটলাইনে কল করুন।',
      statusCode: 403,
    };
  }

  // 5. Garbage name & address detection
  if (isGarbageText(input.customer_name) || /^\d+$/.test(input.customer_name.trim())) {
    return {
      allowed: false,
      normalizedPhone,
      error: 'অনুগ্রহ করে আপনার সঠিক নাম লিখুন।',
      statusCode: 400,
    };
  }
  if (isGarbageText(input.full_address) || input.full_address.trim().length < 5) {
    return {
      allowed: false,
      normalizedPhone,
      error: 'অনুগ্রহ করে ডেলিভারির জন্য আপনার বাসা/রোড/এলাকার সঠিক ঠিকানা লিখুন।',
      statusCode: 400,
    };
  }

  // 6. Duplicate / Cooldown protection for same phone number (default 30 min)
  const cooldownMs = (input.cooldownMinutes ?? 30) * 60 * 1000;
  const now = Date.now();
  const recentSamePhone = input.existingOrders.find((o) => {
    if (o.order_status === 'cancelled') return false;
    if (normalizeBdPhone(o.customer_phone) !== normalizedPhone) return false;
    const createdTs = new Date(o.created_at).getTime();
    return !Number.isNaN(createdTs) && now - createdTs < cooldownMs;
  });

  if (recentSamePhone) {
    return {
      allowed: false,
      normalizedPhone,
      error: `এই নম্বর থেকে ইতিমধ্যেই একটি অর্ডার (#${recentSamePhone.order_number}) গৃহীত হয়েছে। নতুন অর্ডার বা পরিবর্তনের জন্য অনুগ্রহ করে ৩০ মিনিট পর চেষ্টা করুন অথবা আমাদের কল করুন।`,
      statusCode: 429,
    };
  }

  // 7. Max active pending COD orders per phone in 24h (default 2)
  const maxPending = input.maxPendingPerPhone ?? 2;
  const dayCutoff = now - 24 * 60 * 60 * 1000;
  const pendingCount24h = input.existingOrders.filter((o) => {
    if (o.order_status !== 'pending') return false;
    if (normalizeBdPhone(o.customer_phone) !== normalizedPhone) return false;
    const createdTs = new Date(o.created_at).getTime();
    return !Number.isNaN(createdTs) && createdTs > dayCutoff;
  }).length;

  if (pendingCount24h >= maxPending) {
    return {
      allowed: false,
      normalizedPhone,
      error:
        'আপনার ইতিমধ্যেই একাধিক পেন্ডিং অর্ডার রয়েছে। আগের অর্ডার কনফার্ম না হওয়া পর্যন্ত নতুন অর্ডার দেওয়া যাবে না, প্রয়োজনে আমাদের হটলাইনে কল করুন।',
      statusCode: 429,
    };
  }

  return { allowed: true, normalizedPhone };
}
