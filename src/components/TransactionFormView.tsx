import { FormEvent, useEffect, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, CheckCircle2, X } from 'lucide-react';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  Transaction,
  TransactionType,
} from '../types/finance';
import { formatINR } from '../utils/currency';
import { getTodayISO, isValidDateString } from '../utils/date';

interface TransactionFormViewProps {
  editingTransaction: Transaction | null;
  defaultType?: TransactionType;
  onSubmitTransaction: (data: {
    id?: string;
    date: string;
    type: TransactionType;
    category: string;
    amount: number;
    note: string;
  }) => void;
  onCancelEdit: () => void;
  onGoToHistory: () => void;
}

interface FormErrors {
  date?: string;
  category?: string;
  amount?: string;
}

export default function TransactionFormView({
  editingTransaction,
  defaultType = 'expense',
  onSubmitTransaction,
  onCancelEdit,
  onGoToHistory,
}: TransactionFormViewProps) {
  const todayISO = getTodayISO();
  const isEditing = editingTransaction !== null;

  const [type, setType] = useState<TransactionType>(
    editingTransaction ? editingTransaction.type : defaultType
  );
  const [date, setDate] = useState<string>(
    editingTransaction ? editingTransaction.date : todayISO
  );
  const [category, setCategory] = useState<string>(
    editingTransaction
      ? editingTransaction.category
      : defaultType === 'income'
        ? INCOME_CATEGORIES[0]
        : EXPENSE_CATEGORIES[0]
  );
  const [amountInput, setAmountInput] = useState<string>(
    editingTransaction ? String(editingTransaction.amount) : ''
  );
  const [note, setNote] = useState<string>(
    editingTransaction ? editingTransaction.note : ''
  );
  const [errors, setErrors] = useState<FormErrors>({});
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  useEffect(() => {
    if (editingTransaction) {
      setType(editingTransaction.type);
      setDate(editingTransaction.date);
      setCategory(editingTransaction.category);
      setAmountInput(String(editingTransaction.amount));
      setNote(editingTransaction.note);
      setErrors({});
      setSavedMessage(null);
    } else {
      setType(defaultType);
      setDate(getTodayISO());
      setCategory(
        defaultType === 'income' ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0]
      );
      setAmountInput('');
      setNote('');
      setErrors({});
    }
  }, [editingTransaction, defaultType]);

  const availableCategories =
    type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleTypeChange = (nextType: TransactionType) => {
    setType(nextType);
    const nextList = nextType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    if (!nextList.includes(category)) {
      setCategory(nextList[0]);
    }
    setSavedMessage(null);
  };

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    const currentToday = getTodayISO();

    if (!date.trim()) {
      nextErrors.date = 'Please choose a transaction date.';
    } else if (!isValidDateString(date)) {
      nextErrors.date = 'Please enter a valid calendar date.';
    } else if (date > currentToday) {
      nextErrors.date = 'Transaction date cannot be in the future.';
    }

    if (!category.trim()) {
      nextErrors.category = 'Please select a category.';
    }

    const numericAmount = Number(amountInput);
    if (!amountInput.trim()) {
      nextErrors.amount = 'Please enter an amount in ₹.';
    } else if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      nextErrors.amount = 'Amount must be greater than ₹0.';
    } else if (numericAmount > 10_000_000) {
      nextErrors.amount = 'Amount cannot exceed ₹1,00,00,000.';
    }

    return nextErrors;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const parsedAmount = Math.round(Number(amountInput) * 100) / 100;
    const trimmedNote = note.trim();

    onSubmitTransaction({
      id: editingTransaction?.id,
      date,
      type,
      category,
      amount: parsedAmount,
      note: trimmedNote,
    });

    if (!isEditing) {
      setSavedMessage(
        `Saved ${type === 'income' ? 'money received' : 'expense'} of ${formatINR(parsedAmount)} under ${category}.`
      );
      setAmountInput('');
      setNote('');
      setErrors({});
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <section
        aria-labelledby="transaction-form-heading"
        className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7"
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h1
              id="transaction-form-heading"
              className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900"
            >
              {isEditing ? 'Edit Transaction' : 'Add Transaction'}
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-500">
              {isEditing
                ? 'Update transaction details. All totals, charts, and alerts recalculate immediately.'
                : 'Log pocket money received or expenses spent. Saved instantly to your browser.'}
            </p>
          </div>
          {isEditing && (
            <button
              type="button"
              onClick={onCancelEdit}
              className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 shrink-0"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              <span>Cancel</span>
            </button>
          )}
        </div>

        {savedMessage && (
          <div
            role="status"
            className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-sm text-emerald-900"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" aria-hidden="true" />
              <span>{savedMessage}</span>
            </div>
            <button
              type="button"
              onClick={onGoToHistory}
              className="text-xs font-semibold text-emerald-800 underline underline-offset-2 hover:text-emerald-950"
            >
              View History
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
          {/* Type Segmented Control */}
          <div>
            <span className="block text-sm font-medium text-slate-800">
              Transaction Type
            </span>
            <div className="mt-2 grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => handleTypeChange('expense')}
                aria-pressed={type === 'expense'}
                className={`flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
                  type === 'expense'
                    ? 'bg-white text-rose-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                <span>Money Spent</span>
              </button>
              <button
                type="button"
                onClick={() => handleTypeChange('income')}
                aria-pressed={type === 'income'}
                className={`flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
                  type === 'income'
                    ? 'bg-white text-emerald-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ArrowDownLeft className="h-4 w-4" aria-hidden="true" />
                <span>Money Received</span>
              </button>
            </div>
          </div>

          {/* Amount and Date Row */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="tx-amount"
                className="block text-sm font-medium text-slate-800"
              >
                Amount (₹) <span className="text-rose-600">*</span>
              </label>
              <div className="relative mt-1.5">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-sm font-semibold text-slate-500"
                >
                  ₹
                </span>
                <input
                  id="tx-amount"
                  type="number"
                  inputMode="decimal"
                  step="0.01"
                  min="0.01"
                  placeholder="0.00"
                  value={amountInput}
                  onChange={(e) => {
                    setAmountInput(e.target.value);
                    if (errors.amount) {
                      setErrors((prev) => ({ ...prev, amount: undefined }));
                    }
                    setSavedMessage(null);
                  }}
                  aria-invalid={Boolean(errors.amount)}
                  className={`block min-h-[44px] w-full rounded-xl border bg-white pl-8 pr-3.5 py-2.5 text-sm text-slate-900 tabular-nums focus:outline-2 focus:outline-offset-0 focus:outline-teal-700 ${
                    errors.amount ? 'border-rose-400' : 'border-slate-300'
                  }`}
                />
              </div>
              {errors.amount && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-rose-700">
                  {errors.amount}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="tx-date"
                className="block text-sm font-medium text-slate-800"
              >
                Date <span className="text-rose-600">*</span>
              </label>
              <input
                id="tx-date"
                type="date"
                max={todayISO}
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  if (errors.date) {
                    setErrors((prev) => ({ ...prev, date: undefined }));
                  }
                  setSavedMessage(null);
                }}
                aria-invalid={Boolean(errors.date)}
                className={`mt-1.5 block min-h-[44px] w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 tabular-nums focus:outline-2 focus:outline-offset-0 focus:outline-teal-700 ${
                  errors.date ? 'border-rose-400' : 'border-slate-300'
                }`}
              />
              {errors.date && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-rose-700">
                  {errors.date}
                </p>
              )}
            </div>
          </div>

          {/* Category */}
          <div>
            <label
              htmlFor="tx-category"
              className="block text-sm font-medium text-slate-800"
            >
              Category <span className="text-rose-600">*</span>
            </label>
            <select
              id="tx-category"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                if (errors.category) {
                  setErrors((prev) => ({ ...prev, category: undefined }));
                }
                setSavedMessage(null);
              }}
              aria-invalid={Boolean(errors.category)}
              className={`mt-1.5 block min-h-[44px] w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-2 focus:outline-offset-0 focus:outline-teal-700 ${
                errors.category ? 'border-rose-400' : 'border-slate-300'
              }`}
            >
              {availableCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
              {!availableCategories.includes(category) && category && (
                <option value={category}>{category}</option>
              )}
            </select>
            {errors.category && (
              <p role="alert" className="mt-1.5 text-xs font-medium text-rose-700">
                {errors.category}
              </p>
            )}
          </div>

          {/* Optional Note */}
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <label
                htmlFor="tx-note"
                className="block text-sm font-medium text-slate-800"
              >
                Note <span className="text-xs font-normal text-slate-500">(optional)</span>
              </label>
              <span className="text-xs text-slate-400 tabular-nums">
                {note.length}/120
              </span>
            </div>
            <input
              id="tx-note"
              type="text"
              maxLength={120}
              placeholder={
                type === 'income'
                  ? 'e.g., Monthly allowance or tutoring pay'
                  : 'e.g., Canteen lunch or bus pass'
              }
              value={note}
              onChange={(e) => {
                setNote(e.target.value);
                setSavedMessage(null);
              }}
              className="mt-1.5 block min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-2 focus:outline-offset-0 focus:outline-teal-700"
            />
          </div>

          {/* Submit Row */}
          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-5">
            {isEditing && (
              <button
                type="button"
                onClick={onCancelEdit}
                className="min-h-[44px] rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              className="w-full sm:w-auto min-h-[44px] rounded-xl bg-teal-700 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-800 active:scale-[0.99]"
            >
              {isEditing ? 'Update Transaction' : 'Save Transaction'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
