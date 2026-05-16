import React, { memo, useState, useCallback } from 'react';
import { RadialBarChart, RadialBar, Tooltip as RTooltip, ResponsiveContainer } from 'recharts';
import { ArrowRightLeft, TrendingUp, TrendingDown, PiggyBank, DollarSign } from 'lucide-react';
import clsx from 'clsx';
import type { Wallet, Transaction, ExchangeRates, Currency, ModalType } from '../types';
import { CURRENCY_SYMBOLS, CURRENCY_FLAGS, CATEGORY_ICONS, BUDGET_PLAN, formatNumber, formatCompact } from '../constants';
import { useCountUp, useConverter, useWalletStats } from '../hooks';
import { Skeleton } from '../components';

interface Props {
  wallets: Wallet[];
  transactions: Transaction[];
  rates: ExchangeRates;
  ratesLoading: boolean;
  setModal: (m: ModalType) => void;
}

const AnimatedStat = memo(function AnimatedStat({ label, value, prefix, suffix, icon, color }: {
  label: string; value: number; prefix?: string; suffix?: string; icon: React.ReactNode; color: string;
}) {
  const animated = useCountUp(value);
  const display = suffix === '%' ? animated.toFixed(1) : formatCompact(animated);
  return (
    <div className="bg-bg-surface border border-glass-border rounded-xl p-5 hover:border-accent-gold/20 transition-all duration-300 group">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs text-text-muted font-sans uppercase tracking-wider">{label}</p>
        <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: color + '1A' }}>
          {icon}
        </div>
      </div>
      <p className="text-2xl font-mono font-medium text-text-primary">{prefix}{display}{suffix}</p>
    </div>
  );
});

const WalletCard = memo(function WalletCard({ wallet, usdValue, onTransfer }: {
  wallet: Wallet; usdValue: number; onTransfer: () => void;
}) {
  return (
    <div
      className="min-w-[220px] bg-bg-surface border border-glass-border rounded-xl p-5 hover:-translate-y-1 transition-all duration-300 cursor-pointer group flex-shrink-0"
      style={{ ['--card-color' as string]: wallet.color }}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-2xl">{wallet.emoji}</span>
        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full border border-glass-border text-text-muted">{wallet.currency}</span>
      </div>
      <p className="text-sm font-sans text-text-muted mb-1">{wallet.name}</p>
      <p className="text-xl font-mono font-medium text-text-primary">{CURRENCY_SYMBOLS[wallet.currency]}{formatNumber(wallet.balance, wallet.currency)}</p>
      <p className="text-xs font-mono text-text-muted mt-1">≈ ${formatNumber(usdValue)}</p>
      <button
        onClick={(e) => { e.stopPropagation(); onTransfer(); }}
        aria-label={`Transfer from ${wallet.name}`}
        className="mt-3 w-full py-1.5 rounded-lg border border-glass-border text-xs font-sans text-text-muted hover:border-accent-gold/40 hover:text-accent-gold transition-all flex items-center justify-center gap-1"
      >
        <ArrowRightLeft size={12} /> Transfer
      </button>
    </div>
  );
});

