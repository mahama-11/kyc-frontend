import React from 'react'
import { AttendanceGroup, AttendanceShiftAssignment, AttendanceShiftTemplate, AttendanceSite } from '../types'
import { AttendanceStatusBadge, useAttendanceAdminText } from '../attendanceAdminUi'

interface AssignmentsPanelProps {
  assignmentDate: string
  onDateChange: (value: string) => void
  groups: AttendanceGroup[]
  sites: AttendanceSite[]
  shiftTemplates: AttendanceShiftTemplate[]
  assignments: AttendanceShiftAssignment[]
  onUpdate: (id: string, payload: {
    assignment_date: string
    group_id?: string
    employee_id?: string
    site_id?: string
    shift_template_id: string
    assignment_source?: string
    status?: string
    notes?: string
  }) => Promise<boolean>
  onCreate: (payload: {
    assignment_date: string
    group_id?: string
    employee_id?: string
    site_id?: string
    shift_template_id: string
    assignment_source?: string
    status?: string
    notes?: string
  }) => Promise<boolean>
}

export const AssignmentsPanel: React.FC<AssignmentsPanelProps> = ({ assignmentDate, onDateChange, groups, sites, shiftTemplates, assignments, onUpdate, onCreate }) => {
  const { text } = useAttendanceAdminText()
  const [editingId, setEditingId] = React.useState('')
  const [groupId, setGroupId] = React.useState('')
  const [siteId, setSiteId] = React.useState('')
  const [shiftTemplateId, setShiftTemplateId] = React.useState('')
  const [notes, setNotes] = React.useState('')
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  const reset = () => {
    setEditingId('')
    setGroupId('')
    setSiteId('')
    setShiftTemplateId('')
    setNotes('')
  }

  return (
    <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/50 dark:border-slate-700 dark:bg-slate-900 dark:shadow-black/20">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{text('assignments_title')}</h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{text('assignments_desc')}</p>
        </div>
        <input
          value={assignmentDate}
          onChange={(e) => onDateChange(e.target.value)}
          type="date"
          className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20"
        />
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
        <select value={groupId} onChange={(e) => setGroupId(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20">
          <option value="">{text('placeholder_select_group')}</option>
          {groups.map((group) => (
            <option key={group.id} value={group.id}>
              {group.name}
            </option>
          ))}
        </select>
        <select value={siteId} onChange={(e) => setSiteId(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20">
          <option value="">{text('placeholder_select_site')}</option>
          {sites.map((site) => (
            <option key={site.id} value={site.id}>
              {site.name}
            </option>
          ))}
        </select>
        <select value={shiftTemplateId} onChange={(e) => setShiftTemplateId(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20">
          <option value="">{text('placeholder_select_shift')}</option>
          {shiftTemplates.map((shift) => (
            <option key={shift.id} value={shift.id}>
              {shift.name}
            </option>
          ))}
        </select>
        <input
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder={text('placeholder_notes')}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20"
        />
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          disabled={isSubmitting}
          onClick={async () => {
            setIsSubmitting(true)
            const payload = {
              assignment_date: assignmentDate,
              group_id: groupId || undefined,
              site_id: siteId || undefined,
              shift_template_id: shiftTemplateId,
              assignment_source: 'manual',
              status: 'active',
              notes,
            }
            try {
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
          {editingId ? text('btn_save_assignment') : text('btn_create_assignment')}
        </button>

        {editingId && (
          <button onClick={reset} className="rounded-xl border border-slate-200 bg-white px-6 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition-all hover:bg-slate-50 active:scale-[0.98] dark:border-slate-700 dark:text-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800">
            {text('btn_cancel')}
          </button>
        )}
      </div>

      <div className="space-y-2">
        {assignments.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/50 py-12 px-6 text-center dark:border-slate-700 dark:bg-slate-950/50">
            <svg className="mx-auto mb-4 h-12 w-12 text-slate-400 dark:text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">暂无排班分配记录</span>
            <p className="mt-1 text-sm text-slate-400 dark:text-slate-500">请在上方创建新的排班记录</p>
          </div>
        ) : (
          assignments.map((assignment) => (
            <button
              key={assignment.id}
              onClick={() => {
                setEditingId(assignment.id)
                onDateChange(assignment.assignment_date)
                setGroupId(assignment.group_id || '')
                setSiteId(assignment.site_id || '')
                setShiftTemplateId(assignment.shift_template_id)
                setNotes(assignment.notes || '')
              }}
              className="w-full rounded-2xl border border-slate-200 bg-white px-5 py-4 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md dark:border-slate-700 dark:bg-slate-900/50 dark:hover:border-slate-600"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="font-medium text-slate-800 dark:text-slate-100">{assignment.assignment_date}</div>
                <AttendanceStatusBadge status={assignment.status} />
              </div>
              <div className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {text('label_group')} {assignment.group_id || '-'} · {text('label_shift_template')} {assignment.shift_template_id} · {text('label_site')} {assignment.site_id || '-'}
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  )
}
