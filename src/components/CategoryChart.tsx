import { useState } from 'react';
import { PieChart } from 'lucide-react';
import { CategorySummary } from '../types/finance';
import { formatINR, formatPercentage } from '../utils/currency';

interface CategoryChartProps {
  categories: CategorySummary[];
  totalExpenses: number;
  onAddExpense: () => void;
}

export default function CategoryChart({
  categories,
  totalExpenses,
  onAddExpense,
}: CategoryChartProps) {
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);

  const radius = 64;
  const strokeWidth = 22;
  const circumference = 2 * Math.PI * radius;

  // Precompute cumulative segment offsets for SVG donut
  let cumulativeFraction = 0;
  const segments = categories.map((item) => {
    const fraction = totalExpenses > 0 ? item.amount / totalExpenses : 0;
    const dashLength = fraction * circumference;
    const dashOffset = -cumulativeFraction * circumference;
    cumulativeFraction += fraction;
    return {
      ...item,
      dashLength,
      dashOffset,
    };
  });

  const activeItem = hoveredCategory
    ? categories.find((c) => c.category === hoveredCategory) ?? null
    : null;

  return (
    <section
      aria-labelledby="category-spending-heading"
      className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 pb-4">
        <div>
          <h2
            id="category-spending-heading"
            className="text-base sm:text-lg font-semibold text-slate-900"
          >
            Category Spending Breakdown
          </h2>
          <p className="mt-0.5 text-xs sm:text-sm text-slate-500">
            Share of total expenses across categories
          </p>
        </div>
        {totalExpenses > 0 && (
          <span className="text-sm font-semibold text-slate-900 tabular-nums">
            {formatINR(totalExpenses)} spent
          </span>
        )}
      </div>

      {categories.length === 0 || totalExpenses <= 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
            <PieChart className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="mt-3 text-sm font-semibold text-slate-900">
            No expenses recorded yet
          </h3>
          <p className="mt-1 max-w-xs text-xs sm:text-sm text-slate-500">
            Log an expense transaction to see how your spending splits across categories.
          </p>
          <button
            type="button"
            onClick={onAddExpense}
            className="mt-4 inline-flex min-h-[40px] items-center rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-xs sm:text-sm font-medium text-slate-800 transition-colors hover:bg-slate-100"
          >
            Log an Expense
          </button>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-1 items-center gap-6 sm:grid-cols-12">
          {/* SVG Donut Chart */}
          <div className="relative mx-auto flex h-44 w-44 items-center justify-center sm:col-span-5">
            <svg
              viewBox="0 0 180 180"
              className="h-full w-full -rotate-90"
              role="img"
              aria-label="Donut chart of category spending percentages"
            >
              <circle
                cx="90"
                cy="90"
                r={radius}
                fill="none"
                stroke="#f1f5f9"
                strokeWidth={strokeWidth}
              />
              {segments.map((seg) => {
                const isDimmed =
                  hoveredCategory !== null && hoveredCategory !== seg.category;
                return (
                  <circle
                    key={seg.category}
                    cx="90"
                    cy="90"
                    r={radius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth={strokeWidth}
                    strokeDasharray={`${seg.dashLength} ${circumference}`}
                    strokeDashoffset={seg.dashOffset}
                    className="cursor-pointer transition-opacity duration-150"
                    style={{ opacity: isDimmed ? 0.35 : 1 }}
                    onMouseEnter={() => setHoveredCategory(seg.category)}
                    onMouseLeave={() => setHoveredCategory(null)}
                  />
                );
              })}
            </svg>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
              <span className="text-[11px] font-medium text-slate-500 truncate max-w-[100px]">
                {activeItem ? activeItem.category : 'Total Spent'}
              </span>
              <span className="mt-0.5 text-base font-bold text-slate-900 tabular-nums">
                {formatINR(activeItem ? activeItem.amount : totalExpenses)}
              </span>
              {activeItem && (
                <span className="text-[11px] font-semibold text-teal-700 tabular-nums">
                  {formatPercentage(activeItem.percentage)}
                </span>
              )}
            </div>
          </div>

          {/* Ranked Category List & Bars */}
          <div className="space-y-3 sm:col-span-7">
            {categories.map((item) => {
              const isHighlighted = hoveredCategory === item.category;
              return (
                <div
                  key={item.category}
                  onMouseEnter={() => setHoveredCategory(item.category)}
                  onMouseLeave={() => setHoveredCategory(null)}
                  className={`rounded-lg px-2 py-1.5 transition-colors duration-150 ${
                    isHighlighted ? 'bg-slate-50' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-2.5 shrink-0 rounded-sm"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="truncate font-medium text-slate-800">
                        {item.category}
                      </span>
                      <span className="text-xs text-slate-400 tabular-nums">
                        ({item.count})
                      </span>
                    </div>
                    <div className="flex shrink-0 items-baseline gap-2 tabular-nums">
                      <span className="font-semibold text-slate-900">
                        {formatINR(item.amount)}
                      </span>
                      <span className="w-11 text-right text-xs font-medium text-slate-500">
                        {formatPercentage(item.percentage)}
                      </span>
                    </div>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full transition-all duration-200"
                      style={{
                        width: `${Math.min(100, Math.max(2, item.percentage))}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
