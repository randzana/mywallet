// ━━━ VAULTA Type Definitions ━━━

export type Currency = 'IQD' | 'USD' | 'EUR' | 'GBP' | 'TRY' | 'SAR' | 'AED' | 'USDT';

export type TransactionType = 'income' | 'expense';

export type TransactionCategory =
  | 'Salary' | 'Freelance' | 'Food' | 'Transport'
  | 'Shopping' | 'Bills' | 'Savings' | 'Other';

export interface Wallet {
  id: string;
  name: string;
  currency: Currency;
  balance: number;
  color: string;
  emoji: string;
  createdAt: string;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  currency: Currency;
  category: TransactionCategory;
  walletId: string;
  note: string;
  date: string;
}

export interface SalaryEntry {
  id: string;
  amount: number;
  currency: Currency;
  source: string;
  date: string;
}

export interface ExchangeRates {
  [key: string]: number;
}

export type RatesState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; rates: ExchangeRates; updatedAt: Date }
  | { status: 'error'; rates: ExchangeRates; updatedAt: Date; error: string };

export type AppPage = 'dashboard' | 'wallets' | 'transactions' | 'salary' | 'rates';

export type ModalType =
  | { type: 'addTransaction' }
  | { type: 'addWallet' }
  | { type: 'addSalary' }
  | { type: 'transfer'; fromWalletId: string }
  | null;

export type ToastType = 'success' | 'error' | 'info';

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
}
