import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import {
  LayoutDashboard, Wallet, ArrowLeftRight, Briefcase, TrendingUp,
  X, Plus, ArrowRightLeft, CheckCircle, AlertCircle, Info,
} from 'lucide-react';
import clsx from 'clsx';
import type {
  AppPage, ModalType, Toast as ToastT, Currency, TransactionCategory,
  TransactionType, Wallet as WalletT, ExchangeRates,
} from './types';
import {
  CURRENCIES, CURRENCY_SYMBOLS, CURRENCY_FLAGS, TRANSACTION_CATEGORIES,
  formatNumber, generateId,
} from './constants';
import { useConverter, useCountUp } from './hooks';

// ━━━ Sidebar ━━━
interface SidebarProps {
  currentPage: AppPage;
  onNavigate: (page: AppPage) => void;
}

const NAV_ITEMS: { page: AppPage; label: string; icon: React.ReactNode }[] = [
  { page: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
  { page: 'wallets', label: 'Wallets', icon: <Wallet size={20} /> },
  { page: 'transactions', label: 'Transactions', icon: <ArrowLeftRight size={20} /> },
  { page: 'salary', label: 'Salary', icon: <Briefcase size={20} /> },
  { page: 'rates', label: 'Rates', icon: <TrendingUp size={20} /> },
];

export const Sidebar = memo(function Sidebar({ currentPage, onNavigate }: SidebarProps) {
  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col fixed left-0 top-0 h-full w-[220px] bg-bg-surface border-r border-glass-border z-40">
        <div className="px-6 py-6">
          <h1 className="font-display text-2xl font-bold text-accent-gold tracking-wide">VAULTA</h1>
          <p className="text-xs text-text-muted mt-1 font-sans">Wallet Manager</p>
        </div>
        <nav className="flex-1 mt-4 space-y-1 px-3">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.page}
              aria-label={`Navigate to ${item.label}`}
              onClick={() => onNavigate(item.page)}
              className={clsx(
                'w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-sans font-medium transition-all duration-200 relative',
                currentPage === item.page
                  ? 'text-accent-gold bg-accent-gold/10'
                  : 'text-text-muted hover:text-text-primary hover:bg-white/5',
              )}
            >
              <div
                className={clsx(
                  'absolute left-0 top-1/2 -translate-y-1/2 h-6 bg-accent-gold rounded-r-full transition-all duration-300',
                  currentPage === item.page ? 'w-[3px]' : 'w-0',
                )}
              />
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>
        <div className="px-6 py-4 border-t border-glass-border">
          <p className="text-[10px] text-text-disabled font-mono">v1.0.0 · VAULTA</p>
        </div>
      </aside>
      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-bg-surface border-t border-glass-border z-40 flex justify-around items-center h-16 px-2">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.page}
            aria-label={`Navigate to ${item.label}`}
            onClick={() => onNavigate(item.page)}
            className={clsx(
              'flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-colors',
              currentPage === item.page ? 'text-accent-gold' : 'text-text-muted',
            )}
          >
            {item.icon}
            <span className="text-[10px] font-sans">{item.label}</span>
          </button>
        ))}
      </nav>
    </>
  );
});

// ━━━ Toast Container ━━━
interface ToastContainerProps {
  toasts: ToastT[];
}

const TOAST_ICON: Record<ToastT['type'], React.ReactNode> = {
  success: <CheckCircle size={16} className="text-success" />,
  error: <AlertCircle size={16} className="text-error" />,
  info: <Info size={16} className="text-info" />,
};

export const ToastContainer = memo(function ToastContainer({ toasts }: ToastContainerProps) {
  if (toasts.length === 0) return null;
  return (
    <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="animate-slide-in-right pointer-events-auto flex items-center gap-2 bg-bg-elevated border border-glass-border rounded-lg px-4 py-3 shadow-lg min-w-[260px]"
        >
          {TOAST_ICON[t.type]}
          <span className="text-sm font-sans text-text-primary">{t.message}</span>
        </div>
      ))}
    </div>
  );
});

// ━━━ Modal ━━━
interface ModalProps {
  modal: ModalType;
  onClose: () => void;
  wallets: WalletT[];
  rates: ExchangeRates;
  onAddWallet: (w: WalletT) => void;
  onAddTransaction: (t: { type: TransactionType; amount: number; currency: Currency; category: TransactionCategory; walletId: string; note: string }) => void;
  onAddSalary: (s: { amount: number; currency: Currency; source: string; date: string }) => void;
  onTransfer: (fromId: string, toId: string, amount: number) => void;
}

