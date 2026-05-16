import React, { memo } from 'react';
import type { ExchangeRates, Currency } from '../types';
import { CURRENCY_FLAGS, ALL_RATE_CURRENCIES, formatNumber } from '../constants';
import { useConverter } from '../hooks';
import { Skeleton } from '../components';

interface Props {
  rates: ExchangeRates;
  loading: boolean;
  updatedAt: Date | null;
}

export const RatesPage = memo(function RatesPage({ rates, loading, updatedAt }: Props) {
  const { convert } = useConverter(rates);
  const hasRates = Object.keys(rates).length > 0;

  const iqd1000 = [
    { currency: 'USD' as Currency, flag: '🇺🇸' },
    { currency: 'EUR' as Currency, flag: '🇪🇺' },
    { currency: 'GBP' as Currency, flag: '🇬🇧' },
    { currency: 'TRY' as Currency, flag: '🇹🇷' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-text-primary">Exchange Rates</h1>
          <p className="text-sm text-text-muted font-sans mt-1">Live currency data</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-success animate-pulse-dot" />
          <span className="text-xs text-text-muted font-sans">
            {updatedAt ? `Updated ${updatedAt.toLocaleTimeString()}` : 'Loading...'}
          </span>
        </div>
      </div>

      {/* IQD Spotlight */}
      <div className="bg-bg-surface border border-glass-border rounded-xl p-6">
        <div className="flex items-center gap-3 mb-5">
          <span className="text-3xl">🇮🇶</span>
          <div>
            <h2 className="font-sans font-semibold text-text-primary">IQD Spotlight</h2>
            <p className="text-xs text-text-muted font-sans">1,000 IQD converted</p>
          </div>
        </div>
        {!hasRates || loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-24" />)}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {iqd1000.map(({ currency, flag }) => {
              const value = convert(1000, 'IQD', currency);
              return (
                <div key={currency} className="bg-bg-primary border border-glass-border rounded-xl p-4 text-center hover:border-accent-gold/20 transition-all">
                  <span className="text-2xl">{flag}</span>
                  <p className="text-xs text-text-muted font-sans mt-2 mb-1">{currency}</p>
                  <p className="font-mono font-medium text-accent-gold text-lg">{formatNumber(value, currency)}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* All Rates Grid */}
      <div className="bg-bg-surface border border-glass-border rounded-xl p-6">
        <h2 className="font-sans font-semibold text-text-primary mb-4">All Rates vs 1 USD</h2>
        {!hasRates || loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 12 }, (_, i) => <Skeleton key={i} className="h-20" />)}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {ALL_RATE_CURRENCIES.map((c) => {
              const rate = rates[c];
              if (rate === undefined) return null;
              const flag = CURRENCY_FLAGS[c as Currency] ?? '🌐';
              return (
                <div key={c} className="bg-bg-primary border border-glass-border rounded-xl p-4 hover:border-accent-gold/20 transition-all">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg">{flag}</span>
                    <span className="text-sm font-sans font-medium text-text-primary">{c}</span>
                  </div>
                  <p className="font-mono text-text-primary">{formatNumber(rate, c as Currency)}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
});
