import React from 'react'
import { AttendanceShiftTemplate, AttendanceSite } from '../types'
import { AttendanceStatusBadge, useAttendanceAdminText } from '../attendanceAdminUi'

interface ShiftTemplatesPanelProps {
  sites: AttendanceSite[]
  shiftTemplates: AttendanceShiftTemplate[]
  onUpdate: (
    id: string,
    payload: Pick<
      AttendanceShiftTemplate,
      'shift_code' | 'name' | 'description' | 'start_time' | 'end_time' | 'late_grace_minutes' | 'early_leave_grace_minutes' | 'default_site_id' | 'status'
    >,
  ) => Promise<boolean>
  onCreate: (
    payload: Pick<
      AttendanceShiftTemplate,
      'shift_code' | 'name' | 'description' | 'start_time' | 'end_time' | 'late_grace_minutes' | 'early_leave_grace_minutes' | 'default_site_id' | 'status'
    >,
  ) => Promise<boolean>
}

export const ShiftTemplatesPanel: React.FC<ShiftTemplatesPanelProps> = ({ sites, shiftTemplates, onUpdate, onCreate }) => {
  const { text } = useAttendanceAdminText()
  const [editingId, setEditingId] = React.useState('')
  const [shiftCode, setShiftCode] = React.useState('')
  const [name, setName] = React.useState('')
  const [startTime, setStartTime] = React.useState('09:00')
  const [endTime, setEndTime] = React.useState('18:00')
  const [siteId, setSiteId] = React.useState('')
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  const reset = () => {
    setEditingId('')
    setShiftCode('')
    setName('')
    setStartTime('09:00')
    setEndTime('18:00')
    setSiteId('')
  }

  return (
    <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/50 dark:border-slate-700 dark:bg-slate-900 dark:shadow-black/20">
      <div>
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{text('shifts_title')}</h3>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{text('shifts_desc')}</p>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-5">
        <input
          value={shiftCode}
          onChange={(e) => setShiftCode(e.target.value)}
          placeholder={text('placeholder_shift_code')}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20"
        />
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={text('placeholder_shift_name')}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20"
        />
        <input value={startTime} onChange={(e) => setStartTime(e.target.value)} type="time" className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20" />
        <input value={endTime} onChange={(e) => setEndTime(e.target.value)} type="time" className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20" />
        <select value={siteId} onChange={(e) => setSiteId(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20">
          <option value="">{text('placeholder_default_site')}</option>
          {sites.map((site) => (
            <option key={site.id} value={site.id}>
              {site.name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          disabled={isSubmitting}
          onClick={async () => {
            setIsSubmitting(true)
            try {
              const payload = {
                shift_code: shiftCode,
                name,
                description: '',
                start_time: startTime,
                end_time: endTime,
                late_grace_minutes: 10,
                early_leave_grace_minutes: 10,
                default_site_id: siteId || undefined,
                status: 'active',
              }
              const ok = editingId ? await onUpdate(editingId, payload) : await onCreate(payload)
              if (ok) reset()
            } finally {
              setIsSubmitting(false)
            }
          }}
          className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-500/20 transition-all hover:bg-blue-700 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center min-w-[120px] dark:bg-blue-600 dark:hover:bg-blue-500"
        >
          {isSubmitting ? (
            <svg className="animate-spin h-4 w-4 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
          ) : null}
          {editingId ? text('btn_save_shift') : text('btn_create_shift')}
        </button>

        {editingId && (
          <button onClick={reset} className="rounded-xl border border-slate-200 bg-white px-6 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition-all hover:bg-slate-50 active:scale-[0.98] dark:border-slate-700 dark:text-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800">
            {text('btn_cancel')}
          </button>
        )}
      </div>

      <div className="space-y-2">
        {shiftTemplates.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/50 py-12 px-6 text-center dark:border-slate-700 dark:bg-slate-950/50">
            <svg className="mx-auto mb-4 h-12 w-12 text-slate-400 dark:text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">暂无班次模板</span>
            <p className="mt-1 text-sm text-slate-400 dark:text-slate-500">请在上方创建新的班次</p>
          </div>
        ) : (
          shiftTemplates.map((shift) => (
            <button
              key={shift.id}
              onClick={() => {
                setEditingId(shift.id)
                setShiftCode(shift.shift_code)
                setName(shift.name)
                setStartTime(shift.start_time)
                setEndTime(shift.end_time)
                setSiteId(shift.default_site_id || '')
              }}
              className="w-full rounded-2xl border border-slate-200 bg-white px-5 py-4 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md dark:border-slate-700 dark:bg-slate-900/50 dark:hover:border-slate-600"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="font-medium text-slate-800 dark:text-slate-100">{shift.name}</div>
                <AttendanceStatusBadge status={shift.status} />
              </div>
              <div className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {shift.shift_code} · {shift.start_time} - {shift.end_time}
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  )
}