export const DashboardPage = memo(function DashboardPage({ wallets, transactions, rates, ratesLoading, setModal }: Props) {
  const { toUSD, convert } = useConverter(rates);
  const stats = useWalletStats(wallets, transactions, rates);
  const [convFrom, setConvFrom] = useState<Currency>('IQD');
  const [convTo, setConvTo] = useState<Currency>('USD');
  const [convAmt, setConvAmt] = useState('1000');
  const [swapRotation, setSwapRotation] = useState(0);

  const handleSwap = useCallback(() => {
    setConvFrom(convTo);
    setConvTo(convFrom);
    setSwapRotation((r) => r + 180);
  }, [convFrom, convTo]);

  const converted = convert(parseFloat(convAmt) || 0, convFrom, convTo);
  const recentTx = [...transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5);

  const donutData = BUDGET_PLAN.map((b) => ({
    name: b.name,
    value: b.pct,
    fill: b.color,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-text-primary">Dashboard</h1>
        <p className="text-sm text-text-muted font-sans mt-1">Welcome back to VAULTA</p>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <AnimatedStat label="Net Worth" value={stats.totalNetWorthUSD} prefix="$" icon={<DollarSign size={16} className="text-accent-gold" />} color="#F5C842" />
        <AnimatedStat label="Monthly Income" value={stats.monthlyIncome} prefix="$" icon={<TrendingUp size={16} className="text-success" />} color="#3DDC84" />
        <AnimatedStat label="Monthly Expenses" value={stats.monthlyExpenses} prefix="$" icon={<TrendingDown size={16} className="text-error" />} color="#FF5A5A" />
        <AnimatedStat label="Savings Rate" value={stats.savingsRate} suffix="%" icon={<PiggyBank size={16} className="text-info" />} color="#4FA8FF" />
      </div>

      {/* Wallet Scroll */}
      <div>
        <h2 className="font-sans font-semibold text-text-primary mb-3">Wallets</h2>
        <div className="flex gap-4 overflow-x-auto pb-2 -mx-1 px-1">
          {wallets.map((w) => (
            <WalletCard key={w.id} wallet={w} usdValue={toUSD(w.balance, w.currency)} onTransfer={() => setModal({ type: 'transfer', fromWalletId: w.id })} />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Live Converter */}
        <div className="bg-bg-surface border border-glass-border rounded-xl p-5">
          <h3 className="font-sans font-semibold text-text-primary text-sm mb-4">Quick Converter</h3>
          {ratesLoading ? (
            <div className="space-y-3"><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /></div>
          ) : (
            <div className="space-y-3">
              <div className="flex gap-2 items-center">
                <input
                  className="flex-1 bg-bg-primary border border-glass-border rounded-lg px-3 py-2 text-sm font-mono text-text-primary focus:outline-none focus:border-accent-gold/50"
                  type="number" value={convAmt} onChange={(e) => setConvAmt(e.target.value)}
                  aria-label="Amount to convert"
                />
                <select className="bg-bg-primary border border-glass-border rounded-lg px-2 py-2 text-sm font-sans text-text-primary" value={convFrom} onChange={(e) => setConvFrom(e.target.value as Currency)}>
                  {(['IQD','USD','EUR','GBP','TRY'] as Currency[]).map((c) => <option key={c} value={c}>{CURRENCY_FLAGS[c]} {c}</option>)}
                </select>
              </div>
              <div className="flex justify-center">
                <button
                  onClick={handleSwap}
                  aria-label="Swap currencies"
                  className="w-8 h-8 rounded-full bg-bg-elevated border border-glass-border flex items-center justify-center text-accent-gold hover:bg-accent-gold/10 transition-all"
                  style={{ transform: `rotate(${swapRotation}deg)`, transition: 'transform 0.4s ease' }}
                >
                  ⇄
                </button>
              </div>
              <div className="flex gap-2 items-center">
                <div className="flex-1 bg-bg-primary border border-glass-border rounded-lg px-3 py-2 text-sm font-mono text-accent-gold">
                  {formatNumber(converted, convTo)}
                </div>
                <select className="bg-bg-primary border border-glass-border rounded-lg px-2 py-2 text-sm font-sans text-text-primary" value={convTo} onChange={(e) => setConvTo(e.target.value as Currency)}>
                  {(['IQD','USD','EUR','GBP','TRY'] as Currency[]).map((c) => <option key={c} value={c}>{CURRENCY_FLAGS[c]} {c}</option>)}
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Recent Transactions */}
        <div className="bg-bg-surface border border-glass-border rounded-xl p-5">
          <h3 className="font-sans font-semibold text-text-primary text-sm mb-4">Recent Transactions</h3>
          {recentTx.length === 0 ? (
            <p className="text-sm text-text-muted font-sans text-center py-8">No transactions yet</p>
          ) : (
            <div className="space-y-3">
              {recentTx.map((tx) => (
                <div key={tx.id} className="flex items-center gap-3">
                  <span className="text-lg">{CATEGORY_ICONS[tx.category]}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-sans text-text-primary truncate">{tx.note || tx.category}</p>
                    <p className="text-xs text-text-muted font-sans">{new Date(tx.date).toLocaleDateString()}</p>
                  </div>
                  <p className={clsx('text-sm font-mono font-medium', tx.type === 'income' ? 'text-success' : 'text-error')}>
                    {tx.type === 'income' ? '+' : '-'}{CURRENCY_SYMBOLS[tx.currency]}{formatNumber(tx.amount, tx.currency)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Budget Donut */}
        <div className="bg-bg-surface border border-glass-border rounded-xl p-5">
          <h3 className="font-sans font-semibold text-text-primary text-sm mb-4">Budget Split</h3>
          <ResponsiveContainer width="100%" height={180}>
            <RadialBarChart cx="50%" cy="50%" innerRadius="40%" outerRadius="90%" data={donutData} startAngle={180} endAngle={-180}>
              <RadialBar dataKey="value" cornerRadius={6} />
              <RTooltip
                contentStyle={{ backgroundColor: '#181B23', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', fontSize: '12px', fontFamily: 'Sora' }}
                itemStyle={{ color: '#E8E8F0' }}
                formatter={(value: unknown, name: unknown) => [`${value}%`, String(name)]}
              />
            </RadialBarChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap gap-3 mt-2 justify-center">
            {BUDGET_PLAN.map((b) => (
              <div key={b.name} className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: b.color }} />
                <span className="text-xs font-sans text-text-muted">{b.name} {b.pct}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
});
