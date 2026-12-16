import { SavingsGoal, Transaction } from '../types/finance';
import { addDaysISO, getTodayISO, isValidDateString } from './date';

const TRANSACTIONS_KEY = 'moneywise_transactions_v1';
const GOAL_KEY = 'moneywise_goal_v1';
const DEMO_FLAG_KEY = 'moneywise_is_demo_v1';
const INITIALIZED_KEY = 'moneywise_initialized_v1';

export function buildDemoTransactions(todayISO: string = getTodayISO()): Transaction[] {
  const baseTime = Date.now();
  return [
    {
      id: 'demo-tx-1',
      date: addDaysISO(todayISO, -1),
      type: 'expense',
      category: 'Food & Snacks',
      amount: 380,
      note: 'South Indian breakfast & coffee with friends',
      createdAt: baseTime - 1000 * 60 * 60 * 24 * 1,
    },
    {
      id: 'demo-tx-2',
      date: addDaysISO(todayISO, -2),
      type: 'expense',
      category: 'Entertainment',
      amount: 450,
      note: 'Weekend movie ticket',
      createdAt: baseTime - 1000 * 60 * 60 * 24 * 2,
    },
    {
      id: 'demo-tx-3',
      date: addDaysISO(todayISO, -4),
      type: 'expense',
      category: 'Mobile & Internet',
      amount: 299,
      note: 'Monthly prepaid 5G recharge',
      createdAt: baseTime - 1000 * 60 * 60 * 24 * 4,
    },
    {
      id: 'demo-tx-4',
      date: addDaysISO(todayISO, -6),
      type: 'expense',
      category: 'Food & Snacks',
      amount: 540,
      note: 'College canteen lunches',
      createdAt: baseTime - 1000 * 60 * 60 * 24 * 6,
    },
    {
      id: 'demo-tx-5',
      date: addDaysISO(todayISO, -8),
      type: 'income',
      category: 'Part-Time / Freelance',
      amount: 1800,
      note: 'Weekend maths tutoring session',
      createdAt: baseTime - 1000 * 60 * 60 * 24 * 8,
    },
    {
      id: 'demo-tx-6',
      date: addDaysISO(todayISO, -10),
      type: 'expense',
      category: 'Books & Study',
      amount: 680,
      note: 'Reference textbook & lab records',
      createdAt: baseTime - 1000 * 60 * 60 * 24 * 10,
    },
    {
      id: 'demo-tx-7',
      date: addDaysISO(todayISO, -12),
      type: 'expense',
      category: 'Transport',
      amount: 420,
      note: 'Metro & bus student pass',
      createdAt: baseTime - 1000 * 60 * 60 * 24 * 12,
    },
    {
      id: 'demo-tx-8',
      date: addDaysISO(todayISO, -14),
      type: 'income',
      category: 'Pocket Money',
      amount: 3500,
      note: 'Monthly pocket money allowance',
      createdAt: baseTime - 1000 * 60 * 60 * 24 * 14,
    },
  ];
}

export function buildDemoGoal(todayISO: string = getTodayISO()): SavingsGoal {
  return {
    title: 'Laptop Upgrade Fund',
    targetAmount: 10000,
    targetDate: addDaysISO(todayISO, 30),
    updatedAt: Date.now(),
  };
}

function isValidTransaction(raw: unknown): raw is Transaction {
  if (!raw || typeof raw !== 'object') {
    return false;
  }
  const obj = raw as Record<string, unknown>;
  return (
    typeof obj.id === 'string' &&
    obj.id.length > 0 &&
    typeof obj.date === 'string' &&
    isValidDateString(obj.date) &&
    (obj.type === 'income' || obj.type === 'expense') &&
    typeof obj.category === 'string' &&
    obj.category.length > 0 &&
    typeof obj.amount === 'number' &&
    Number.isFinite(obj.amount) &&
    obj.amount > 0 &&
    typeof obj.note === 'string' &&
    typeof obj.createdAt === 'number'
  );
}

function isValidGoal(raw: unknown): raw is SavingsGoal {
  if (!raw || typeof raw !== 'object') {
    return false;
  }
  const obj = raw as Record<string, unknown>;
  return (
    typeof obj.title === 'string' &&
    typeof obj.targetAmount === 'number' &&
    Number.isFinite(obj.targetAmount) &&
    obj.targetAmount > 0 &&
    typeof obj.targetDate === 'string' &&
    isValidDateString(obj.targetDate) &&
    typeof obj.updatedAt === 'number'
  );
}

export interface LoadedState {
  transactions: Transaction[];
  goal: SavingsGoal | null;
  isDemoData: boolean;
}

export function loadInitialState(): LoadedState {
  try {
    const initialized = localStorage.getItem(INITIALIZED_KEY);
    if (!initialized) {
      const demoTransactions = buildDemoTransactions();
      const demoGoal = buildDemoGoal();
      localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(demoTransactions));
      localStorage.setItem(GOAL_KEY, JSON.stringify(demoGoal));
      localStorage.setItem(DEMO_FLAG_KEY, 'true');
      localStorage.setItem(INITIALIZED_KEY, 'true');
      return {
        transactions: demoTransactions,
        goal: demoGoal,
        isDemoData: true,
      };
    }

    const rawTx = localStorage.getItem(TRANSACTIONS_KEY);
    const parsedTx = rawTx ? JSON.parse(rawTx) : [];
    const transactions = Array.isArray(parsedTx)
      ? parsedTx.filter(isValidTransaction)
      : [];

    const rawGoal = localStorage.getItem(GOAL_KEY);
    const parsedGoal = rawGoal ? JSON.parse(rawGoal) : null;
    const goal = isValidGoal(parsedGoal) ? parsedGoal : null;

    const isDemoData = localStorage.getItem(DEMO_FLAG_KEY) === 'true';

    return {
      transactions,
      goal,
      isDemoData,
    };
  } catch {
    return {
      transactions: [],
      goal: null,
      isDemoData: false,
    };
  }
}

export function saveTransactions(transactions: Transaction[]): void {
  try {
    localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(transactions));
    localStorage.setItem(INITIALIZED_KEY, 'true');
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function saveGoal(goal: SavingsGoal | null): void {
  try {
    if (goal) {
      localStorage.setItem(GOAL_KEY, JSON.stringify(goal));
    } else {
      localStorage.removeItem(GOAL_KEY);
    }
    localStorage.setItem(INITIALIZED_KEY, 'true');
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function setDemoFlag(isDemo: boolean): void {
  try {
    localStorage.setItem(DEMO_FLAG_KEY, isDemo ? 'true' : 'false');
    localStorage.setItem(INITIALIZED_KEY, 'true');
  } catch {
    // Ignore storage quota errors gracefully
  }
}
