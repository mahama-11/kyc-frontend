import React from 'react'
import { AttendanceSite } from '../types'
import { AttendanceStatusBadge, useAttendanceAdminText } from '../attendanceAdminUi'

interface SitesPanelProps {
  sites: AttendanceSite[]
  onUpdate: (id: string, payload: Pick<AttendanceSite, 'site_code' | 'name' | 'description' | 'city' | 'state' | 'country_code' | 'radius_meters' | 'timezone' | 'status'>) => Promise<boolean>
  onCreate: (payload: Pick<AttendanceSite, 'site_code' | 'name' | 'description' | 'city' | 'state' | 'country_code' | 'radius_meters' | 'timezone' | 'status'>) => Promise<boolean>
}

export const SitesPanel: React.FC<SitesPanelProps> = ({ sites, onUpdate, onCreate }) => {
  const { text } = useAttendanceAdminText()
  const [editingId, setEditingId] = React.useState('')
  const [siteCode, setSiteCode] = React.useState('')
  const [name, setName] = React.useState('')
  const [city, setCity] = React.useState('')

  const reset = () => {
    setEditingId('')
    setSiteCode('')
    setName('')
    setCity('')
  }

  return (
    <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/60 dark:border-slate-700 dark:bg-slate-900 dark:shadow-black/20">
      <div>
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{text('sites_title')}</h3>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{text('sites_desc')}</p>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <input
          value={siteCode}
          onChange={(e) => setSiteCode(e.target.value)}
          placeholder={text('placeholder_site_code')}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-blue-300 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20"
        />
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={text('placeholder_site_name')}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-blue-300 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20"
        />
        <input
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder={text('placeholder_city')}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-blue-300 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20"
        />
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          onClick={async () => {
            const payload = { site_code: siteCode, name, city, description: '', state: '', country_code: 'TH', radius_meters: 100, timezone: 'Asia/Bangkok', status: 'active' as const }
            const ok = editingId ? await onUpdate(editingId, payload) : await onCreate(payload)
            if (ok) {
              reset()
            }
          }}
          className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm shadow-blue-500/20 transition hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-400"
        >
          {editingId ? text('btn_save_site') : text('btn_create_site')}
        </button>

        {editingId && (
          <button onClick={reset} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200">
            {text('btn_cancel')}
          </button>
        )}
      </div>

      <div className="space-y-2">
        {sites.map((site) => (
          <button
            key={site.id}
            onClick={() => {
              setEditingId(site.id)
              setSiteCode(site.site_code)
              setName(site.name)
              setCity(site.city || '')
            }}
            className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-left transition hover:border-slate-300 hover:bg-slate-50/70 dark:border-slate-700 dark:hover:border-slate-600 dark:hover:bg-slate-950/60"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="font-medium text-slate-800 dark:text-slate-100">{site.name}</div>
              <AttendanceStatusBadge status={site.status} />
            </div>
            <div className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {site.site_code} · {site.city || text('value_not_available')} · {text('label_radius')} {site.radius_meters}
              {text('metric_radius_suffix')}
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
