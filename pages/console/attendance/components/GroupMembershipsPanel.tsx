import React from 'react'
import { AttendanceGroup, AttendanceGroupMembership } from '../types'
import { AttendanceStatusBadge, useAttendanceAdminText } from '../attendanceAdminUi'

interface GroupMembershipsPanelProps {
  groups: AttendanceGroup[]
  memberships: AttendanceGroupMembership[]
  onUpdate: (
    id: string,
    payload: {
      group_id: string
      employee_id: string
      membership_role?: string
      is_primary?: boolean
      effective_from: string
      effective_to?: string
      status?: string
    },
  ) => Promise<boolean>
  onCreate: (payload: {
    group_id: string
    employee_id: string
    membership_role?: string
    is_primary?: boolean
    effective_from: string
    effective_to?: string
    status?: string
  }) => Promise<boolean>
}

export const GroupMembershipsPanel: React.FC<GroupMembershipsPanelProps> = ({ groups, memberships, onUpdate, onCreate }) => {
  const { text } = useAttendanceAdminText()
  const [editingId, setEditingId] = React.useState('')
  const [groupId, setGroupId] = React.useState('')
  const [employeeId, setEmployeeId] = React.useState('')
  const [effectiveFrom, setEffectiveFrom] = React.useState(new Date().toISOString().slice(0, 10))
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  const reset = () => {
    setEditingId('')
    setGroupId('')
    setEmployeeId('')
    setEffectiveFrom(new Date().toISOString().slice(0, 10))
  }

  return (
    <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/50 dark:border-slate-700 dark:bg-slate-900 dark:shadow-black/20">
      <div>
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{text('memberships_title')}</h3>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{text('memberships_desc')}</p>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <select
          value={groupId}
          onChange={(e) => setGroupId(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20"
        >
          <option value="">{text('placeholder_select_group')}</option>
          {groups.map((group) => (
            <option key={group.id} value={group.id}>
              {group.name}
            </option>
          ))}
        </select>
        <input
          value={employeeId}
          onChange={(e) => setEmployeeId(e.target.value)}
          placeholder={text('placeholder_employee_id')}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20"
        />
        <input
          value={effectiveFrom}
          onChange={(e) => setEffectiveFrom(e.target.value)}
          type="date"
          className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20"
        />
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          disabled={isSubmitting}
          onClick={async () => {
            setIsSubmitting(true)
            try {
              const payload = {
                group_id: groupId,
                employee_id: employeeId,
                membership_role: 'member',
                is_primary: true,
                effective_from: effectiveFrom,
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
          {editingId ? text('btn_save_membership') : text('btn_create_membership')}
        </button>

        {editingId && (
          <button onClick={reset} className="rounded-xl border border-slate-200 bg-white px-6 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition-all hover:bg-slate-50 active:scale-[0.98] dark:border-slate-700 dark:text-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800">
            {text('btn_cancel')}
          </button>
        )}
      </div>

      <div className="space-y-2">
        {memberships.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/50 py-12 px-6 text-center dark:border-slate-700 dark:bg-slate-950/50">
            <svg className="mx-auto mb-4 h-12 w-12 text-slate-400 dark:text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">暂无考勤组成员</span>
            <p className="mt-1 text-sm text-slate-400 dark:text-slate-500">请在上方添加成员到考勤组</p>
          </div>
        ) : (
          memberships.map((membership) => (
            <button
              key={membership.id}
              onClick={() => {
                setEditingId(membership.id)
                setGroupId(membership.group_id)
                setEmployeeId(membership.employee_id)
                setEffectiveFrom(membership.effective_from)
              }}
              className="w-full rounded-2xl border border-slate-200 bg-white px-5 py-4 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md dark:border-slate-700 dark:bg-slate-900/50 dark:hover:border-slate-600"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="font-medium text-slate-800 dark:text-slate-100">{membership.employee_id}</div>
                <AttendanceStatusBadge status={membership.status} />
              </div>
              <div className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {text('label_group')} {membership.group_id} · {membership.membership_role} · {text('label_effective_from')} {membership.effective_from}
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  )
}
