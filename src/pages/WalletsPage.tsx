import React, { memo, useState, useCallback } from 'react';
import { Plus, Trash2, Wallet } from 'lucide-react';
import clsx from 'clsx';
import type { Wallet as WalletT, ExchangeRates, ModalType } from '../types';
import { CURRENCY_SYMBOLS, formatNumber } from '../constants';
import { useConverter } from '../hooks';
import { EmptyState } from '../components';

interface Props {
  wallets: WalletT[];
  rates: ExchangeRates;
  setModal: (m: ModalType) => void;
  onDeleteWallet: (id: string) => void;
}

export const WalletsPage = memo(function WalletsPage({ wallets, rates, setModal, onDeleteWallet }: Props) {
  const { toUSD } = useConverter(rates);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const handleDelete = useCallback((id: string) => {
    if (confirmDelete === id) {
      onDeleteWallet(id);
      setConfirmDelete(null);
    } else {
      setConfirmDelete(id);
    }
  }, [confirmDelete, onDeleteWallet]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-text-primary">Wallets</h1>
          <p className="text-sm text-text-muted font-sans mt-1">Manage your accounts</p>
        </div>
        <button
          onClick={() => setModal({ type: 'addWallet' })}
          aria-label="Add new wallet"
          className="flex items-center gap-2 bg-accent-gold text-bg-primary px-4 py-2.5 rounded-lg font-sans font-semibold text-sm hover:bg-accent-gold-dim transition-colors"
        >
          <Plus size={16} /> New Wallet
        </button>
      </div>

      {wallets.length === 0 ? (
        <EmptyState icon={<Wallet size={28} />} title="No Wallets" description="Create your first wallet to start managing your finances." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {wallets.map((w) => {
            const usd = toUSD(w.balance, w.currency);
            return (
              <div
                key={w.id}
                className="bg-bg-surface border border-glass-border rounded-xl p-6 hover:-translate-y-1 transition-all duration-300 group"
                style={{ borderTopColor: w.color, borderTopWidth: '2px' }}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{w.emoji}</span>
                    <div>
                      <p className="font-sans font-semibold text-text-primary">{w.name}</p>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full border border-glass-border text-text-muted">{w.currency}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDelete(w.id)}
                    aria-label={confirmDelete === w.id ? `Confirm delete ${w.name}` : `Delete ${w.name}`}
                    className={clsx(
                      'p-2 rounded-lg transition-all text-sm',
                      confirmDelete === w.id ? 'bg-error/20 text-error' : 'text-text-disabled hover:text-error hover:bg-error/10 opacity-0 group-hover:opacity-100',
                    )}
                  >
                    {confirmDelete === w.id ? <span className="text-xs font-sans">Confirm?</span> : <Trash2 size={14} />}
                  </button>
                </div>
                <p className="text-2xl font-mono font-medium text-text-primary mb-1">
                  {CURRENCY_SYMBOLS[w.currency]}{formatNumber(w.balance, w.currency)}
                </p>
                <p className="text-sm font-mono text-text-muted">≈ ${formatNumber(usd)}</p>
                <div className="flex gap-2 mt-4">
                  <button
                    onClick={() => setModal({ type: 'transfer', fromWalletId: w.id })}
                    aria-label={`Transfer from ${w.name}`}
                    className="flex-1 py-2 rounded-lg border border-glass-border text-xs font-sans text-text-muted hover:border-accent-gold/40 hover:text-accent-gold transition-all"
                  >
                    Transfer
                  </button>
                </div>
                <p className="text-[10px] text-text-disabled font-sans mt-3">Created {new Date(w.createdAt).toLocaleDateString()}</p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
});
