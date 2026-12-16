import { History, LayoutDashboard, Plus, PlusCircle, Target } from 'lucide-react';
import { ActiveSection } from '../types/finance';

interface TopNavProps {
  activeSection: ActiveSection;
  onNavigate: (section: ActiveSection) => void;
  onStartAdd: () => void;
}

const NAV_ITEMS: { id: ActiveSection; label: string; mobileLabel: string }[] = [
  { id: 'dashboard', label: 'Dashboard', mobileLabel: 'Dashboard' },
  { id: 'add', label: 'Add Transaction', mobileLabel: 'Add' },
  { id: 'history', label: 'Transaction History', mobileLabel: 'History' },
  { id: 'goal', label: 'Savings Goal', mobileLabel: 'Goal' },
];

export default function TopNav({
  activeSection,
  onNavigate,
  onStartAdd,
}: TopNavProps) {
  return (
    <>
      {/* Desktop & Tablet Top Bar (3-zone contract) */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8 md:h-16">
          {/* Zone 1: Single-element wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="text-left text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-700"
          >
            MoneyWise
          </button>

          {/* Zone 2: 4 single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`relative py-2 whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-700 ${
                    isActive
                      ? 'text-teal-800 font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[13px] h-0.5 bg-teal-700"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onStartAdd}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-xs sm:text-sm font-semibold text-white transition-colors duration-150 hover:bg-teal-800 active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Entry</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Fixed Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md md:hidden"
      >
        <div className="grid h-15 grid-cols-4 items-center px-1">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            const Icon =
              item.id === 'dashboard'
                ? LayoutDashboard
                : item.id === 'add'
                  ? PlusCircle
                  : item.id === 'history'
                    ? History
                    : Target;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1.5 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-teal-700 ${
                  isActive
                    ? 'text-teal-800 font-semibold'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon
                  className={`h-5 w-5 ${isActive ? 'stroke-[2.25]' : 'stroke-[1.75]'}`}
                  aria-hidden="true"
                />
                <span className="text-[11px] leading-tight whitespace-nowrap">
                  {item.mobileLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
