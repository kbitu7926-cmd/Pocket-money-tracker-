import { useEffect, useMemo, useState } from 'react';
import { RotateCcw, Trash2 } from 'lucide-react';
import DashboardView from './components/DashboardView';
import SavingsGoalView from './components/SavingsGoalView';
import TopNav from './components/TopNav';
import TransactionFormView from './components/TransactionFormView';
import TransactionHistoryView from './components/TransactionHistoryView';
import {
  ActiveSection,
  SavingsGoal,
  Transaction,
  TransactionType,
} from './types/finance';
import {
  calculateCategoryBreakdown,
  calculateTotals,
  generateSmartAlerts,
  sortTransactionsNewestFirst,
} from './utils/calculations';
import {
  buildDemoGoal,
  buildDemoTransactions,
  loadInitialState,
  saveGoal,
  saveTransactions,
  setDemoFlag,
} from './utils/storage';

function createTransactionId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `tx-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function App() {
  const [initialState] = useState(() => loadInitialState());
  const [transactions, setTransactions] = useState<Transaction[]>(
    initialState.transactions
  );
  const [goal, setGoal] = useState<SavingsGoal | null>(initialState.goal);
  const [isDemoData, setIsDemoData] = useState<boolean>(initialState.isDemoData);

  const [activeSection, setActiveSection] = useState<ActiveSection>('dashboard');
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(
    null
  );
  const [defaultFormType, setDefaultFormType] =
    useState<TransactionType>('expense');
  const [confirmClearAll, setConfirmClearAll] = useState<boolean>(false);

  // Persist changes to browser LocalStorage
  useEffect(() => {
    saveTransactions(transactions);
  }, [transactions]);

  useEffect(() => {
    saveGoal(goal);
  }, [goal]);

  useEffect(() => {
    setDemoFlag(isDemoData);
  }, [isDemoData]);

  // Derived metrics computed strictly from saved transactions
  const sortedTransactions = useMemo(
    () => sortTransactionsNewestFirst(transactions),
    [transactions]
  );

  const totals = useMemo(() => calculateTotals(transactions), [transactions]);

  const categoryBreakdown = useMemo(
    () => calculateCategoryBreakdown(transactions),
    [transactions]
  );

  const smartAlerts = useMemo(
    () =>
      generateSmartAlerts(
        totals,
        categoryBreakdown,
        goal,
        transactions.length
      ),
    [totals, categoryBreakdown, goal, transactions.length]
  );

  const handleNavigate = (section: ActiveSection) => {
    if (section !== 'add') {
      setEditingTransaction(null);
    }
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartAdd = (defaultType: TransactionType = 'expense') => {
    setEditingTransaction(null);
    setDefaultFormType(defaultType);
    setActiveSection('add');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartEdit = (tx: Transaction) => {
    setEditingTransaction(tx);
    setActiveSection('add');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitTransaction = (data: {
    id?: string;
    date: string;
    type: TransactionType;
    category: string;
    amount: number;
    note: string;
  }) => {
    if (data.id) {
      setTransactions((prev) =>
        prev.map((tx) =>
          tx.id === data.id
            ? {
                ...tx,
                date: data.date,
                type: data.type,
                category: data.category,
                amount: data.amount,
                note: data.note,
              }
            : tx
        )
      );
      setEditingTransaction(null);
      setActiveSection('history');
    } else {
      const newTransaction: Transaction = {
        id: createTransactionId(),
        date: data.date,
        type: data.type,
        category: data.category,
        amount: data.amount,
        note: data.note,
        createdAt: Date.now(),
      };
      setTransactions((prev) => [newTransaction, ...prev]);
    }
    setIsDemoData(false);
  };

  const handleDeleteTransaction = (id: string) => {
    setTransactions((prev) => prev.filter((tx) => tx.id !== id));
    if (editingTransaction?.id === id) {
      setEditingTransaction(null);
    }
    setIsDemoData(false);
  };

  const handleSaveGoal = (nextGoal: SavingsGoal) => {
    setGoal(nextGoal);
    setIsDemoData(false);
  };

  const handleClearGoal = () => {
    setGoal(null);
    setIsDemoData(false);
  };

  const handleResetDemoData = () => {
    setTransactions(buildDemoTransactions());
    setGoal(buildDemoGoal());
    setIsDemoData(true);
    setEditingTransaction(null);
    setConfirmClearAll(false);
  };

  const handleClearAllData = () => {
    setTransactions([]);
    setGoal(null);
    setIsDemoData(false);
    setEditingTransaction(null);
    setConfirmClearAll(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <TopNav
        activeSection={activeSection}
        onNavigate={handleNavigate}
        onStartAdd={() => handleStartAdd('expense')}
      />

      <main className="mx-auto max-w-6xl px-4 pt-5 pb-24 sm:px-6 sm:pt-7 lg:px-8 md:pb-12">
        {/* Workspace Context & Demo Data Controls */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs sm:text-sm">
          <div className="min-w-0">
            <p className="font-medium text-slate-800">
              {isDemoData
                ? 'Fictional Demo Data Active — Sample student pocket money & expenses loaded.'
                : 'Personal Browser Storage — Data stays saved locally on this device.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleResetDemoData}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Load Demo Data</span>
            </button>

            {confirmClearAll ? (
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleClearAllData}
                  className="min-h-[36px] rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 whitespace-nowrap"
                >
                  Confirm Clear
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(false)}
                  className="min-h-[36px] rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClearAll(true)}
                disabled={transactions.length === 0 && goal === null}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear All Data</span>
              </button>
            )}
          </div>
        </div>

        {/* Active Section Viewport */}
        {activeSection === 'dashboard' && (
          <DashboardView
            totals={totals}
            categoryBreakdown={categoryBreakdown}
            goal={goal}
            alerts={smartAlerts}
            recentTransactions={sortedTransactions.slice(0, 5)}
            totalTransactionCount={transactions.length}
            onAddTransaction={handleStartAdd}
            onViewHistory={() => handleNavigate('history')}
            onEditGoal={() => handleNavigate('goal')}
            onEditTransaction={handleStartEdit}
          />
        )}

        {activeSection === 'add' && (
          <TransactionFormView
            editingTransaction={editingTransaction}
            defaultType={defaultFormType}
            onSubmitTransaction={handleSubmitTransaction}
            onCancelEdit={() => {
              setEditingTransaction(null);
              setActiveSection('history');
            }}
            onGoToHistory={() => handleNavigate('history')}
          />
        )}

        {activeSection === 'history' && (
          <TransactionHistoryView
            transactions={transactions}
            onEditTransaction={handleStartEdit}
            onDeleteTransaction={handleDeleteTransaction}
            onAddTransaction={() => handleStartAdd('expense')}
          />
        )}

        {activeSection === 'goal' && (
          <SavingsGoalView
            goal={goal}
            currentBalance={totals.currentBalance}
            onSaveGoal={handleSaveGoal}
            onClearGoal={handleClearGoal}
          />
        )}
      </main>
    </div>
  );
}
