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
    <div className="rounded-3xl border border-slate-200 bg-white p-6 md:p-8 shadow-sm shadow-slate-200/50 dark:border-slate-700 dark:bg-slate-900 dark:shadow-black/20">
      <div className="mb-8 border-b border-slate-100 pb-6 dark:border-slate-800">
        <h2 className="text-xl font-bold text-slate-900 tracking-tight dark:text-slate-100">{text('settings_title')}</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{text('settings_desc')}</p>
      </div>

      <div className="mb-8 rounded-2xl border border-blue-100/50 bg-blue-50/30 p-5 shadow-inner dark:border-slate-700 dark:bg-slate-950/60">
        <div className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-slate-500">{text('label_punch_mode')}</div>
        <div className="mt-4 flex items-center gap-4">
          <AttendanceStatusBadge status={punchMode} />
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{text(`punch_mode_${punchMode}`, punchMode)}</span>
        </div>
      </div>

      <div className="flex flex-col gap-6">
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">{text('label_punch_mode')}</label>
          <select
            value={punchMode}
            onChange={(e) => setPunchMode(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20"
          >
            <option value="photo_only">{text('punch_mode_photo_only')}</option>
            <option value="liveness_silent">{text('punch_mode_liveness_silent')}</option>
            <option value="liveness_active">{text('punch_mode_liveness_active')}</option>
          </select>
        </div>

        <label className="group flex cursor-pointer items-center justify-between rounded-2xl border border-slate-200 px-5 py-4 transition-all hover:bg-slate-50 hover:shadow-sm dark:border-slate-700 dark:bg-slate-950/40 dark:hover:bg-slate-800/50">
          <div className="flex flex-col gap-1">
            <span className="text-sm font-semibold text-slate-700 group-hover:text-slate-900 dark:text-slate-200">{text('label_allow_late')}</span>
            <span className="text-xs text-slate-500">Enable employees to submit attendance even after the scheduled time</span>
          </div>
          <div className="relative inline-flex items-center">
            <input type="checkbox" checked={allowLatePunch} onChange={(e) => setAllowLatePunch(e.target.checked)} className="peer sr-only" />
            <div className="h-6 w-11 rounded-full bg-slate-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-blue-600 peer-checked:after:translate-x-full peer-checked:after:border-white peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:border-gray-600 dark:bg-gray-700 dark:peer-focus:ring-blue-800"></div>
          </div>
        </label>

        <label className="group flex cursor-pointer items-center justify-between rounded-2xl border border-slate-200 px-5 py-4 transition-all hover:bg-slate-50 hover:shadow-sm dark:border-slate-700 dark:bg-slate-950/40 dark:hover:bg-slate-800/50">
          <div className="flex flex-col gap-1">
            <span className="text-sm font-semibold text-slate-700 group-hover:text-slate-900 dark:text-slate-200">{text('label_require_location')}</span>
            <span className="text-xs text-slate-500">Enforce GPS or WiFi location validation for all punches</span>
          </div>
          <div className="relative inline-flex items-center">
            <input type="checkbox" checked={requireLocation} onChange={(e) => setRequireLocation(e.target.checked)} className="peer sr-only" />
            <div className="h-6 w-11 rounded-full bg-slate-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-blue-600 peer-checked:after:translate-x-full peer-checked:after:border-white peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:border-gray-600 dark:bg-gray-700 dark:peer-focus:ring-blue-800"></div>
          </div>
        </label>
      </div>

      <div className="mt-8 border-t border-slate-100 pt-6 dark:border-slate-800">
        <button
          onClick={() => onSave({ punch_mode: punchMode, allow_late_punch: allowLatePunch, require_location: requireLocation })}
          disabled={loading}
          className="w-full sm:w-auto rounded-xl bg-blue-600 px-8 py-3 text-sm font-bold text-white shadow-md shadow-blue-500/20 transition-all hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-500/30 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center min-w-[140px]"
        >
          {loading ? (
            <svg className="animate-spin h-5 w-5 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
          ) : null}
          {loading ? text('saving') : text('btn_save_settings')}
        </button>
      </div>
    </div>
  )
}