export const Modal = memo(function Modal({
  modal, onClose, wallets, rates, onAddWallet, onAddTransaction, onAddSalary, onTransfer,
}: ModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const firstFocusRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!modal) return;
    const timer = setTimeout(() => firstFocusRef.current?.focus(), 50);
    return () => clearTimeout(timer);
  }, [modal]);

  useEffect(() => {
    if (!modal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab') {
        const focusable = overlayRef.current?.querySelectorAll<HTMLElement>(
          'button, input, select, textarea, [tabindex]:not([tabindex="-1"])',
        );
        if (!focusable || focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [modal, onClose]);

  if (!modal) return null;

  const title =
    modal.type === 'addWallet' ? 'New Wallet' :
    modal.type === 'addTransaction' ? 'New Transaction' :
    modal.type === 'addSalary' ? 'Add Salary' :
    'Transfer Funds';

  return (
    <div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/60 backdrop-blur-sm"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="animate-slide-up bg-bg-elevated border border-glass-border rounded-t-2xl md:rounded-2xl w-full max-w-md max-h-[85vh] overflow-y-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-xl font-semibold text-text-primary">{title}</h2>
          <button ref={firstFocusRef} onClick={onClose} aria-label="Close modal" className="p-1 rounded-lg hover:bg-white/10 text-text-muted transition-colors">
            <X size={20} />
          </button>
        </div>
        {modal.type === 'addWallet' && <AddWalletForm onSubmit={onAddWallet} onClose={onClose} />}
        {modal.type === 'addTransaction' && <AddTransactionForm wallets={wallets} onSubmit={onAddTransaction} onClose={onClose} />}
        {modal.type === 'addSalary' && <AddSalaryForm onSubmit={onAddSalary} onClose={onClose} />}
        {modal.type === 'transfer' && <TransferForm wallets={wallets} fromWalletId={modal.fromWalletId} rates={rates} onSubmit={onTransfer} onClose={onClose} />}
      </div>
    </div>
  );
});

// ━━━ Form Components ━━━
const inputClass = 'w-full bg-bg-primary border border-glass-border rounded-lg px-4 py-2.5 text-sm font-sans text-text-primary placeholder:text-text-disabled focus:outline-none focus:border-accent-gold/50 transition-colors';
const labelClass = 'block text-xs font-sans font-medium text-text-muted mb-1.5';
const btnClass = 'w-full py-3 rounded-lg font-sans font-semibold text-sm transition-all duration-200';

function AddWalletForm({ onSubmit, onClose }: { onSubmit: (w: WalletT) => void; onClose: () => void }) {
  const [name, setName] = useState('');
  const [currency, setCurrency] = useState<Currency>('IQD');
  const [balance, setBalance] = useState('');
  const [emoji, setEmoji] = useState('💳');
  const EMOJIS = ['💳', '💰', '💵', '🏦', '💎', '🔷', '🪙', '💸'];
  const COLORS = ['#F5C842', '#3DDC84', '#4FA8FF', '#FF5A5A', '#A78BFA', '#F472B6'];
  const [color, setColor] = useState(COLORS[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !balance.trim()) return;
    const parsed = parseFloat(balance);
    if (isNaN(parsed) || parsed < 0) return;
    onSubmit({
      id: generateId(),
      name: name.trim(),
      currency,
      balance: parsed,
      color,
      emoji,
      createdAt: new Date().toISOString(),
    });
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className={labelClass}>Wallet Name</label>
        <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Savings Account" required />
      </div>
      <div>
        <label className={labelClass}>Currency</label>
        <select className={inputClass} value={currency} onChange={(e) => setCurrency(e.target.value as Currency)}>
          {CURRENCIES.map((c) => <option key={c} value={c}>{CURRENCY_FLAGS[c]} {c}</option>)}
        </select>
      </div>
      <div>
        <label className={labelClass}>Initial Balance</label>
        <input className={inputClass} type="number" min="0" step="0.01" value={balance} onChange={(e) => setBalance(e.target.value)} placeholder="0.00" required />
      </div>
      <div>
        <label className={labelClass}>Emoji</label>
        <div className="flex gap-2 flex-wrap">
          {EMOJIS.map((em) => (
            <button key={em} type="button" onClick={() => setEmoji(em)} className={clsx('text-2xl p-2 rounded-lg transition-all', emoji === em ? 'bg-accent-gold/20 ring-1 ring-accent-gold' : 'hover:bg-white/5')}>
              {em}
            </button>
          ))}
        </div>
      </div>
      <div>
        <label className={labelClass}>Color</label>
        <div className="flex gap-2">
          {COLORS.map((c) => (
            <button key={c} type="button" onClick={() => setColor(c)} className={clsx('w-8 h-8 rounded-full transition-all', color === c ? 'ring-2 ring-offset-2 ring-offset-bg-elevated ring-accent-gold' : '')} style={{ backgroundColor: c }} />
          ))}
        </div>
      </div>
      <button type="submit" className={clsx(btnClass, 'bg-accent-gold text-bg-primary hover:bg-accent-gold-dim')}>Create Wallet</button>
    </form>
  );
}

function AddTransactionForm({ wallets, onSubmit, onClose }: {
  wallets: WalletT[];
  onSubmit: (t: { type: TransactionType; amount: number; currency: Currency; category: TransactionCategory; walletId: string; note: string }) => void;
  onClose: () => void;
}) {
  const [type, setType] = useState<TransactionType>('expense');
  const [category, setCategory] = useState<TransactionCategory>('Food');
  const [amount, setAmount] = useState('');
  const [walletId, setWalletId] = useState(wallets[0]?.id ?? '');
  const [note, setNote] = useState('');

  const selectedWallet = wallets.find((w) => w.id === walletId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseFloat(amount);
    if (isNaN(parsed) || parsed <= 0 || !walletId) return;
    if (type === 'expense' && selectedWallet && parsed > selectedWallet.balance) return;
    onSubmit({ type, amount: parsed, currency: selectedWallet?.currency ?? 'USD', category, walletId, note: note.trim() });
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex gap-2">
        {(['income', 'expense'] as const).map((t) => (
          <button key={t} type="button" onClick={() => setType(t)} className={clsx('flex-1 py-2.5 rounded-lg text-sm font-sans font-medium transition-all border', type === t ? (t === 'income' ? 'border-success bg-success/10 text-success' : 'border-error bg-error/10 text-error') : 'border-glass-border text-text-muted hover:border-text-muted')}>
            {t === 'income' ? '+ Income' : '- Expense'}
          </button>
        ))}
      </div>
      <div>
        <label className={labelClass}>Wallet</label>
        <select className={inputClass} value={walletId} onChange={(e) => setWalletId(e.target.value)}>
          {wallets.map((w) => <option key={w.id} value={w.id}>{w.emoji} {w.name} ({CURRENCY_SYMBOLS[w.currency]}{formatNumber(w.balance, w.currency)})</option>)}
        </select>
      </div>
      <div>
        <label className={labelClass}>Category</label>
        <select className={inputClass} value={category} onChange={(e) => setCategory(e.target.value as TransactionCategory)}>
          {TRANSACTION_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
      <div>
        <label className={labelClass}>Amount ({selectedWallet ? CURRENCY_SYMBOLS[selectedWallet.currency] : ''})</label>
        <input className={inputClass} type="number" min="0.01" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" required />
        {type === 'expense' && selectedWallet && parseFloat(amount) > selectedWallet.balance && (
          <p className="text-xs text-error mt-1">Insufficient balance</p>
        )}
      </div>
      <div>
        <label className={labelClass}>Note</label>
        <input className={inputClass} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Description..." />
      </div>
      <button type="submit" className={clsx(btnClass, type === 'income' ? 'bg-success text-bg-primary hover:bg-success/80' : 'bg-error text-white hover:bg-error/80')}>
        {type === 'income' ? 'Add Income' : 'Add Expense'}
      </button>
    </form>
  );
}

function AddSalaryForm({ onSubmit, onClose }: {
  onSubmit: (s: { amount: number; currency: Currency; source: string; date: string }) => void;
  onClose: () => void;
}) {
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState<Currency>('IQD');
  const [source, setSource] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseFloat(amount);
    if (isNaN(parsed) || parsed <= 0 || !source.trim() || !date) return;
    onSubmit({ amount: parsed, currency, source: source.trim(), date: new Date(date).toISOString() });
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className={labelClass}>Amount</label>
        <input className={inputClass} type="number" min="0.01" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" required />
      </div>
      <div>
        <label className={labelClass}>Currency</label>
        <select className={inputClass} value={currency} onChange={(e) => setCurrency(e.target.value as Currency)}>
          {CURRENCIES.map((c) => <option key={c} value={c}>{CURRENCY_FLAGS[c]} {c}</option>)}
        </select>
      </div>
      <div>
        <label className={labelClass}>Source</label>
        <input className={inputClass} value={source} onChange={(e) => setSource(e.target.value)} placeholder="e.g. Koya University" required />
      </div>
      <div>
        <label className={labelClass}>Date</label>
        <input className={inputClass} type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
      </div>
      <button type="submit" className={clsx(btnClass, 'bg-accent-gold text-bg-primary hover:bg-accent-gold-dim')}>Add Salary Entry</button>
    </form>
  );
}

function TransferForm({ wallets, fromWalletId, rates, onSubmit, onClose }: {
  wallets: WalletT[];
  fromWalletId: string;
  rates: ExchangeRates;
  onSubmit: (fromId: string, toId: string, amount: number) => void;
  onClose: () => void;
}) {
  const otherWallets = wallets.filter((w) => w.id !== fromWalletId);
  const fromWallet = wallets.find((w) => w.id === fromWalletId);
  const [toId, setToId] = useState(otherWallets[0]?.id ?? '');
  const [amount, setAmount] = useState('');
  const { convert } = useConverter(rates);
  const toWallet = wallets.find((w) => w.id === toId);

  const parsed = parseFloat(amount);
  const isValid = !isNaN(parsed) && parsed > 0 && fromWallet && parsed <= fromWallet.balance && toId;
  const preview = isValid && fromWallet && toWallet ? convert(parsed, fromWallet.currency, toWallet.currency) : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;
    onSubmit(fromWalletId, toId, parsed);
    onClose();
  };

  if (!fromWallet || otherWallets.length === 0) {
    return <p className="text-text-muted text-sm font-sans">Need at least two wallets to transfer.</p>;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="bg-bg-primary rounded-lg p-4 border border-glass-border">
        <p className="text-xs text-text-muted font-sans mb-1">From</p>
        <p className="text-text-primary font-sans font-medium">{fromWallet.emoji} {fromWallet.name}</p>
        <p className="text-xs text-text-muted font-mono mt-1">Balance: {CURRENCY_SYMBOLS[fromWallet.currency]}{formatNumber(fromWallet.balance, fromWallet.currency)}</p>
      </div>
      <div className="flex justify-center"><ArrowRightLeft size={20} className="text-accent-gold" /></div>
      <div>
        <label className={labelClass}>To Wallet</label>
        <select className={inputClass} value={toId} onChange={(e) => setToId(e.target.value)}>
          {otherWallets.map((w) => <option key={w.id} value={w.id}>{w.emoji} {w.name} ({w.currency})</option>)}
        </select>
      </div>
      <div>
        <label className={labelClass}>Amount ({CURRENCY_SYMBOLS[fromWallet.currency]})</label>
        <input className={inputClass} type="number" min="0.01" step="0.01" max={fromWallet.balance} value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" required />
        {parsed > fromWallet.balance && <p className="text-xs text-error mt-1">Exceeds wallet balance</p>}
      </div>
      {isValid && toWallet && preview > 0 && (
        <div className="bg-success/10 border border-success/20 rounded-lg p-3 text-center">
          <p className="text-xs text-text-muted font-sans">Recipient gets</p>
          <p className="text-lg font-mono font-medium text-success">{CURRENCY_SYMBOLS[toWallet.currency]}{formatNumber(preview, toWallet.currency)}</p>
        </div>
      )}
      <button type="submit" disabled={!isValid} className={clsx(btnClass, isValid ? 'bg-accent-gold text-bg-primary hover:bg-accent-gold-dim' : 'bg-text-disabled text-text-muted cursor-not-allowed')}>
        Transfer
      </button>
    </form>
  );
}

