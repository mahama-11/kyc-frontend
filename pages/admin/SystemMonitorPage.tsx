import React, { useState } from 'react'
import { Activity, MonitorPlay } from 'lucide-react'
import { useI18n } from '../../I18nContext'
import { useThemeMode } from '../../ThemeContext'
import { CONFIG } from '../../services/config'

export const SystemMonitorPage: React.FC = () => {
  const { theme } = useThemeMode()
  const { t } = useI18n()
  const adminText = t.admin
  const [activeDashboardId, setActiveDashboardId] = useState(CONFIG.GRAFANA.DASHBOARDS[0].id)

  const getUrl = (dashboardPath: string) => {
    const separator = dashboardPath.includes('?') ? '&' : '?'
    return `${CONFIG.GRAFANA.BASE_URL}${dashboardPath}${separator}theme=${theme}&kiosk`
  }

  const currentDashboard = CONFIG.GRAFANA.DASHBOARDS.find((d) => d.id === activeDashboardId) || CONFIG.GRAFANA.DASHBOARDS[0]

  return (
    <div className="space-y-4 animate-fade-in h-[calc(100vh-120px)] flex flex-col">
      <div className="flex justify-between items-center flex-shrink-0">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
          <MonitorPlay className="text-red-500" /> {adminText.monitor}
        </h1>
      </div>

      <div className="flex items-center gap-1 border-b border-slate-200 dark:border-slate-700 flex-shrink-0 overflow-x-auto">
        {CONFIG.GRAFANA.DASHBOARDS.map((db) => (
          <button
            key={db.id}
            onClick={() => setActiveDashboardId(db.id)}
            className={`px-4 py-3 text-sm font-medium border-b-2 transition-all whitespace-nowrap ${
              activeDashboardId === db.id
                ? 'border-red-500 text-red-600 dark:text-red-400 bg-red-50/50 dark:bg-red-900/10'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:border-slate-300'
            }`}
          >
            {adminText.monitor_tabs[db.name as keyof typeof adminText.monitor_tabs] || db.name}
          </button>
        ))}
      </div>

      <div className="flex-1 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden relative shadow-inner">
        {CONFIG.USE_MOCK ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 bg-slate-50 dark:bg-slate-900">
            <Activity size={64} className="mb-4 opacity-20" />
            <p className="text-lg font-medium">{adminText.grafana_demo}</p>
            <p className="text-sm opacity-60 mt-1">{adminText.active_panel}: {activeDashboardId.toUpperCase()}</p>
          </div>
        ) : (
          <iframe
            src={getUrl(currentDashboard.path)}
            width="100%"
            height="100%"
            frameBorder="0"
            className="w-full h-full"
            title={adminText.grafana_dashboard}
          />
        )}
      </div>
    </div>
  )
}
