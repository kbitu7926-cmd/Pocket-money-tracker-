import {
  CATEGORY_COLOR_MAP,
  CategorySummary,
  FALLBACK_CHART_COLORS,
  FinancialTotals,
  SavingsGoal,
  SmartAlert,
  Transaction,
  TransactionFilters,
} from '../types/finance';
import { formatINR, formatPercentage } from './currency';
import { diffCalendarDays, formatDisplayDate, getTodayISO, isValidDateString } from './date';

export function sortTransactionsNewestFirst(transactions: Transaction[]): Transaction[] {
  return [...transactions].sort((a, b) => {
    if (a.date !== b.date) {
      return b.date.localeCompare(a.date);
    }
    return b.createdAt - a.createdAt;
  });
}

export function filterTransactions(
  transactions: Transaction[],
  filters: TransactionFilters
): Transaction[] {
  const query = filters.search.trim().toLowerCase();

  return sortTransactionsNewestFirst(transactions).filter((tx) => {
    if (filters.type !== 'all' && tx.type !== filters.type) {
      return false;
    }
    if (filters.category !== 'all' && tx.category !== filters.category) {
      return false;
    }
    if (filters.dateFrom && tx.date < filters.dateFrom) {
      return false;
    }
    if (filters.dateTo && tx.date > filters.dateTo) {
      return false;
    }
    if (query) {
      const amountStr = String(tx.amount);
      const formattedAmt = formatINR(tx.amount).toLowerCase();
      const matchesNote = tx.note.toLowerCase().includes(query);
      const matchesCategory = tx.category.toLowerCase().includes(query);
      const matchesAmount =
        amountStr.includes(query) || formattedAmt.includes(query);
      if (!matchesNote && !matchesCategory && !matchesAmount) {
        return false;
      }
    }
    return true;
  });
}

export function calculateTotals(transactions: Transaction[]): FinancialTotals {
  let totalIncome = 0;
  let totalExpenses = 0;

  for (const tx of transactions) {
    if (!Number.isFinite(tx.amount) || tx.amount <= 0) {
      continue;
    }
    if (tx.type === 'income') {
      totalIncome += tx.amount;
    } else {
      totalExpenses += tx.amount;
    }
  }

  totalIncome = Math.round(totalIncome * 100) / 100;
  totalExpenses = Math.round(totalExpenses * 100) / 100;
  const currentBalance = Math.round((totalIncome - totalExpenses) * 100) / 100;

  return {
    totalIncome,
    totalExpenses,
    currentBalance,
  };
}

export function calculateCategoryBreakdown(
  transactions: Transaction[]
): CategorySummary[] {
  const expenseMap = new Map<string, { amount: number; count: number }>();
  let totalExpenses = 0;

  for (const tx of transactions) {
    if (tx.type !== 'expense' || !Number.isFinite(tx.amount) || tx.amount <= 0) {
      continue;
    }
    totalExpenses += tx.amount;
    const prev = expenseMap.get(tx.category) ?? { amount: 0, count: 0 };
    expenseMap.set(tx.category, {
      amount: prev.amount + tx.amount,
      count: prev.count + 1,
    });
  }

  if (totalExpenses <= 0) {
    return [];
  }

  const entries = Array.from(expenseMap.entries()).sort(
    (a, b) => b[1].amount - a[1].amount
  );

  return entries.map(([category, data], index) => {
    const amount = Math.round(data.amount * 100) / 100;
    const percentage = (amount / totalExpenses) * 100;
    const color =
      CATEGORY_COLOR_MAP[category] ??
      FALLBACK_CHART_COLORS[index % FALLBACK_CHART_COLORS.length];

    return {
      category,
      amount,
      percentage,
      count: data.count,
      color,
    };
  });
}

