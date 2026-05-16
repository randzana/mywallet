import React, { memo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Plus, Briefcase } from 'lucide-react';
import type { SalaryEntry, ExchangeRates, ModalType } from '../types';
import { CURRENCY_SYMBOLS, BUDGET_PLAN, formatNumber } from '../constants';
import { useConverter } from '../hooks';
import { EmptyState } from '../components';

interface Props {
  salaries: SalaryEntry[];
  rates: ExchangeRates;
  setModal: (m: ModalType) => void;
}

export const SalaryPage = memo(function SalaryPage({ salaries, rates, setModal }: Props) {
  const { toUSD } = useConverter(rates);
  const sorted = [...salaries].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  const last6 = sorted.slice(-6);

  const chartData = last6.map((s) => ({
    month: new Date(s.date).toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
    amount: s.amount,
    usd: toUSD(s.amount, s.currency),
  }));

  const latestSalary = sorted.length > 0 ? sorted[sorted.length - 1] : null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-text-primary">Salary</h1>
          <p className="text-sm text-text-muted font-sans mt-1">Track your earnings</p>
        </div>
        <button
          onClick={() => setModal({ type: 'addSalary' })}
          aria-label="Add salary entry"
          className="flex items-center gap-2 bg-accent-gold text-bg-primary px-4 py-2.5 rounded-lg font-sans font-semibold text-sm hover:bg-accent-gold-dim transition-colors"
        >
          <Plus size={16} /> Add Entry
        </button>
      </div>

      {salaries.length === 0 ? (
        <EmptyState icon={<Briefcase size={28} />} title="No Salary Data" description="Add your first salary entry to see analytics." />
      ) : (
        <>
          {/* Chart */}
          <div className="bg-bg-surface border border-glass-border rounded-xl p-6">
            <h3 className="font-sans font-semibold text-text-primary text-sm mb-4">Last 6 Months</h3>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" tick={{ fill: '#8B8FA8', fontSize: 11, fontFamily: 'Sora' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#8B8FA8', fontSize: 11, fontFamily: 'DM Mono' }} axisLine={false} tickLine={false} tickFormatter={(v: number) => `${(v / 1000).toFixed(0)}K`} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#181B23', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', fontSize: '12px', fontFamily: 'Sora' }}
                  itemStyle={{ color: '#E8E8F0' }}
                  formatter={(value: unknown, name: unknown) => {
                    const n = Number(value);
                    if (String(name) === 'amount') return [`${formatNumber(n, 'IQD')} IQD`, 'Amount'];
                    return [`$${formatNumber(n)}`, 'USD Equiv.'];
                  }}
                />
                <Bar dataKey="amount" fill="#F5C842" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Budget Planner */}
          {latestSalary && (
            <div className="bg-bg-surface border border-glass-border rounded-xl p-6">
              <h3 className="font-sans font-semibold text-text-primary text-sm mb-1">Budget Planner</h3>
              <p className="text-xs text-text-muted font-sans mb-4">Based on latest salary: {CURRENCY_SYMBOLS[latestSalary.currency]}{formatNumber(latestSalary.amount, latestSalary.currency)}</p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {BUDGET_PLAN.map((b) => {
                  const amt = (latestSalary.amount * b.pct) / 100;
                  return (
                    <div key={b.name} className="bg-bg-primary border border-glass-border rounded-xl p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: b.color }} />
                        <p className="text-xs font-sans text-text-muted">{b.name} ({b.pct}%)</p>
                      </div>
                      <p className="font-mono font-medium text-text-primary text-lg">{CURRENCY_SYMBOLS[latestSalary.currency]}{formatNumber(amt, latestSalary.currency)}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Entry List */}
          <div className="bg-bg-surface border border-glass-border rounded-xl p-6">
            <h3 className="font-sans font-semibold text-text-primary text-sm mb-4">All Entries</h3>
            <div className="space-y-3">
              {[...salaries].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((s) => (
                <div key={s.id} className="flex items-center justify-between py-3 border-b border-glass-border last:border-0">
                  <div>
                    <p className="text-sm font-sans text-text-primary">{s.source}</p>
                    <p className="text-xs text-text-muted font-sans">{new Date(s.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long' })}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono font-medium text-accent-gold">{CURRENCY_SYMBOLS[s.currency]}{formatNumber(s.amount, s.currency)}</p>
                    <p className="text-xs font-mono text-text-muted">≈ ${formatNumber(toUSD(s.amount, s.currency))}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
});
