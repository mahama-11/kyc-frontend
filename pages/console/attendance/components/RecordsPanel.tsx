import React, { useMemo, useState } from 'react'
import { AttendanceRecord, AttendanceSnapshot } from '../types'
import { AttendanceStatusBadge, useAttendanceAdminText } from '../attendanceAdminUi'

interface RecordsPanelProps {
  records: AttendanceRecord[]
  snapshots: AttendanceSnapshot[]
  onInspectEmployee?: (employeeId: string) => void
}

export const RecordsPanel: React.FC<RecordsPanelProps> = ({ records, snapshots, onInspectEmployee }) => {
  const { formatDateTime, punchTypeLabel, statusLabel, text } = useAttendanceAdminText()
  const [statusFilter, setStatusFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')

  const filteredRecords = useMemo(
    () =>
      records.filter((record) => {
        const matchStatus = statusFilter === 'all' || record.status === statusFilter
        const matchType = typeFilter === 'all' || record.punch_type === typeFilter
        return matchStatus && matchType
      }),
    [records, statusFilter, typeFilter],
  )

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/60 dark:border-slate-700 dark:bg-slate-900 dark:shadow-black/20">
        <div className="mb-4 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">{text('records_title')}</h2>
          <div className="flex gap-3">
            <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 outline-none transition focus:border-blue-300 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:focus:border-blue-400 dark:focus:ring-blue-500/20">
              <option value="all">{text('filter_all_types')}</option>
              <option value="in">{text('filter_punch_in')}</option>
              <option value="out">{text('filter_punch_out')}</option>
            </select>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 outline-none transition focus:border-blue-300 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:focus:border-blue-400 dark:focus:ring-blue-500/20">
              <option value="all">{text('filter_all_status')}</option>
              <option value="success">{text('filter_success')}</option>
              <option value="manual_review">{text('filter_requires_review')}</option>
              <option value="failed">{text('filter_failed')}</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-slate-500 dark:border-slate-700 dark:text-slate-400">
              <tr>
                <th className="pb-3 font-medium">{text('col_employee', 'Employee')}</th>
                <th className="pb-3 font-medium">{text('label_employee_id', 'Employee No')}</th>
                <th className="pb-3 font-medium">{text('col_time', 'Time')}</th>
                <th className="pb-3 font-medium">{text('col_type', 'Type')}</th>
                <th className="pb-3 font-medium">{text('col_status', 'Status')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredRecords.map((record) => (
                <tr key={record.id} className="hover:bg-slate-50 dark:hover:bg-slate-950/40">
                  <td className="py-3 font-semibold text-slate-800 dark:text-slate-100">{record.employee?.name || text('unknown_employee')}</td>
                  <td className="py-3 font-mono text-xs text-slate-500 dark:text-slate-400">{record.employee?.employee_no || '-'}</td>
                  <td className="py-3 text-slate-600 dark:text-slate-300">{formatDateTime(record.punch_time)}</td>
                  <td className="py-3 text-slate-600 dark:text-slate-300">{punchTypeLabel(record.punch_type)}</td>
                  <td className="py-3 text-slate-600 dark:text-slate-300">
                    <AttendanceStatusBadge status={record.review?.status || record.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/60 dark:border-slate-700 dark:bg-slate-900 dark:shadow-black/20">
        <h2 className="mb-4 text-lg font-bold text-slate-900 dark:text-slate-100">{text('records_status_title')}</h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {snapshots.length === 0 ? (
            <div className="text-sm text-slate-500 dark:text-slate-400">{text('records_empty_snapshots')}</div>
          ) : (
            snapshots.map((snapshot) => (
              <div key={snapshot.id} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-700 dark:bg-slate-950/50">
                <button onClick={() => onInspectEmployee?.(snapshot.employee_id)} className="font-semibold text-slate-800 hover:text-blue-600 dark:text-slate-100 dark:hover:text-blue-300">
                  {snapshot.employee_id}
                </button>
                <div className="mt-2">
                  <AttendanceStatusBadge status={snapshot.status} />
                </div>
                <div className="mt-2 text-xs text-slate-400 dark:text-slate-500">
                  {statusLabel('late')} {snapshot.late_minutes}
                  {text('unit_minutes')} · {text('metric_early')} {snapshot.early_leave_minutes}
                  {text('unit_minutes')} · {text('metric_exception')} {snapshot.exception_code || text('empty_value')}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
