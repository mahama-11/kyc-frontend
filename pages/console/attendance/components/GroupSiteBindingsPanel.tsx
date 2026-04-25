import React from 'react'
import { AttendanceGroup, AttendanceGroupSiteBinding, AttendanceSite } from '../types'
import { AttendanceStatusBadge, useAttendanceAdminText } from '../attendanceAdminUi'

interface GroupSiteBindingsPanelProps {
  groups: AttendanceGroup[]
  sites: AttendanceSite[]
  bindings: AttendanceGroupSiteBinding[]
  onCreate: (payload: Pick<AttendanceGroupSiteBinding, 'group_id' | 'site_id' | 'relation_type' | 'status'>) => Promise<boolean>
  onUpdate: (id: string, payload: Pick<AttendanceGroupSiteBinding, 'group_id' | 'site_id' | 'relation_type' | 'status'>) => Promise<boolean>
}

export const GroupSiteBindingsPanel: React.FC<GroupSiteBindingsPanelProps> = ({ groups, sites, bindings, onCreate, onUpdate }) => {
  const { text } = useAttendanceAdminText()
  const [editingId, setEditingId] = React.useState('')
  const [groupId, setGroupId] = React.useState('')
  const [siteId, setSiteId] = React.useState('')
  const [relationType, setRelationType] = React.useState<'primary' | 'secondary'>('primary')
  const [loading, setLoading] = React.useState(false)

  const reset = () => {
    setEditingId('')
    setGroupId('')
    setSiteId('')
    setRelationType('primary')
  }

  const groupNameMap = React.useMemo(() => Object.fromEntries(groups.map((group) => [group.id, group.name])), [groups])
  const siteNameMap = React.useMemo(() => Object.fromEntries(sites.map((site) => [site.id, site.name])), [sites])

  return (
    <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/60 dark:border-slate-700 dark:bg-slate-900 dark:shadow-black/20">
      <div>
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{text('group_site_bindings_title', 'Group site bindings')}</h3>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{text('group_site_bindings_desc', 'Allow each attendance group to use one or more punch sites while keeping a primary location.')}</p>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <select
          value={groupId}
          disabled={loading}
          onChange={(event) => setGroupId(event.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-blue-300 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20"
        >
          <option value="">{text('placeholder_select_group')}</option>
          {groups.map((group) => (
            <option key={group.id} value={group.id}>
              {group.name}
            </option>
          ))}
        </select>
        <select
          value={siteId}
          disabled={loading}
          onChange={(event) => setSiteId(event.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-blue-300 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20"
        >
          <option value="">{text('placeholder_select_site')}</option>
          {sites.map((site) => (
            <option key={site.id} value={site.id}>
              {site.name}
            </option>
          ))}
        </select>
        <select
          value={relationType}
          disabled={loading}
          onChange={(event) => setRelationType(event.target.value as 'primary' | 'secondary')}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-blue-300 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20"
        >
          <option value="primary">{text('label_primary_site', 'Primary site')}</option>
          <option value="secondary">{text('label_secondary_site', 'Secondary site')}</option>
        </select>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          disabled={loading}
          onClick={async () => {
            setLoading(true)
            try {
              const payload = { group_id: groupId, site_id: siteId, relation_type: relationType, status: 'active' as const }
              const ok = editingId ? await onUpdate(editingId, payload) : await onCreate(payload)
              if (ok) {
                reset()
              }
            } finally {
              setLoading(false)
            }
          }}
          className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm shadow-blue-500/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-blue-500 dark:hover:bg-blue-400"
        >
          {loading ? text('saving') : editingId ? text('btn_save_group_site_binding', 'Save binding') : text('btn_create_group_site_binding', 'Create binding')}
        </button>
        {editingId && (
          <button
            disabled={loading}
            onClick={reset}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-200"
          >
            {text('btn_cancel')}
          </button>
        )}
      </div>

      <div className="space-y-2">
        {bindings.map((binding) => (
          <button
            key={binding.id}
            onClick={() => {
              setEditingId(binding.id)
              setGroupId(binding.group_id)
              setSiteId(binding.site_id)
              setRelationType(binding.relation_type === 'secondary' ? 'secondary' : 'primary')
            }}
            className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-left transition hover:border-slate-300 hover:bg-slate-50/70 dark:border-slate-700 dark:hover:border-slate-600 dark:hover:bg-slate-950/60"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="font-medium text-slate-800 dark:text-slate-100">
                {groupNameMap[binding.group_id] || binding.group_id} → {siteNameMap[binding.site_id] || binding.site_id}
              </div>
              <AttendanceStatusBadge status={binding.status} />
            </div>
            <div className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {binding.relation_type === 'primary' ? text('label_primary_site', 'Primary site') : text('label_secondary_site', 'Secondary site')}
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
