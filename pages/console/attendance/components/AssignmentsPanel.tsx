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

  const reset = () => {
    setEditingId('')
    setGroupId('')
    setSiteId('')
    setShiftTemplateId('')
    setNotes('')
  }

  return (
    <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/60 dark:border-slate-700 dark:bg-slate-900 dark:shadow-black/20">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{text('assignments_title')}</h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{text('assignments_desc')}</p>
        </div>
        <input
          value={assignmentDate}
          onChange={(e) => onDateChange(e.target.value)}
          type="date"
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-blue-300 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20"
        />
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
        <select value={groupId} onChange={(e) => setGroupId(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-blue-300 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20">
          <option value="">{text('placeholder_select_group')}</option>
          {groups.map((group) => (
            <option key={group.id} value={group.id}>
              {group.name}
            </option>
          ))}
        </select>
        <select value={siteId} onChange={(e) => setSiteId(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-blue-300 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20">
          <option value="">{text('placeholder_select_site')}</option>
          {sites.map((site) => (
            <option key={site.id} value={site.id}>
              {site.name}
            </option>
          ))}
        </select>
        <select value={shiftTemplateId} onChange={(e) => setShiftTemplateId(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-blue-300 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20">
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
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-blue-300 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20"
        />
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          onClick={async () => {
            const payload = {
              assignment_date: assignmentDate,
              group_id: groupId || undefined,
              site_id: siteId || undefined,
              shift_template_id: shiftTemplateId,
              assignment_source: 'manual',
              status: 'active',
              notes,
            }
            const ok = editingId ? await onUpdate(editingId, payload) : await onCreate(payload)
            if (ok) {
              reset()
            }
          }}
          className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm shadow-blue-500/20 transition hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-400"
        >
          {editingId ? text('btn_save_assignment') : text('btn_create_assignment')}
        </button>

        {editingId && (
          <button onClick={reset} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200">
            {text('btn_cancel')}
          </button>
        )}
      </div>

      <div className="space-y-2">
        {assignments.map((assignment) => (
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
            className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-left transition hover:border-slate-300 hover:bg-slate-50/70 dark:border-slate-700 dark:hover:border-slate-600 dark:hover:bg-slate-950/60"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="font-medium text-slate-800 dark:text-slate-100">{assignment.assignment_date}</div>
              <AttendanceStatusBadge status={assignment.status} />
            </div>
            <div className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {text('label_group')} {assignment.group_id || '-'} · {text('label_shift_template')} {assignment.shift_template_id} · {text('label_site')} {assignment.site_id || '-'}
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
