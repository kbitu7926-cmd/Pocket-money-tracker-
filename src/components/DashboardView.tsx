import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Plus,
  Wallet,
} from 'lucide-react';
import {
  CategorySummary,
  FinancialTotals,
  SavingsGoal,
  SmartAlert,
  Transaction,
} from '../types/finance';
import { formatINR } from '../utils/currency';
import { formatDisplayDate } from '../utils/date';
import CategoryChart from './CategoryChart';
import SavingsProgressCard from './SavingsProgressCard';
import SmartAlertsPanel from './SmartAlertsPanel';

interface DashboardViewProps {
  totals: FinancialTotals;
  categoryBreakdown: CategorySummary[];
  goal: SavingsGoal | null;
  alerts: SmartAlert[];
  recentTransactions: Transaction[];
  totalTransactionCount: number;
  onAddTransaction: (defaultType?: 'income' | 'expense') => void;
  onViewHistory: () => void;
  onEditGoal: () => void;
  onEditTransaction: (tx: Transaction) => void;
}

export default function DashboardView({
  totals,
  categoryBreakdown,
  goal,
  alerts,
  recentTransactions,
  totalTransactionCount,
  onAddTransaction,
  onViewHistory,
  onEditGoal,
  onEditTransaction,
}: DashboardViewProps) {
  const isNegativeBalance = totals.currentBalance < 0;

  return (
    <div className="space-y-6">
      {/* KPI Summary Row */}
      <section aria-label="Financial summary" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {/* Current Balance */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">
              Current Balance (Available Savings)
            </span>
            <Wallet
              className={`h-4 w-4 shrink-0 ${
                isNegativeBalance ? 'text-rose-600' : 'text-teal-700'
              }`}
              aria-hidden="true"
            />
          </div>
          <p
            className={`mt-2 text-2xl sm:text-3xl font-bold tracking-tight tabular-nums ${
              isNegativeBalance ? 'text-rose-700' : 'text-slate-900'
            }`}
          >
            {formatINR(totals.currentBalance)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500">
            {isNegativeBalance
              ? 'Expenses exceed income (deficit)'
              : 'Total received minus total spent'}
          </p>
        </div>

        {/* Total Income */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">
              Total Income (Received)
            </span>
            <ArrowDownLeft className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-emerald-700 tabular-nums">
            {formatINR(totals.totalIncome)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500">
            Pocket money & earnings logged
          </p>
        </div>

        {/* Total Expenses */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">
              Total Expenses (Spent)
            </span>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-rose-700 tabular-nums">
            {formatINR(totals.totalExpenses)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500">
            {categoryBreakdown.length > 0
              ? `Across ${categoryBreakdown.length} ${categoryBreakdown.length === 1 ? 'category' : 'categories'}`
              : 'No expenses logged yet'}
          </p>
        </div>
      </section>

      {/* Dynamic Smart Alerts */}
      <SmartAlertsPanel alerts={alerts} />

      {/* Category Spending Chart + Savings Progress */}
      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        <div className="flex flex-col lg:col-span-7 [&>section]:flex-1">
          <CategoryChart
            categories={categoryBreakdown}
            totalExpenses={totals.totalExpenses}
            onAddExpense={() => onAddTransaction('expense')}
          />
        </div>
        <div className="flex flex-col lg:col-span-5 [&>section]:flex-1">
          <SavingsProgressCard
            goal={goal}
            currentBalance={totals.currentBalance}
            onEditGoal={onEditGoal}
          />
        </div>
      </div>

      {/* Recent Transactions */}
      <section
        aria-labelledby="recent-transactions-heading"
        className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h2
              id="recent-transactions-heading"
              className="text-base sm:text-lg font-semibold text-slate-900"
            >
              Recent Transactions
            </h2>
            <p className="mt-0.5 text-xs sm:text-sm text-slate-500">
              Newest activity first · Showing {recentTransactions.length} of{' '}
              {totalTransactionCount}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {totalTransactionCount > 0 && (
              <button
                type="button"
                onClick={onViewHistory}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
              >
                <span>View All</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {recentTransactions.length === 0 ? (
          <div className="flex flex-col items-center py-10 text-center">
            <h3 className="text-sm font-semibold text-slate-900">
              No transactions saved yet
            </h3>
            <p className="mt-1 max-w-sm text-xs sm:text-sm text-slate-500">
              Start by recording your pocket money received or your first daily expense.
            </p>
            <button
              type="button"
              onClick={() => onAddTransaction('income')}
              className="mt-4 inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-800"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add First Transaction</span>
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {recentTransactions.map((tx) => {
              const isIncome = tx.type === 'income';
              return (
                <li key={tx.id}>
                  <button
                    type="button"
                    onClick={() => onEditTransaction(tx)}
                    className="flex w-full min-h-[56px] items-center justify-between gap-3 py-3 text-left transition-colors hover:bg-slate-50 rounded-lg px-2 -mx-2"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                          isIncome
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {isIncome ? (
                          <ArrowDownLeft className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-900">
                          {tx.note.trim() || tx.category}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-slate-500 tabular-nums">
                          {tx.category} · {isIncome ? 'Received' : 'Spent'} ·{' '}
                          {formatDisplayDate(tx.date)}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 text-sm font-semibold tabular-nums ${
                        isIncome ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {isIncome ? '+' : '-'}
                      {formatINR(tx.amount)}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
