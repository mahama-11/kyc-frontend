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

  const reset = () => {
    setEditingId('')
    setGroupId('')
    setEmployeeId('')
    setEffectiveFrom(new Date().toISOString().slice(0, 10))
  }

  return (
    <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/60 dark:border-slate-700 dark:bg-slate-900 dark:shadow-black/20">
      <div>
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{text('memberships_title')}</h3>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{text('memberships_desc')}</p>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <select
          value={groupId}
          onChange={(e) => setGroupId(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-blue-300 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20"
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
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-blue-300 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20"
        />
        <input
          value={effectiveFrom}
          onChange={(e) => setEffectiveFrom(e.target.value)}
          type="date"
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-blue-300 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20"
        />
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          onClick={async () => {
            const payload = {
              group_id: groupId,
              employee_id: employeeId,
              membership_role: 'member',
              is_primary: true,
              effective_from: effectiveFrom,
              status: 'active',
            }
            const ok = editingId ? await onUpdate(editingId, payload) : await onCreate(payload)
            if (ok) {
              reset()
            }
          }}
          className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm shadow-blue-500/20 transition hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-400"
        >
          {editingId ? text('btn_save_membership') : text('btn_create_membership')}
        </button>

        {editingId && (
          <button onClick={reset} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200">
            {text('btn_cancel')}
          </button>
        )}
      </div>

      <div className="space-y-2">
        {memberships.map((membership) => (
          <button
            key={membership.id}
            onClick={() => {
              setEditingId(membership.id)
              setGroupId(membership.group_id)
              setEmployeeId(membership.employee_id)
              setEffectiveFrom(membership.effective_from)
            }}
            className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-left transition hover:border-slate-300 hover:bg-slate-50/70 dark:border-slate-700 dark:hover:border-slate-600 dark:hover:bg-slate-950/60"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="font-medium text-slate-800 dark:text-slate-100">{membership.employee_id}</div>
              <AttendanceStatusBadge status={membership.status} />
            </div>
            <div className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {text('label_group')} {membership.group_id} · {membership.membership_role} · {text('label_effective_from')} {membership.effective_from}
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
