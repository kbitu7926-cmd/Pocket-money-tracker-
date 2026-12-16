import { Calendar, CheckCircle2, Pencil, Target } from 'lucide-react';
import { SavingsGoal } from '../types/finance';
import { formatINR, formatPercentage } from '../utils/currency';
import { diffCalendarDays, formatDisplayDate, getTodayISO } from '../utils/date';

interface SavingsProgressCardProps {
  goal: SavingsGoal | null;
  currentBalance: number;
  onEditGoal: () => void;
}

export default function SavingsProgressCard({
  goal,
  currentBalance,
  onEditGoal,
}: SavingsProgressCardProps) {
  const todayISO = getTodayISO();

  if (!goal || goal.targetAmount <= 0) {
    return (
      <section
        aria-labelledby="savings-progress-heading"
        className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
      >
        <div>
          <h2
            id="savings-progress-heading"
            className="text-base sm:text-lg font-semibold text-slate-900"
          >
            Savings Goal Progress
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-500">
            Your current balance is used automatically as your available savings.
          </p>
        </div>

        <div className="my-8 flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-teal-50 text-teal-700">
            <Target className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="mt-3 text-sm font-semibold text-slate-900">
            No savings goal set
          </h3>
          <p className="mt-1 max-w-xs text-xs sm:text-sm text-slate-500">
            Choose a target amount and target date to track your progress and daily savings pace.
          </p>
          <button
            type="button"
            onClick={onEditGoal}
            className="mt-4 inline-flex min-h-[40px] items-center rounded-lg bg-teal-700 px-4 py-2 text-xs sm:text-sm font-semibold text-white transition-colors hover:bg-teal-800"
          >
            Set Savings Goal
          </button>
        </div>

        <div className="border-t border-slate-100 pt-3 text-xs text-slate-500 tabular-nums">
          Current available savings: {formatINR(Math.max(0, currentBalance))}
        </div>
      </section>
    );
  }

  const availableSavings = Math.max(0, currentBalance);
  const progressRaw = (availableSavings / goal.targetAmount) * 100;
  const progressClamped = Math.min(100, Math.max(0, progressRaw));
  const isAchieved = currentBalance >= goal.targetAmount;
  const remainingNeeded = Math.max(0, goal.targetAmount - currentBalance);
  const surplus = Math.max(0, currentBalance - goal.targetAmount);
  const daysRemaining = diffCalendarDays(todayISO, goal.targetDate);

  let timelineText = '';
  let timelineTone = 'text-slate-600';

  if (isAchieved) {
    timelineText = 'Goal achieved';
    timelineTone = 'text-emerald-700 font-medium';
  } else if (daysRemaining < 0) {
    const overdueDays = Math.abs(daysRemaining);
    timelineText = `Expired ${overdueDays} ${overdueDays === 1 ? 'day' : 'days'} ago`;
    timelineTone = 'text-rose-700 font-medium';
  } else if (daysRemaining === 0) {
    timelineText = 'Due today';
    timelineTone = 'text-amber-700 font-medium';
  } else {
    timelineText = `${daysRemaining} ${daysRemaining === 1 ? 'day' : 'days'} remaining`;
    timelineTone = 'text-slate-600';
  }

  return (
    <section
      aria-labelledby="savings-progress-heading"
      className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
    >
      <div>
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="min-w-0">
            <h2
              id="savings-progress-heading"
              className="text-base sm:text-lg font-semibold text-slate-900 truncate"
            >
              {goal.title.trim() || 'Savings Goal'}
            </h2>
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                Target: {formatDisplayDate(goal.targetDate)}
              </span>
              <span aria-hidden="true">·</span>
              <span className={timelineTone}>{timelineText}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onEditGoal}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 shrink-0"
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Edit Goal</span>
          </button>
        </div>

        {/* Progress Bar & Percentage */}
        <div className="mt-5">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <span className="text-xs font-medium text-slate-500">
                Available Savings (Current Balance)
              </span>
              <div className="mt-0.5 text-2xl font-bold text-slate-900 tabular-nums">
                {formatINR(availableSavings)}
                <span className="ml-1.5 text-sm font-normal text-slate-500">
                  of {formatINR(goal.targetAmount)}
                </span>
              </div>
            </div>
            <span
              className={`text-lg font-bold tabular-nums ${
                isAchieved ? 'text-emerald-700' : 'text-teal-700'
              }`}
            >
              {formatPercentage(progressClamped)}
            </span>
          </div>

          <div
            className="mt-3 h-3.5 w-full overflow-hidden rounded-full bg-slate-100"
            role="progressbar"
            aria-valuenow={Math.round(progressClamped)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Savings goal completion percentage"
          >
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                isAchieved ? 'bg-emerald-600' : 'bg-teal-600'
              }`}
              style={{ width: `${progressClamped}%` }}
            />
          </div>
        </div>
      </div>

      {/* Bottom Summary Metrics */}
      <div className="mt-6 grid grid-cols-2 gap-4 border-t border-slate-100 pt-4 text-xs sm:text-sm">
        <div>
          <p className="text-slate-500">
            {isAchieved ? 'Surplus Saved' : 'Still Needed'}
          </p>
          <p
            className={`mt-0.5 font-semibold tabular-nums ${
              isAchieved ? 'text-emerald-700' : 'text-slate-900'
            }`}
          >
            {isAchieved ? formatINR(surplus) : formatINR(remainingNeeded)}
          </p>
        </div>
        <div>
          <p className="text-slate-500">Goal Status</p>
          <p className="mt-0.5 flex items-center gap-1.5 font-semibold text-slate-900">
            {isAchieved ? (
              <>
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
                <span className="text-emerald-700">Achieved</span>
              </>
            ) : currentBalance < 0 ? (
              <span className="text-rose-700">Balance Deficit</span>
            ) : daysRemaining < 0 ? (
              <span className="text-rose-700">Date Passed</span>
            ) : (
              <span className="text-teal-800">In Progress</span>
            )}
          </p>
        </div>
      </div>
    </section>
  );
}
