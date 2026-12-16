import { FormEvent, useEffect, useState } from 'react';
import { CheckCircle2, Trash2 } from 'lucide-react';
import { SavingsGoal } from '../types/finance';
import { formatINR } from '../utils/currency';
import {
  addDaysISO,
  diffCalendarDays,
  formatDisplayDate,
  getTodayISO,
  isValidDateString,
} from '../utils/date';
import SavingsProgressCard from './SavingsProgressCard';

interface SavingsGoalViewProps {
  goal: SavingsGoal | null;
  currentBalance: number;
  onSaveGoal: (goal: SavingsGoal) => void;
  onClearGoal: () => void;
}

interface GoalErrors {
  targetAmount?: string;
  targetDate?: string;
}

export default function SavingsGoalView({
  goal,
  currentBalance,
  onSaveGoal,
  onClearGoal,
}: SavingsGoalViewProps) {
  const todayISO = getTodayISO();

  const [title, setTitle] = useState<string>(goal?.title ?? 'My Savings Goal');
  const [targetAmountInput, setTargetAmountInput] = useState<string>(
    goal ? String(goal.targetAmount) : ''
  );
  const [targetDate, setTargetDate] = useState<string>(
    goal?.targetDate ?? addDaysISO(todayISO, 30)
  );
  const [errors, setErrors] = useState<GoalErrors>({});
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  useEffect(() => {
    if (goal) {
      setTitle(goal.title);
      setTargetAmountInput(String(goal.targetAmount));
      setTargetDate(goal.targetDate);
    } else {
      setTitle('My Savings Goal');
      setTargetAmountInput('');
      setTargetDate(addDaysISO(getTodayISO(), 30));
    }
    setErrors({});
  }, [goal]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: GoalErrors = {};

    const numericTarget = Number(targetAmountInput);
    if (!targetAmountInput.trim()) {
      nextErrors.targetAmount = 'Please enter a target amount in ₹.';
    } else if (!Number.isFinite(numericTarget) || numericTarget <= 0) {
      nextErrors.targetAmount = 'Target amount must be greater than ₹0.';
    } else if (numericTarget > 100_000_000) {
      nextErrors.targetAmount = 'Target amount is too large.';
    }

    if (!targetDate.trim()) {
      nextErrors.targetDate = 'Please select a target date.';
    } else if (!isValidDateString(targetDate)) {
      nextErrors.targetDate = 'Please enter a valid calendar date.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    const roundedTarget = Math.round(numericTarget * 100) / 100;
    const nextGoal: SavingsGoal = {
      title: title.trim() || 'My Savings Goal',
      targetAmount: roundedTarget,
      targetDate,
      updatedAt: Date.now(),
    };

    onSaveGoal(nextGoal);
    setSavedBanner(
      `Savings goal updated: ${formatINR(roundedTarget)} by ${formatDisplayDate(targetDate)}.`
    );
  };

  // Compute live daily savings explanation for the current saved goal
  const daysRemaining = goal ? diffCalendarDays(todayISO, goal.targetDate) : 0;
  const remainingNeeded = goal
    ? Math.max(0, goal.targetAmount - currentBalance)
    : 0;
  const dailyRequired =
    goal && daysRemaining > 0 ? remainingNeeded / daysRemaining : 0;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left: Goal Configuration Form */}
      <section
        aria-labelledby="goal-form-heading"
        className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-6"
      >
        <div className="border-b border-slate-100 pb-4">
          <h1
            id="goal-form-heading"
            className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900"
          >
            Savings Goal
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500">
            Set your target amount and deadline. Your current balance ({formatINR(currentBalance)}) counts automatically as your available savings.
          </p>
        </div>

        {savedBanner && (
          <div
            role="status"
            className="mt-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-sm text-emerald-900"
          >
            <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" aria-hidden="true" />
            <span>{savedBanner}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="goal-title"
              className="block text-sm font-medium text-slate-800"
            >
              Goal Name
            </label>
            <input
              id="goal-title"
              type="text"
              maxLength={60}
              placeholder="e.g., Laptop Upgrade Fund or College Trip"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setSavedBanner(null);
              }}
              className="mt-1.5 block min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-2 focus:outline-teal-700"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="goal-amount"
                className="block text-sm font-medium text-slate-800"
              >
                Target Amount (₹) <span className="text-rose-600">*</span>
              </label>
              <div className="relative mt-1.5">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-sm font-semibold text-slate-500"
                >
                  ₹
                </span>
                <input
                  id="goal-amount"
                  type="number"
                  inputMode="decimal"
                  step="1"
                  min="1"
                  placeholder="10000"
                  value={targetAmountInput}
                  onChange={(e) => {
                    setTargetAmountInput(e.target.value);
                    if (errors.targetAmount) {
                      setErrors((prev) => ({ ...prev, targetAmount: undefined }));
                    }
                    setSavedBanner(null);
                  }}
                  aria-invalid={Boolean(errors.targetAmount)}
                  className={`block min-h-[44px] w-full rounded-xl border bg-white pl-8 pr-3.5 py-2.5 text-sm text-slate-900 tabular-nums focus:outline-2 focus:outline-teal-700 ${
                    errors.targetAmount ? 'border-rose-400' : 'border-slate-300'
                  }`}
                />
              </div>
              {errors.targetAmount && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-rose-700">
                  {errors.targetAmount}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="goal-date"
                className="block text-sm font-medium text-slate-800"
              >
                Target Date <span className="text-rose-600">*</span>
              </label>
              <input
                id="goal-date"
                type="date"
                value={targetDate}
                onChange={(e) => {
                  setTargetDate(e.target.value);
                  if (errors.targetDate) {
                    setErrors((prev) => ({ ...prev, targetDate: undefined }));
                  }
                  setSavedBanner(null);
                }}
                aria-invalid={Boolean(errors.targetDate)}
                className={`mt-1.5 block min-h-[44px] w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 tabular-nums focus:outline-2 focus:outline-teal-700 ${
                  errors.targetDate ? 'border-rose-400' : 'border-slate-300'
                }`}
              />
              {errors.targetDate && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-rose-700">
                  {errors.targetDate}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
            {goal ? (
              <button
                type="button"
                onClick={() => {
                  onClearGoal();
                  setSavedBanner(null);
                }}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <Trash2 className="h-4 w-4 text-slate-500" aria-hidden="true" />
                <span>Remove Goal</span>
              </button>
            ) : (
              <span />
            )}

            <button
              type="submit"
              className="min-h-[44px] rounded-xl bg-teal-700 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-800 active:scale-[0.99]"
            >
              {goal ? 'Update Savings Goal' : 'Save Savings Goal'}
            </button>
          </div>
        </form>
      </section>

      {/* Right: Live Progress & Daily Pace Breakdown */}
      <div className="space-y-6 lg:col-span-6">
        <SavingsProgressCard
          goal={goal}
          currentBalance={currentBalance}
          onEditGoal={() => {
            document.getElementById('goal-amount')?.focus();
          }}
        />

        {goal && (
          <section
            aria-labelledby="daily-pace-heading"
            className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
          >
            <h2
              id="daily-pace-heading"
              className="text-base font-semibold text-slate-900"
            >
              Daily Savings Breakdown
            </h2>
            <dl className="mt-4 divide-y divide-slate-100 text-sm">
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-slate-600">Target Goal Amount</dt>
                <dd className="font-semibold text-slate-900 tabular-nums">
                  {formatINR(goal.targetAmount)}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-slate-600">Current Balance (Available Savings)</dt>
                <dd
                  className={`font-semibold tabular-nums ${
                    currentBalance < 0 ? 'text-rose-700' : 'text-emerald-700'
                  }`}
                >
                  {formatINR(currentBalance)}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-slate-600">Remaining Amount Needed</dt>
                <dd className="font-semibold text-slate-900 tabular-nums">
                  {formatINR(remainingNeeded)}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-slate-600">Required Daily Savings</dt>
                <dd className="font-bold text-teal-800 tabular-nums">
                  {remainingNeeded === 0
                    ? '₹0/day (Achieved)'
                    : daysRemaining > 0
                      ? `${formatINR(dailyRequired, true)}/day`
                      : daysRemaining === 0
                        ? `${formatINR(remainingNeeded)} due today`
                        : 'Target date passed'}
                </dd>
              </div>
            </dl>
          </section>
        )}
      </div>
    </div>
  );
}
