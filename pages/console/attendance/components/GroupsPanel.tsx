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
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  const reset = () => {
    setEditingId('')
    setCode('')
    setName('')
    setDescription('')
  }

  return (
    <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/50 dark:border-slate-700 dark:bg-slate-900 dark:shadow-black/20">
      <div>
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{text('groups_title')}</h3>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{text('groups_desc')}</p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder={text('placeholder_group_code')}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20"
        />
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={text('placeholder_group_name')}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20"
        />
        <input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder={text('placeholder_description')}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20"
        />
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          disabled={isSubmitting}
          onClick={async () => {
            setIsSubmitting(true)
            try {
              const ok = editingId
                ? await onUpdate(editingId, { code, name, description, status: 'active' })
                : await onCreate({ code, name, description, status: 'active' })
              if (ok) reset()
            } finally {
              setIsSubmitting(false)
            }
          }}
          className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-500/20 transition-all hover:bg-blue-700 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center min-w-[120px]"
        >
          {isSubmitting ? (
            <svg className="animate-spin h-4 w-4 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
          ) : null}
          {editingId ? text('btn_save_group') : text('btn_create_group')}
        </button>

        {editingId && (
          <button onClick={reset} className="rounded-xl border border-slate-200 bg-white px-6 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition-all hover:bg-slate-50 active:scale-[0.98] dark:border-slate-700 dark:text-slate-200">
            {text('btn_cancel')}
          </button>
        )}
      </div>

      <div className="space-y-3">
        {groups.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/50 py-12 px-6 text-center dark:border-slate-700 dark:bg-slate-950/50">
            <svg className="mx-auto mb-4 h-12 w-12 text-slate-400 dark:text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">暂无考勤组</span>
            <p className="mt-1 text-sm text-slate-400 dark:text-slate-500">请在上方创建新的考勤组</p>
          </div>
        ) : (
          groups.map((group) => (
            <button
              key={group.id}
              onClick={() => {
                setEditingId(group.id)
                setCode(group.code)
                setName(group.name)
                setDescription(group.description || '')
              }}
              className="w-full rounded-2xl border border-slate-200/80 bg-white px-5 py-4 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md dark:border-slate-700 dark:bg-slate-900/50 dark:hover:border-slate-600"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="font-medium text-slate-800 dark:text-slate-100">{group.name}</div>
                <AttendanceStatusBadge status={group.status} />
              </div>
              <div className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {group.code} · {group.description || text('empty_value')}
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  )
}
