import React from 'react'
import { AttendancePolicy } from '../types'
import { AttendanceStatusBadge, useAttendanceAdminText } from '../attendanceAdminUi'

interface SettingsPanelProps {
  policy: AttendancePolicy | null
  loading: boolean
  onSave: (payload: Pick<AttendancePolicy, 'punch_mode' | 'allow_late_punch' | 'require_location'>) => Promise<boolean>
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({ policy, loading, onSave }) => {
  const { text } = useAttendanceAdminText()
  const [punchMode, setPunchMode] = React.useState(policy?.punch_mode || 'liveness_active')
  const [allowLatePunch, setAllowLatePunch] = React.useState(Boolean(policy?.allow_late_punch))
  const [requireLocation, setRequireLocation] = React.useState(Boolean(policy?.require_location))

  React.useEffect(() => {
    if (!policy) {
      return
    }
    setPunchMode(policy.punch_mode)
    setAllowLatePunch(policy.allow_late_punch)
    setRequireLocation(policy.require_location)
  }, [policy])

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/60 dark:border-slate-700 dark:bg-slate-900 dark:shadow-black/20">
      <div className="mb-6">
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">{text('settings_title')}</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{text('settings_desc')}</p>
      </div>

      <div className="mb-5 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-700 dark:bg-slate-950/60">
        <div className="text-xs font-medium uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500">{text('label_punch_mode')}</div>
        <div className="mt-3 flex items-center gap-3">
          <AttendanceStatusBadge status={punchMode} />
          <span className="text-sm text-slate-600 dark:text-slate-300">{text(`punch_mode_${punchMode}`, punchMode)}</span>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">{text('label_punch_mode')}</label>
          <select
            value={punchMode}
            onChange={(e) => setPunchMode(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 shadow-sm outline-none transition focus:border-blue-300 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20"
          >
            <option value="photo_only">{text('punch_mode_photo_only')}</option>
            <option value="liveness_silent">{text('punch_mode_liveness_silent')}</option>
            <option value="liveness_active">{text('punch_mode_liveness_active')}</option>
          </select>
        </div>

        <label className="flex items-center justify-between rounded-2xl border border-slate-200 px-4 py-3 dark:border-slate-700 dark:bg-slate-950/40">
          <div>
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{text('label_allow_late')}</span>
          </div>
          <input type="checkbox" checked={allowLatePunch} onChange={(e) => setAllowLatePunch(e.target.checked)} className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 dark:border-slate-600 dark:bg-slate-900" />
        </label>

        <label className="flex items-center justify-between rounded-2xl border border-slate-200 px-4 py-3 dark:border-slate-700 dark:bg-slate-950/40">
          <div>
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{text('label_require_location')}</span>
          </div>
          <input type="checkbox" checked={requireLocation} onChange={(e) => setRequireLocation(e.target.checked)} className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 dark:border-slate-600 dark:bg-slate-900" />
        </label>
      </div>

      <div className="mt-6">
        <button
          onClick={() => onSave({ punch_mode: punchMode, allow_late_punch: allowLatePunch, require_location: requireLocation })}
          disabled={loading}
          className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm shadow-blue-500/20 transition hover:bg-blue-700 disabled:opacity-50 dark:bg-blue-500 dark:hover:bg-blue-400"
        >
          {loading ? text('saving') : text('btn_save_settings')}
        </button>
      </div>
    </div>
  )
}
