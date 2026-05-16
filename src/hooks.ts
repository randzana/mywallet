import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import type { ExchangeRates, RatesState, Toast, ToastType, Wallet, Transaction, Currency } from './types';
import { generateId } from './constants';

// ━━━ useLocalStorage ━━━
export function useLocalStorage<T>(key: string, initialValue: T): [T, (val: T) => void] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? (JSON.parse(item) as T) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const setValue = useCallback(
    (value: T) => {
      setStoredValue(value);
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
      } catch {
        // Storage full or unavailable — fail silently
      }
    },
    [key],
  );

  return [storedValue, setValue];
}

// ━━━ useCurrencyRates ━━━
export function useCurrencyRates(): RatesState {
  const [state, setState] = useState<RatesState>({ status: 'idle' });
  const cachedRatesRef = useRef<ExchangeRates>({});
  const cachedAtRef = useRef<Date>(new Date());

  useEffect(() => {
    const controller = new AbortController();

    const fetchRates = async () => {
      setState((prev) => {
        if (prev.status === 'success' || prev.status === 'error') {
          return prev; // keep previous data visible while refreshing
        }
        return { status: 'loading' };
      });

      try {
        const res = await fetch('https://api.exchangerate-api.com/v4/latest/USD', {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data: { rates: ExchangeRates } = await res.json();
        const rates: ExchangeRates = { ...data.rates, USDT: 1 };
        cachedRatesRef.current = rates;
        cachedAtRef.current = new Date();
        setState({ status: 'success', rates, updatedAt: new Date() });
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        const errorMsg = err instanceof Error ? err.message : 'Unknown error';
        // Fallback to cached rates
        if (Object.keys(cachedRatesRef.current).length > 0) {
          setState({
            status: 'error',
            rates: cachedRatesRef.current,
            updatedAt: cachedAtRef.current,
            error: errorMsg,
          });
        } else {
          setState({
            status: 'error',
            rates: { USD: 1, IQD: 1310, EUR: 0.92, GBP: 0.79, TRY: 38.5, SAR: 3.75, AED: 3.67, USDT: 1 },
            updatedAt: new Date(),
            error: errorMsg,
          });
        }
      }
    };

    fetchRates();
    const interval = setInterval(fetchRates, 60_000);

    return () => {
      controller.abort();
      clearInterval(interval);
    };
  }, []);

  return state;
}

// ━━━ useToast ━━━
export function useToast(): { toasts: Toast[]; showToast: (msg: string, type: ToastType) => void } {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback((message: string, type: ToastType) => {
    const id = generateId();
    const toast: Toast = { id, message, type };
    setToasts((prev) => [...prev, toast]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  return { toasts, showToast };
}

// ━━━ useConverter ━━━
export function useConverter(rates: ExchangeRates) {
  return useMemo(() => {
    const toUSD = (amount: number, currency: Currency): number => {
      const rate = rates[currency];
      if (!rate || rate === 0) return 0;
      return amount / rate;
    };

    const fromUSD = (amount: number, currency: Currency): number => {
      const rate = rates[currency];
      if (!rate) return 0;
      return amount * rate;
    };

    const convert = (amount: number, from: Currency, to: Currency): number => {
      return fromUSD(toUSD(amount, from), to);
    };

    return { toUSD, fromUSD, convert };
  }, [rates]);
}

// ━━━ useWalletStats ━━━
export function useWalletStats(
  wallets: Wallet[],
  transactions: Transaction[],
  rates: ExchangeRates,
): { totalNetWorthUSD: number; monthlyIncome: number; monthlyExpenses: number; savingsRate: number } {
  return useMemo(() => {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const totalNetWorthUSD = wallets.reduce((sum, w) => {
      const rate = rates[w.currency];
      if (!rate || rate === 0) return sum;
      return sum + w.balance / rate;
    }, 0);

    const thisMonthTx = transactions.filter((t) => new Date(t.date) >= startOfMonth);

    const monthlyIncome = thisMonthTx
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => {
        const rate = rates[t.currency];
        if (!rate || rate === 0) return sum;
        return sum + t.amount / rate;
      }, 0);

    const monthlyExpenses = thisMonthTx
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => {
        const rate = rates[t.currency];
        if (!rate || rate === 0) return sum;
        return sum + t.amount / rate;
      }, 0);

    const savingsRate = monthlyIncome > 0 ? ((monthlyIncome - monthlyExpenses) / monthlyIncome) * 100 : 0;

    return { totalNetWorthUSD, monthlyIncome, monthlyExpenses, savingsRate };
  }, [wallets, transactions, rates]);
}

// ━━━ useCountUp ━━━
export function useCountUp(target: number, duration: number = 1200): number {
  const [value, setValue] = useState(0);
  const prevTarget = useRef(0);

  useEffect(() => {
    const start = prevTarget.current;
    prevTarget.current = target;
    const diff = target - start;
    if (Math.abs(diff) < 0.01) {
      setValue(target);
      return;
    }

    let startTime: number | null = null;
    let frameId: number;

    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(start + diff * eased);

      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      } else {
        setValue(target);
      }
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [target, duration]);

  return value;
}
