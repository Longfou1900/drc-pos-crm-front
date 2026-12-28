import { useTranslation } from 'react-i18next';
import { money } from '../../shared/i18n';

export function DashboardPage() {
  const { t, i18n } = useTranslation();
  const stats = [
    { k: 'todaySales', v: money(1842.5, i18n.language), accent: 'bg-brand' },
    { k: 'orders', v: '27', accent: 'bg-accent' },
    { k: 'lowStock', v: '5', accent: 'bg-danger' },
    { k: 'openShifts', v: '2', accent: 'bg-ok' },
  ];
  const week = [38, 52, 44, 61, 70, 58, 82];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-extrabold sm:text-3xl">{t('admin.dashboard')}</h1>
        <span className="badge-brand">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full rounded-full bg-ok animate-pulse-ring" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-ok" />
          </span>
          Live Overview
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s, idx) => (
          <div
            key={s.k}
            className="card hover-jump relative overflow-hidden p-5 hover:border-brand/50 hover:shadow-card-hover animate-fly-swoop"
            style={{ animationDelay: `${idx * 70}ms` }}
          >
            <span className={`absolute inset-x-0 top-0 h-1 ${s.accent}`} />
            <p className="text-sm font-medium text-muted">{t(`admin.${s.k}`)}</p>
            <p className="mt-2 text-2xl font-extrabold sm:text-3xl">{s.v}</p>
          </div>
        ))}
      </div>

      <div className="card p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-bold text-ink">Sales — Last 7 Days</h2>
          <span className="text-xs font-semibold text-brand">Peak: 82%</span>
        </div>
        <div className="flex h-48 items-end gap-2 sm:h-56 sm:gap-4 lg:h-64" role="img" aria-label="Sales last 7 days">
          {week.map((h, i) => (
            <div key={i} className="group flex h-full flex-1 flex-col justify-end">
              <div
                className="w-full rounded-t-lg transition-all duration-300 group-hover:brightness-110 group-hover:shadow-glow animate-bar-rise"
                style={{
                  height: `${h}%`,
                  animationDelay: `${i * 80}ms`,
                  background:
                    i === week.length - 1
                      ? 'linear-gradient(180deg, rgb(var(--accent)) 0%, rgb(var(--brand)) 100%)'
                      : 'linear-gradient(180deg, rgb(var(--brand-glow)) 0%, rgb(var(--brand)) 100%)',
                }}
              />
            </div>
          ))}
        </div>
      </div>

      <p className="text-xs text-muted">{t('admin.demoData')}</p>
    </div>
  );
}