export function generateSmartAlerts(
  totals: FinancialTotals,
  categoryBreakdown: CategorySummary[],
  goal: SavingsGoal | null,
  transactionsCount: number,
  todayISO: string = getTodayISO()
): SmartAlert[] {
  const alerts: SmartAlert[] = [];

  // Smart Alert 1: Daily savings required to achieve the savings goal by target date
  if (!goal || goal.targetAmount <= 0 || !isValidDateString(goal.targetDate)) {
    alerts.push({
      id: 'daily-savings-target',
      title: 'Daily Savings Target',
      badgeLabel: 'Goal Needed',
      severity: 'info',
      message:
        'Set a savings goal with a target amount and target date to calculate how much you need to save per day.',
      detail: 'Available savings are tracked automatically from your current balance.',
    });
  } else {
    const availableSavings = Math.max(0, totals.currentBalance);
    const remainingToGoal = Math.max(0, goal.targetAmount - totals.currentBalance);
    const daysRemaining = diffCalendarDays(todayISO, goal.targetDate);
    const goalLabel = goal.title.trim() || 'Savings Goal';

    if (totals.currentBalance >= goal.targetAmount) {
      const surplus = totals.currentBalance - goal.targetAmount;
      alerts.push({
        id: 'daily-savings-target',
        title: 'Daily Savings Target',
        badgeLabel: 'Goal Achieved',
        severity: 'success',
        message: `You have reached your ${goalLabel} target of ${formatINR(goal.targetAmount)} with a current balance of ${formatINR(totals.currentBalance)}.`,
        detail:
          surplus > 0
            ? `Surplus above target: ${formatINR(surplus)}. You need ₹0/day going forward.`
            : 'Target met exactly — ₹0/day additional savings needed.',
      });
    } else if (daysRemaining < 0) {
      const daysOverdue = Math.abs(daysRemaining);
      alerts.push({
        id: 'daily-savings-target',
        title: 'Daily Savings Target',
        badgeLabel: 'Target Date Passed',
        severity: 'danger',
        message: `Your target date (${formatDisplayDate(goal.targetDate)}) passed ${daysOverdue} ${daysOverdue === 1 ? 'day' : 'days'} ago. You still need ${formatINR(remainingToGoal)} to reach ${formatINR(goal.targetAmount)}.`,
        detail:
          totals.currentBalance < 0
            ? `Current balance is ${formatINR(totals.currentBalance)} (available savings: ₹0). Update your target date to recalculate a daily plan.`
            : `Available savings: ${formatINR(availableSavings)}. Update your target date in Savings Goal to set a fresh daily pace.`,
      });
    } else if (daysRemaining === 0) {
      alerts.push({
        id: 'daily-savings-target',
        title: 'Daily Savings Target',
        badgeLabel: 'Due Today',
        severity: 'warning',
        message: `Your target date for ${goalLabel} is today (${formatDisplayDate(goal.targetDate)}). You need ${formatINR(remainingToGoal)} today to reach ${formatINR(goal.targetAmount)}.`,
        detail:
          totals.currentBalance < 0
            ? `Includes ${formatINR(Math.abs(totals.currentBalance))} deficit recovery plus your ${formatINR(goal.targetAmount)} goal.`
            : `Available savings right now: ${formatINR(availableSavings)}.`,
      });
    } else {
      const dailyRequired = remainingToGoal / daysRemaining;
      const isTight = totals.currentBalance < 0 || dailyRequired > 500;
      alerts.push({
        id: 'daily-savings-target',
        title: 'Daily Savings Target',
        badgeLabel: 'On Track Plan',
        severity: isTight ? 'warning' : 'info',
        message: `Save ${formatINR(Math.ceil(dailyRequired))}/day for the next ${daysRemaining} ${daysRemaining === 1 ? 'day' : 'days'} to reach ${formatINR(goal.targetAmount)} by ${formatDisplayDate(goal.targetDate)}.`,
        detail:
          totals.currentBalance < 0
            ? `Current balance is ${formatINR(totals.currentBalance)}, so ${formatINR(remainingToGoal)} net savings are needed (exact: ${formatINR(dailyRequired, true)}/day).`
            : `Available savings: ${formatINR(availableSavings)} · Remaining needed: ${formatINR(remainingToGoal)} (exact: ${formatINR(dailyRequired, true)}/day).`,
      });
    }
  }

  // Smart Alert 2: Category spending percentages and leading spending category
  if (totals.totalExpenses <= 0 || categoryBreakdown.length === 0) {
    alerts.push({
      id: 'leading-spending-category',
      title: 'Spending Breakdown Insight',
      badgeLabel: 'Zero Spending',
      severity: 'info',
      message:
        transactionsCount === 0
          ? 'No transactions recorded yet. Add your pocket money and expenses to see category spending percentages.'
          : 'No expenses recorded yet (₹0 total spending). Your leading spending category will appear as soon as you log an expense.',
      detail: 'Each expense category is calculated as a percentage of total spending.',
    });
  } else {
    const topCategory = categoryBreakdown[0];
    const tiedTop = categoryBreakdown.filter(
      (item) => Math.abs(item.amount - topCategory.amount) < 0.01
    );
    const isHighConcentration = topCategory.percentage >= 45;

    const topSharesSummary = categoryBreakdown
      .slice(0, 3)
      .map((item) => `${item.category}: ${formatPercentage(item.percentage)}`)
      .join(' · ');

    if (tiedTop.length > 1) {
      const tiedNames = tiedTop.map((item) => item.category).join(' & ');
      alerts.push({
        id: 'leading-spending-category',
        title: 'Leading Spending Categories',
        badgeLabel: 'Tied Top Spend',
        severity: isHighConcentration ? 'warning' : 'info',
        message: `${tiedNames} are tied as your top spending categories at ${formatPercentage(topCategory.percentage)} each (${formatINR(topCategory.amount)} of ${formatINR(totals.totalExpenses)} spent).`,
        detail: `Top category shares: ${topSharesSummary}`,
      });
    } else {
      alerts.push({
        id: 'leading-spending-category',
        title: 'Leading Spending Category',
        badgeLabel: isHighConcentration ? 'High Share' : 'Top Spend',
        severity: isHighConcentration ? 'warning' : 'info',
        message: `${topCategory.category} is your leading expense at ${formatPercentage(topCategory.percentage)} (${formatINR(topCategory.amount)} out of ${formatINR(totals.totalExpenses)} total spent).`,
        detail: `Breakdown: ${topSharesSummary}`,
      });
    }
  }

  // Smart Alert 3: Cashflow balance alert when expenses exceed income
  if (totals.currentBalance < 0) {
    alerts.push({
      id: 'balance-deficit',
      title: 'Balance Deficit Warning',
      badgeLabel: 'Overspent',
      severity: 'danger',
      message: `Your expenses (${formatINR(totals.totalExpenses)}) exceed your money received (${formatINR(totals.totalIncome)}) by ${formatINR(Math.abs(totals.currentBalance))}.`,
      detail: 'Available savings are currently ₹0 until new pocket money or income brings your balance positive.',
    });
  }

  return alerts;
}
