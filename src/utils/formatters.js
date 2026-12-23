export function formatCurrency(value, currency = 'ETB') {
  const num = Number(value ?? 0);
  if (Number.isNaN(num)) return `${currency} 0`;
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(num);
  return `${currency} ${formatted}`;
}

export function formatDate(isoDate) {
  if (!isoDate) return '—';
  const parts = String(isoDate).split('-');
  if (parts.length !== 3) return isoDate;
  const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

export function formatDateTime(isoDateTime) {
  if (!isoDateTime) return '—';
  const date = new Date(isoDateTime);
  if (Number.isNaN(date.getTime())) return isoDateTime;
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function calculateDays(pickupDate, returnDate) {
  if (!pickupDate || !returnDate) return 0;
  const start = new Date(`${pickupDate}T00:00:00`);
  const end = new Date(`${returnDate}T00:00:00`);
  const diff = Math.round((end - start) / (1000 * 60 * 60 * 24));
  return diff > 0 ? diff : 0;
}

export function calculateSmartEstimate(dailyRate, days, weeklyDiscountPct = 10) {
  const safeRate = Number(dailyRate || 0);
  const safeDays = Math.max(0, Number(days || 0));
  const subtotal = safeRate * safeDays;
  const discountRate = safeDays >= 7 ? weeklyDiscountPct / 100 : safeDays >= 3 ? 0.05 : 0;
  const discountAmount = Math.round(subtotal * discountRate);
  const total = Math.max(0, subtotal - discountAmount);
  return {
    dailyRate: safeRate,
    days: safeDays,
    subtotal,
    discountRate,
    discountAmount,
    total,
  };
}

export function todayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function roleHomePath(role) {
  switch (role) {
    case 'ADMIN':
      return '/admin';
    case 'STAFF':
      return '/staff';
    case 'CUSTOMER':
      return '/customer';
    default:
      return '/';
  }
}

export const ETHIOPIAN_LOCATIONS = [
  'Bole International Airport',
  'Kazanchis Business District',
  'Bole Atlas Lounge',
  'Old Airport Diplomatic Quarter',
  'Piassa Heritage Hub',
  'Bishoftu Resort Hub',
  'Hawassa Lake Branch',
  'Shashemene',
  'Bahir Dar Branch',
];
