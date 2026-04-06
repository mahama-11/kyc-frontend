import React from 'react'
import { AttendanceGroup } from '../types'
import { AttendanceStatusBadge, useAttendanceAdminText } from '../attendanceAdminUi'

interface GroupsPanelProps {
  groups: AttendanceGroup[]
  onUpdate: (id: string, payload: Pick<AttendanceGroup, 'code' | 'name' | 'description' | 'status'>) => Promise<boolean>
  onCreate: (payload: Pick<AttendanceGroup, 'code' | 'name' | 'description' | 'status'>) => Promise<boolean>
}

export const GroupsPanel: React.FC<GroupsPanelProps> = ({ groups, onUpdate, onCreate }) => {
  const { text } = useAttendanceAdminText()
  const [editingId, setEditingId] = React.useState('')
  const [code, setCode] = React.useState('')
  const [name, setName] = React.useState('')
  const [description, setDescription] = React.useState('')

  const reset = () => {
    setEditingId('')
    setCode('')
    setName('')
    setDescription('')
  }

  return (
    <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/60 dark:border-slate-700 dark:bg-slate-900 dark:shadow-black/20">
      <div>
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{text('groups_title')}</h3>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{text('groups_desc')}</p>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder={text('placeholder_group_code')}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-blue-300 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20"
        />
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={text('placeholder_group_name')}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-blue-300 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20"
        />
        <input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder={text('placeholder_description')}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-blue-300 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20"
        />
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          onClick={async () => {
            const ok = editingId
              ? await onUpdate(editingId, { code, name, description, status: 'active' })
              : await onCreate({ code, name, description, status: 'active' })
            if (ok) {
              reset()
            }
          }}
          className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm shadow-blue-500/20 transition hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-400"
        >
          {editingId ? text('btn_save_group') : text('btn_create_group')}
        </button>

        {editingId && (
          <button onClick={reset} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200">
            {text('btn_cancel')}
          </button>
        )}
      </div>

      <div className="space-y-2">
        {groups.map((group) => (
          <button
            key={group.id}
            onClick={() => {
              setEditingId(group.id)
              setCode(group.code)
              setName(group.name)
              setDescription(group.description || '')
            }}
            className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-left transition hover:border-slate-300 hover:bg-slate-50/70 dark:border-slate-700 dark:hover:border-slate-600 dark:hover:bg-slate-950/60"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="font-medium text-slate-800 dark:text-slate-100">{group.name}</div>
              <AttendanceStatusBadge status={group.status} />
            </div>
            <div className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {group.code} · {group.description || text('empty_value')}
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
