import React, { memo, useState, useCallback } from 'react';
import { Plus, Copy, ArrowLeftRight } from 'lucide-react';
import clsx from 'clsx';
import type { Transaction, Wallet, TransactionCategory, TransactionType, ModalType } from '../types';
import { CURRENCY_SYMBOLS, CATEGORY_ICONS, TRANSACTION_CATEGORIES, formatNumber } from '../constants';
import { EmptyState } from '../components';

interface Props {
  transactions: Transaction[];
  wallets: Wallet[];
  setModal: (m: ModalType) => void;
  showToast: (msg: string, type: 'success' | 'error' | 'info') => void;
}

export const TransactionsPage = memo(function TransactionsPage({ transactions, wallets, setModal, showToast }: Props) {
  const [filterType, setFilterType] = useState<TransactionType | 'all'>('all');
  const [filterCat, setFilterCat] = useState<TransactionCategory | 'all'>('all');

  const filtered = transactions
    .filter((t) => filterType === 'all' || t.type === filterType)
    .filter((t) => filterCat === 'all' || t.category === filterCat)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const walletMap = new Map(wallets.map((w) => [w.id, w]));

  const handleExport = useCallback(async () => {
    const lines = filtered.map((t) => {
      const w = walletMap.get(t.walletId);
      return `${new Date(t.date).toLocaleDateString()} | ${t.type.toUpperCase()} | ${t.category} | ${CURRENCY_SYMBOLS[t.currency]}${formatNumber(t.amount, t.currency)} | ${w?.name ?? 'Unknown'} | ${t.note}`;
    });
    const text = `VAULTA Transaction Summary\n${'='.repeat(40)}\n${lines.join('\n')}`;
    try {
      await navigator.clipboard.writeText(text);
      showToast('Summary copied to clipboard!', 'success');
    } catch {
      showToast('Failed to copy', 'error');
    }
  }, [filtered, walletMap, showToast]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold text-text-primary">Transactions</h1>
          <p className="text-sm text-text-muted font-sans mt-1">{filtered.length} transactions</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleExport}
            aria-label="Export transaction summary"
            className="flex items-center gap-2 border border-glass-border text-text-muted px-4 py-2.5 rounded-lg font-sans text-sm hover:border-accent-gold/40 hover:text-accent-gold transition-all"
          >
            <Copy size={14} /> Export
          </button>
          <button
            onClick={() => setModal({ type: 'addTransaction' })}
            aria-label="Add new transaction"
            className="flex items-center gap-2 bg-accent-gold text-bg-primary px-4 py-2.5 rounded-lg font-sans font-semibold text-sm hover:bg-accent-gold-dim transition-colors"
          >
            <Plus size={16} /> New
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <select
          className="bg-bg-surface border border-glass-border rounded-lg px-3 py-2 text-sm font-sans text-text-primary focus:outline-none focus:border-accent-gold/50"
          value={filterType}
          onChange={(e) => setFilterType(e.target.value as TransactionType | 'all')}
          aria-label="Filter by type"
        >
          <option value="all">All Types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
        <select
          className="bg-bg-surface border border-glass-border rounded-lg px-3 py-2 text-sm font-sans text-text-primary focus:outline-none focus:border-accent-gold/50"
          value={filterCat}
          onChange={(e) => setFilterCat(e.target.value as TransactionCategory | 'all')}
          aria-label="Filter by category"
        >
          <option value="all">All Categories</option>
          {TRANSACTION_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <EmptyState icon={<ArrowLeftRight size={28} />} title="No Transactions" description="Add your first transaction to start tracking." />
      ) : (
        <div className="space-y-2">
          {filtered.map((tx) => {
            const w = walletMap.get(tx.walletId);
            return (
              <div key={tx.id} className="bg-bg-surface border border-glass-border rounded-xl px-5 py-4 flex items-center gap-4 hover:border-accent-gold/10 transition-all">
                <div className="w-10 h-10 rounded-xl bg-bg-elevated flex items-center justify-center text-lg flex-shrink-0">
                  {CATEGORY_ICONS[tx.category]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-sans font-medium text-text-primary truncate">{tx.note || tx.category}</p>
                    <span className={clsx('text-[10px] font-sans px-1.5 py-0.5 rounded-full', tx.type === 'income' ? 'bg-success/10 text-success' : 'bg-error/10 text-error')}>
                      {tx.type}
                    </span>
                  </div>
                  <p className="text-xs text-text-muted font-sans mt-0.5">
                    {tx.category} · {w?.emoji} {w?.name ?? 'Unknown'} · {new Date(tx.date).toLocaleDateString()}
                  </p>
                </div>
                <p className={clsx('text-sm font-mono font-medium flex-shrink-0', tx.type === 'income' ? 'text-success' : 'text-error')}>
                  {tx.type === 'income' ? '+' : '-'}{CURRENCY_SYMBOLS[tx.currency]}{formatNumber(tx.amount, tx.currency)}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
});
