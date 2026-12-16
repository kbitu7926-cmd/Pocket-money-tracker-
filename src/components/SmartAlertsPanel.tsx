import { AlertTriangle, CheckCircle2, Info, ShieldAlert } from 'lucide-react';
import { AlertSeverity, SmartAlert } from '../types/finance';

interface SmartAlertsPanelProps {
  alerts: SmartAlert[];
}

const SEVERITY_STYLES: Record<
  AlertSeverity,
  { container: string; title: string; label: string; iconColor: string }
> = {
  success: {
    container: 'border-emerald-200 bg-emerald-50/60',
    title: 'text-emerald-950',
    label: 'text-emerald-800',
    iconColor: 'text-emerald-700',
  },
  warning: {
    container: 'border-amber-200 bg-amber-50/60',
    title: 'text-amber-950',
    label: 'text-amber-800',
    iconColor: 'text-amber-700',
  },
  danger: {
    container: 'border-rose-200 bg-rose-50/60',
    title: 'text-rose-950',
    label: 'text-rose-800',
    iconColor: 'text-rose-700',
  },
  info: {
    container: 'border-slate-200 bg-white',
    title: 'text-slate-900',
    label: 'text-teal-800',
    iconColor: 'text-teal-700',
  },
};

export default function SmartAlertsPanel({ alerts }: SmartAlertsPanelProps) {
  return (
    <section aria-labelledby="smart-alerts-heading">
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <h2
          id="smart-alerts-heading"
          className="text-base sm:text-lg font-semibold text-slate-900"
        >
          Smart Insights & Alerts
        </h2>
        <span className="text-xs text-slate-500">
          Calculated live from saved transactions
        </span>
      </div>

      <div
        className={`grid grid-cols-1 gap-4 ${
          alerts.length >= 3 ? 'lg:grid-cols-3' : 'md:grid-cols-2'
        }`}
      >
        {alerts.map((alert) => {
          const styles = SEVERITY_STYLES[alert.severity];
          const Icon =
            alert.severity === 'success'
              ? CheckCircle2
              : alert.severity === 'warning'
                ? AlertTriangle
                : alert.severity === 'danger'
                  ? ShieldAlert
                  : Info;

          return (
            <article
              key={alert.id}
              className={`flex flex-col justify-between rounded-2xl border p-4 sm:p-5 ${styles.container}`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${styles.iconColor}`}
                      aria-hidden="true"
                    />
                    <h3 className={`text-sm font-semibold truncate ${styles.title}`}>
                      {alert.title}
                    </h3>
                  </div>
                  <span
                    className={`text-xs font-semibold whitespace-nowrap shrink-0 ${styles.label}`}
                  >
                    {alert.badgeLabel}
                  </span>
                </div>

                <p className="mt-2.5 text-sm leading-relaxed text-slate-800">
                  {alert.message}
                </p>
              </div>

              {alert.detail && (
                <p className="mt-2.5 border-t border-slate-900/10 pt-2 text-xs text-slate-600 tabular-nums">
                  {alert.detail}
                </p>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