// ━━━ Empty State ━━━
interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

export const EmptyState = memo(function EmptyState({ icon, title, description }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 rounded-2xl bg-bg-elevated border border-glass-border flex items-center justify-center mb-4 text-text-disabled">
        {icon}
      </div>
      <h3 className="font-sans font-medium text-text-primary mb-1">{title}</h3>
      <p className="text-sm text-text-muted font-sans max-w-xs">{description}</p>
    </div>
  );
});

// ━━━ Skeleton Loader ━━━
export const Skeleton = memo(function Skeleton({ className }: { className?: string }) {
  return <div className={clsx('animate-pulse bg-bg-elevated rounded-lg', className)} />;
});

// ━━━ Stat Card ━━━
interface StatCardProps {
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
  color?: string;
  isCurrency?: boolean;
}

export const StatCard = memo(function StatCard({ label, value, prefix = '', suffix = '', color, isCurrency }: StatCardProps) {
  const animated = useCountUp(value);
  const display = isCurrency ? formatNumber(animated) : animated.toFixed(1);

  return (
    <div className="bg-bg-surface border border-glass-border rounded-xl p-5 hover:border-accent-gold/20 transition-all duration-300">
      <p className="text-xs text-text-muted font-sans mb-2">{label}</p>
      <p className="text-2xl font-mono font-medium" style={{ color: color ?? '#E8E8F0' }}>
        {prefix}{display}{suffix}
      </p>
    </div>
  );
});

// Re-export Plus icon for pages
export { Plus, ArrowRightLeft };
