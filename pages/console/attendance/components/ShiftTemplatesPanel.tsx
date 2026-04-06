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

  const reset = () => {
    setEditingId('')
    setShiftCode('')
    setName('')
    setStartTime('09:00')
    setEndTime('18:00')
    setSiteId('')
  }

  return (
    <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/60 dark:border-slate-700 dark:bg-slate-900 dark:shadow-black/20">
      <div>
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{text('shifts_title')}</h3>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{text('shifts_desc')}</p>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-5">
        <input
          value={shiftCode}
          onChange={(e) => setShiftCode(e.target.value)}
          placeholder={text('placeholder_shift_code')}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-blue-300 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20"
        />
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={text('placeholder_shift_name')}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-blue-300 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20"
        />
        <input value={startTime} onChange={(e) => setStartTime(e.target.value)} type="time" className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-blue-300 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20" />
        <input value={endTime} onChange={(e) => setEndTime(e.target.value)} type="time" className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-blue-300 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20" />
        <select value={siteId} onChange={(e) => setSiteId(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-blue-300 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20">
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
          onClick={async () => {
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
            if (ok) {
              reset()
            }
          }}
          className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm shadow-blue-500/20 transition hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-400"
        >
          {editingId ? text('btn_save_shift') : text('btn_create_shift')}
        </button>

        {editingId && (
          <button onClick={reset} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200">
            {text('btn_cancel')}
          </button>
        )}
      </div>

      <div className="space-y-2">
        {shiftTemplates.map((shift) => (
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
            className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-left transition hover:border-slate-300 hover:bg-slate-50/70 dark:border-slate-700 dark:hover:border-slate-600 dark:hover:bg-slate-950/60"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="font-medium text-slate-800 dark:text-slate-100">{shift.name}</div>
              <AttendanceStatusBadge status={shift.status} />
            </div>
            <div className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {shift.shift_code} · {shift.start_time} - {shift.end_time}
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
