import type { Currency, TransactionCategory, Wallet, Transaction, SalaryEntry } from './types';

// ━━━ Currency metadata ━━━
export const CURRENCIES: Currency[] = ['IQD', 'USD', 'EUR', 'GBP', 'TRY', 'SAR', 'AED', 'USDT'];

export const CURRENCY_SYMBOLS: Record<Currency, string> = {
  IQD: 'د.ع', USD: '$', EUR: '€', GBP: '£',
  TRY: '₺', SAR: '﷼', AED: 'د.إ', USDT: '₮',
};

export const CURRENCY_FLAGS: Record<Currency, string> = {
  IQD: '🇮🇶', USD: '🇺🇸', EUR: '🇪🇺', GBP: '🇬🇧',
  TRY: '🇹🇷', SAR: '🇸🇦', AED: '🇦🇪', USDT: '🔷',
};

export const CATEGORY_ICONS: Record<TransactionCategory, string> = {
  Salary: '💼', Freelance: '💻', Food: '🍔', Transport: '🚗',
  Shopping: '🛍️', Bills: '📄', Savings: '🏦', Other: '📦',
};

export const TRANSACTION_CATEGORIES: TransactionCategory[] = [
  'Salary', 'Freelance', 'Food', 'Transport', 'Shopping', 'Bills', 'Savings', 'Other',
];

export const BUDGET_PLAN = [
  { name: 'Savings', pct: 40, color: '#3DDC84' },
  { name: 'Rent', pct: 25, color: '#4FA8FF' },
  { name: 'Food', pct: 20, color: '#F5C842' },
  { name: 'Other', pct: 15, color: '#FF5A5A' },
] as const;

export const ALL_RATE_CURRENCIES = [
  'IQD', 'EUR', 'GBP', 'TRY', 'SAR', 'AED', 'JPY', 'CNY', 'INR', 'CAD', 'AUD', 'CHF',
] as const;

// ━━━ Number formatting ━━━
export function formatNumber(n: number, currency?: Currency): string {
  if (currency === 'IQD') {
    return new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(n);
  }
  return new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
}

export function formatCompact(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toFixed(2);
}

// ━━━ Date helpers ━━━
function daysAgo(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString();
}

function monthsAgo(months: number): string {
  const d = new Date();
  d.setMonth(d.getMonth() - months);
  d.setDate(15);
  return d.toISOString();
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

// ━━━ Seed Data ━━━
export const SEED_WALLETS: Wallet[] = [
  { id: 'w1', name: 'Cash IQD', currency: 'IQD', balance: 750000, color: '#F5C842', emoji: '💰', createdAt: daysAgo(60) },
  { id: 'w2', name: 'Dollar Pocket', currency: 'USD', balance: 420, color: '#3DDC84', emoji: '💵', createdAt: daysAgo(45) },
  { id: 'w3', name: 'USDT Reserve', currency: 'USDT', balance: 200, color: '#4FA8FF', emoji: '🔷', createdAt: daysAgo(30) },
];

export const SEED_TRANSACTIONS: Transaction[] = [
  { id: 't1', type: 'income', amount: 1200000, currency: 'IQD', category: 'Salary', walletId: 'w1', note: 'Koya University Project', date: daysAgo(1) },
  { id: 't2', type: 'expense', amount: 150000, currency: 'IQD', category: 'Food', walletId: 'w1', note: 'Grocery & restaurants', date: daysAgo(3) },
  { id: 't3', type: 'expense', amount: 50, currency: 'USD', category: 'Bills', walletId: 'w2', note: 'VPN & subscriptions', date: daysAgo(5) },
  { id: 't4', type: 'income', amount: 120, currency: 'USD', category: 'Freelance', walletId: 'w2', note: 'Web project payment', date: daysAgo(8) },
  { id: 't5', type: 'expense', amount: 80000, currency: 'IQD', category: 'Transport', walletId: 'w1', note: 'Fuel & taxi', date: daysAgo(12) },
];

export const SEED_SALARIES: SalaryEntry[] = [
  { id: 's1', amount: 1200000, currency: 'IQD', source: 'Koya University', date: monthsAgo(0) },
  { id: 's2', amount: 1100000, currency: 'IQD', source: 'Koya University', date: monthsAgo(1) },
  { id: 's3', amount: 1200000, currency: 'IQD', source: 'Koya University', date: monthsAgo(2) },
  { id: 's4', amount: 950000, currency: 'IQD', source: 'Freelance', date: monthsAgo(3) },
  { id: 's5', amount: 1300000, currency: 'IQD', source: 'Koya University', date: monthsAgo(4) },
];
