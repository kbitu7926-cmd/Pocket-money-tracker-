import { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import {
  ALL_CATEGORIES,
  Transaction,
  TransactionFilters,
  TransactionType,
} from '../types/finance';
import { calculateTotals, filterTransactions } from '../utils/calculations';
import { formatINR } from '../utils/currency';
import { formatDisplayDate } from '../utils/date';

interface TransactionHistoryViewProps {
  transactions: Transaction[];
  onEditTransaction: (tx: Transaction) => void;
  onDeleteTransaction: (id: string) => void;
  onAddTransaction: () => void;
}

const DEFAULT_FILTERS: TransactionFilters = {
  search: '',
  type: 'all',
  category: 'all',
  dateFrom: '',
  dateTo: '',
};

export default function TransactionHistoryView({
  transactions,
  onEditTransaction,
  onDeleteTransaction,
  onAddTransaction,
}: TransactionHistoryViewProps) {
  const [filters, setFilters] = useState<TransactionFilters>(DEFAULT_FILTERS);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const filteredTransactions = useMemo(
    () => filterTransactions(transactions, filters),
    [transactions, filters]
  );

  const filteredTotals = useMemo(
    () => calculateTotals(filteredTransactions),
    [filteredTransactions]
  );

  // Include any custom categories present in saved data alongside defaults
  const categoryOptions = useMemo(() => {
    const set = new Set<string>(ALL_CATEGORIES);
    for (const tx of transactions) {
      set.add(tx.category);
    }
    return Array.from(set);
  }, [transactions]);

  const hasActiveFilters =
    filters.search.trim() !== '' ||
    filters.type !== 'all' ||
    filters.category !== 'all' ||
    filters.dateFrom !== '' ||
    filters.dateTo !== '';

  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS);
  };

  return (
    <div className="space-y-5">
      {/* Header & Filter Bar */}
      <section
        aria-labelledby="history-heading"
        className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h1
              id="history-heading"
              className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900"
            >
              Transaction History
            </h1>
            <p className="mt-0.5 text-xs sm:text-sm text-slate-500">
              Newest transactions first · Edit, delete, search, or filter by category and date range
            </p>
          </div>
          <button
            type="button"
            onClick={onAddTransaction}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-xs sm:text-sm font-semibold text-white transition-colors hover:bg-teal-800 whitespace-nowrap"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>New Entry</span>
          </button>
        </div>

        {/* Filter Controls */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
          {/* Search */}
          <div className="lg:col-span-4">
            <label htmlFor="filter-search" className="sr-only">
              Search transactions
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="filter-search"
                type="search"
                placeholder="Search note, category, or amount..."
                value={filters.search}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, search: e.target.value }))
                }
                className="block min-h-[44px] w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-2 focus:outline-teal-700"
              />
            </div>
          </div>

          {/* Type Filter */}
          <div className="lg:col-span-2">
            <label htmlFor="filter-type" className="sr-only">
              Filter by transaction type
            </label>
            <select
              id="filter-type"
              value={filters.type}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  type: e.target.value as 'all' | TransactionType,
                }))
              }
              className="block min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-2 focus:outline-teal-700"
            >
              <option value="all">All Types</option>
              <option value="income">Received Only</option>
              <option value="expense">Spent Only</option>
            </select>
          </div>

          {/* Category Filter */}
          <div className="lg:col-span-2">
            <label htmlFor="filter-category" className="sr-only">
              Filter by category
            </label>
            <select
              id="filter-category"
              value={filters.category}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, category: e.target.value }))
              }
              className="block min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-2 focus:outline-teal-700"
            >
              <option value="all">All Categories</option>
              {categoryOptions.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Date From */}
          <div className="lg:col-span-2">
            <label
              htmlFor="filter-date-from"
              className="mb-1 block text-[11px] font-medium text-slate-500 lg:hidden"
            >
              From Date
            </label>
            <input
              id="filter-date-from"
              type="date"
              aria-label="Filter from date"
              value={filters.dateFrom}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, dateFrom: e.target.value }))
              }
              className="block min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:outline-2 focus:outline-teal-700"
            />
          </div>

          {/* Date To */}
          <div className="lg:col-span-2">
            <label
              htmlFor="filter-date-to"
              className="mb-1 block text-[11px] font-medium text-slate-500 lg:hidden"
            >
              To Date
            </label>
            <input
              id="filter-date-to"
              type="date"
              aria-label="Filter to date"
              value={filters.dateTo}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, dateTo: e.target.value }))
              }
              className="block min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:outline-2 focus:outline-teal-700"
            />
          </div>
        </div>

        {/* Filtered Totals Metadata Line */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600 tabular-nums">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>
              Showing <strong className="text-slate-900">{filteredTransactions.length}</strong>{' '}
              {filteredTransactions.length === 1 ? 'transaction' : 'transactions'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-emerald-700 font-medium">
              Received: {formatINR(filteredTotals.totalIncome)}
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-rose-700 font-medium">
              Spent: {formatINR(filteredTotals.totalExpenses)}
            </span>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 font-medium text-teal-700 hover:text-teal-900"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear Filters</span>
            </button>
          )}
        </div>
      </section>

      {/* Transaction List / Table */}
      <section
        aria-label="Saved transactions list"
        className="rounded-2xl border border-slate-200 bg-white overflow-hidden"
      >
        {transactions.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-12 text-center">
            <h2 className="text-base font-semibold text-slate-900">
              Your transaction history is empty
            </h2>
            <p className="mt-1 max-w-sm text-sm text-slate-500">
              Add your pocket money or daily spending entries to start building your history.
            </p>
            <button
              type="button"
              onClick={onAddTransaction}
              className="mt-5 inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-800"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add First Transaction</span>
            </button>
          </div>
        ) : filteredTransactions.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-12 text-center">
            <h2 className="text-base font-semibold text-slate-900">
              No matching transactions
            </h2>
            <p className="mt-1 max-w-sm text-sm text-slate-500">
              Try clearing or adjusting your search text, category, type, or date range.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Reset Filters</span>
            </button>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                    <th className="py-3 pl-6 pr-3">Date</th>
                    <th className="px-3 py-3">Type</th>
                    <th className="px-3 py-3">Category</th>
                    <th className="px-3 py-3">Note</th>
                    <th className="px-3 py-3 text-right">Amount</th>
                    <th className="py-3 pl-3 pr-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredTransactions.map((tx) => {
                    const isIncome = tx.type === 'income';
                    const isConfirming = pendingDeleteId === tx.id;

                    return (
                      <tr
                        key={tx.id}
                        className="transition-colors hover:bg-slate-50/70"
                      >
                        <td className="whitespace-nowrap py-3.5 pl-6 pr-3 text-slate-700 tabular-nums">
                          {formatDisplayDate(tx.date)}
                        </td>
                        <td className="whitespace-nowrap px-3 py-3.5">
                          <span
                            className={`inline-flex items-center gap-1 font-medium ${
                              isIncome ? 'text-emerald-700' : 'text-rose-700'
                            }`}
                          >
                            {isIncome ? (
                              <ArrowDownLeft className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            <span>{isIncome ? 'Received' : 'Spent'}</span>
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3.5 font-medium text-slate-900">
                          {tx.category}
                        </td>
                        <td className="max-w-xs truncate px-3 py-3.5 text-slate-600">
                          {tx.note.trim() || '—'}
                        </td>
                        <td
                          className={`whitespace-nowrap px-3 py-3.5 text-right font-semibold tabular-nums ${
                            isIncome ? 'text-emerald-700' : 'text-rose-700'
                          }`}
                        >
                          {isIncome ? '+' : '-'}
                          {formatINR(tx.amount)}
                        </td>
                        <td className="whitespace-nowrap py-3.5 pl-3 pr-6 text-right">
                          {isConfirming ? (
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteTransaction(tx.id);
                                  setPendingDeleteId(null);
                                }}
                                className="rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                              >
                                Confirm Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setPendingDeleteId(null)}
                                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => onEditTransaction(tx)}
                                aria-label={`Edit ${tx.category} transaction of ${formatINR(tx.amount)}`}
                                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900"
                              >
                                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setPendingDeleteId(tx.id)}
                                aria-label={`Delete ${tx.category} transaction of ${formatINR(tx.amount)}`}
                                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-50"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Delete</span>
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <ul className="divide-y divide-slate-100 md:hidden">
              {filteredTransactions.map((tx) => {
                const isIncome = tx.type === 'income';
                const isConfirming = pendingDeleteId === tx.id;

                return (
                  <li key={tx.id} className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-start gap-3">
                        <span
                          className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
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
                          <p className="text-sm font-semibold text-slate-900">
                            {tx.category}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                            {isIncome ? 'Received' : 'Spent'} · {formatDisplayDate(tx.date)}
                          </p>
                          {tx.note.trim() && (
                            <p className="mt-1 text-xs text-slate-600 break-words">
                              {tx.note}
                            </p>
                          )}
                        </div>
                      </div>

                      <span
                        className={`shrink-0 text-sm font-bold tabular-nums ${
                          isIncome ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {isIncome ? '+' : '-'}
                        {formatINR(tx.amount)}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center justify-end gap-2 border-t border-slate-100 pt-2.5">
                      {isConfirming ? (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteTransaction(tx.id);
                              setPendingDeleteId(null);
                            }}
                            className="min-h-[40px] rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                          >
                            Confirm Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingDeleteId(null)}
                            className="min-h-[40px] rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => onEditTransaction(tx)}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingDeleteId(tx.id)}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50/50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Delete</span>
                          </button>
                        </>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </section>
    </div>
  );
}
