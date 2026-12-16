export type TransactionType = 'income' | 'expense';

export type ActiveSection = 'dashboard' | 'add' | 'history' | 'goal';

export interface Transaction {
  id: string;
  date: string; // YYYY-MM-DD
  type: TransactionType;
  category: string;
  amount: number;
  note: string;
  createdAt: number;
}

export interface SavingsGoal {
  title: string;
  targetAmount: number;
  targetDate: string; // YYYY-MM-DD
  updatedAt: number;
}

export interface FinancialTotals {
  totalIncome: number;
  totalExpenses: number;
  currentBalance: number;
}

export interface CategorySummary {
  category: string;
  amount: number;
  percentage: number;
  count: number;
  color: string;
}

export type AlertSeverity = 'success' | 'warning' | 'danger' | 'info';

export interface SmartAlert {
  id: string;
  title: string;
  message: string;
  detail?: string;
  severity: AlertSeverity;
  badgeLabel: string;
}

export interface TransactionFilters {
  search: string;
  type: 'all' | TransactionType;
  category: string;
  dateFrom: string;
  dateTo: string;
}

export const INCOME_CATEGORIES: readonly string[] = [
  'Pocket Money',
  'Part-Time / Freelance',
  'Scholarship / Stipend',
  'Gift / Festival',
  'Refund',
  'Other Income',
];

export const EXPENSE_CATEGORIES: readonly string[] = [
  'Food & Snacks',
  'Transport',
  'Books & Study',
  'Mobile & Internet',
  'Entertainment',
  'Shopping',
  'Hostel / Rent',
  'Other Expense',
];

export const ALL_CATEGORIES: readonly string[] = [
  ...EXPENSE_CATEGORIES,
  ...INCOME_CATEGORIES,
];

export const CATEGORY_COLOR_MAP: Record<string, string> = {
  'Food & Snacks': '#0f766e',
  Transport: '#0284c7',
  'Books & Study': '#4f46e5',
  'Mobile & Internet': '#0d9488',
  Entertainment: '#d97706',
  Shopping: '#e11d48',
  'Hostel / Rent': '#7c3aed',
  'Other Expense': '#64748b',
};

export const FALLBACK_CHART_COLORS: readonly string[] = [
  '#0f766e',
  '#0284c7',
  '#4f46e5',
  '#d97706',
  '#e11d48',
  '#7c3aed',
  '#0d9488',
  '#64748b',
];
