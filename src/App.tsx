import { useCallback, useMemo } from 'react';
import type { AppPage, ModalType, Wallet, Transaction, SalaryEntry, ExchangeRates, TransactionType, TransactionCategory, Currency } from './types';
import { SEED_WALLETS, SEED_TRANSACTIONS, SEED_SALARIES, generateId } from './constants';
import { useLocalStorage, useCurrencyRates, useToast, useConverter } from './hooks';
import { Sidebar, ToastContainer, Modal } from './components';
import { DashboardPage } from './pages/DashboardPage';
import { WalletsPage } from './pages/WalletsPage';
import { TransactionsPage } from './pages/TransactionsPage';
import { SalaryPage } from './pages/SalaryPage';
import { RatesPage } from './pages/RatesPage';

export default function App() {
  // ━━━ Navigation ━━━
  const [currentPage, setCurrentPage] = useLocalStorage<AppPage>('vaulta-page', 'dashboard');
  const [modal, setModal] = useLocalStorage<ModalType>('vaulta-modal', null);

  // ━━━ Data ━━━
  const [wallets, setWallets] = useLocalStorage<Wallet[]>('vaulta-wallets', SEED_WALLETS);
  const [transactions, setTransactions] = useLocalStorage<Transaction[]>('vaulta-transactions', SEED_TRANSACTIONS);
  const [salaries, setSalaries] = useLocalStorage<SalaryEntry[]>('vaulta-salaries', SEED_SALARIES);

  // ━━━ Rates ━━━
  const ratesState = useCurrencyRates();
  const rates: ExchangeRates = useMemo(() => {
    if (ratesState.status === 'success' || ratesState.status === 'error') return ratesState.rates;
    return { USD: 1, IQD: 1310, EUR: 0.92, GBP: 0.79, TRY: 38.5, SAR: 3.75, AED: 3.67, USDT: 1 };
  }, [ratesState]);
  const ratesLoading = ratesState.status === 'loading' || ratesState.status === 'idle';
  const ratesUpdatedAt = (ratesState.status === 'success' || ratesState.status === 'error') ? ratesState.updatedAt : null;

  // ━━━ Toast ━━━
  const { toasts, showToast } = useToast();

  // ━━━ Converter ━━━
  const { convert } = useConverter(rates);

  // ━━━ Actions ━━━
  const handleNavigate = useCallback((page: AppPage) => {
    setCurrentPage(page);
  }, [setCurrentPage]);

  const handleCloseModal = useCallback(() => {
    setModal(null);
  }, [setModal]);

  const handleSetModal = useCallback((m: ModalType) => {
    setModal(m);
  }, [setModal]);

  const handleAddWallet = useCallback((w: Wallet) => {
    setWallets([...wallets, w]);
    showToast(`Wallet "${w.name}" created!`, 'success');
  }, [wallets, setWallets, showToast]);

  const handleDeleteWallet = useCallback((id: string) => {
    setWallets(wallets.filter((w) => w.id !== id));
    setTransactions(transactions.filter((t) => t.walletId !== id));
    showToast('Wallet deleted', 'info');
  }, [wallets, transactions, setWallets, setTransactions, showToast]);

  const handleAddTransaction = useCallback((t: { type: TransactionType; amount: number; currency: Currency; category: TransactionCategory; walletId: string; note: string }) => {
    const newTx: Transaction = { ...t, id: generateId(), date: new Date().toISOString() };
    setTransactions([...transactions, newTx]);

    // Update wallet balance
    setWallets(wallets.map((w) => {
      if (w.id !== t.walletId) return w;
      const newBalance = t.type === 'income' ? w.balance + t.amount : Math.max(0, w.balance - t.amount);
      return { ...w, balance: newBalance };
    }));

    showToast(`${t.type === 'income' ? 'Income' : 'Expense'} recorded!`, 'success');
  }, [transactions, wallets, setTransactions, setWallets, showToast]);

  const handleAddSalary = useCallback((s: { amount: number; currency: Currency; source: string; date: string }) => {
    const entry: SalaryEntry = { ...s, id: generateId() };
    setSalaries([...salaries, entry]);
    showToast('Salary entry added!', 'success');
  }, [salaries, setSalaries, showToast]);

  const handleTransfer = useCallback((fromId: string, toId: string, amount: number) => {
    const fromWallet = wallets.find((w) => w.id === fromId);
    const toWallet = wallets.find((w) => w.id === toId);
    if (!fromWallet || !toWallet) return;
    if (amount > fromWallet.balance) {
      showToast('Insufficient balance', 'error');
      return;
    }
    const converted = convert(amount, fromWallet.currency, toWallet.currency);
    setWallets(wallets.map((w) => {
      if (w.id === fromId) return { ...w, balance: w.balance - amount };
      if (w.id === toId) return { ...w, balance: w.balance + converted };
      return w;
    }));
    showToast('Transfer completed!', 'success');
  }, [wallets, setWallets, convert, showToast]);

  // ━━━ Render ━━━
  return (
    <div className="min-h-screen bg-bg-primary">
      <Sidebar currentPage={currentPage} onNavigate={handleNavigate} />
      <ToastContainer toasts={toasts} />
      <Modal
        modal={modal}
        onClose={handleCloseModal}
        wallets={wallets}
        rates={rates}
        onAddWallet={handleAddWallet}
        onAddTransaction={handleAddTransaction}
        onAddSalary={handleAddSalary}
        onTransfer={handleTransfer}
      />

      <main className="md:ml-[220px] pb-20 md:pb-8 px-4 md:px-8 pt-6">
        {currentPage === 'dashboard' && (
          <DashboardPage wallets={wallets} transactions={transactions} rates={rates} ratesLoading={ratesLoading} setModal={handleSetModal} />
        )}
        {currentPage === 'wallets' && (
          <WalletsPage wallets={wallets} rates={rates} setModal={handleSetModal} onDeleteWallet={handleDeleteWallet} />
        )}
        {currentPage === 'transactions' && (
          <TransactionsPage transactions={transactions} wallets={wallets} setModal={handleSetModal} showToast={showToast} />
        )}
        {currentPage === 'salary' && (
          <SalaryPage salaries={salaries} rates={rates} setModal={handleSetModal} />
        )}
        {currentPage === 'rates' && (
          <RatesPage rates={rates} loading={ratesLoading} updatedAt={ratesUpdatedAt} />
        )}
      </main>
    </div>
  );
}
