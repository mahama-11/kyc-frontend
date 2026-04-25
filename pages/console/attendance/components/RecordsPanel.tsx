import React, { useMemo, useState } from 'react'
import { AttendanceRecord, AttendanceSnapshot } from '../types'
import { AttendanceStatusBadge, useAttendanceAdminText } from '../attendanceAdminUi'

interface RecordsPanelProps {
  records: AttendanceRecord[]
  snapshots: AttendanceSnapshot[]
  onInspectEmployee?: (employeeId: string) => void
}

export const RecordsPanel: React.FC<RecordsPanelProps> = ({ records, snapshots, onInspectEmployee }) => {
  const { formatDateTime, formatRelativeTime, punchTypeLabel, statusLabel, text } = useAttendanceAdminText()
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
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/50 dark:border-slate-700 dark:bg-slate-900 dark:shadow-black/20">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">{text('records_title')}</h2>
          <div className="flex gap-3">
            <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-700 outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20">
              <option value="all">{text('filter_all_types')}</option>
              <option value="in">{text('filter_punch_in')}</option>
              <option value="out">{text('filter_punch_out')}</option>
            </select>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-700 outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20">
              <option value="all">{text('filter_all_status')}</option>
              <option value="success">{text('filter_success')}</option>
              <option value="manual_review">{text('filter_requires_review')}</option>
              <option value="failed">{text('filter_failed')}</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto w-full no-scrollbar rounded-2xl border border-slate-200 dark:border-slate-700">
          <table className="w-full text-left text-sm min-w-[800px]">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3.5 font-semibold">{text('col_employee', 'Employee')}</th>
                <th className="px-4 py-3.5 font-semibold">{text('label_employee_id', 'Employee No')}</th>
                <th className="px-4 py-3.5 font-semibold">{text('col_time', 'Time')}</th>
                <th className="px-4 py-3.5 font-semibold">{text('col_type', 'Type')}</th>
                <th className="px-4 py-3.5 font-semibold">{text('col_status', 'Status')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center">
                    <div className="mx-auto flex max-w-sm flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 p-8 text-slate-400">
                      <svg className="mx-auto mb-4 h-12 w-12 text-slate-400 dark:text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                      <p className="text-sm font-medium">{text('records_empty', 'No records found')}</p>
                      <p className="mt-1 text-xs text-slate-400">请调整过滤条件或稍后再试</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredRecords.map((record) => (
                  <tr key={record.id} className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-950/40 group">
                    <td className="px-4 py-3.5 font-semibold text-slate-800 dark:text-slate-100">{record.employee?.name || text('unknown_employee')}</td>
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-500 dark:text-slate-400">{record.employee?.employee_no || '-'}</td>
                    <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">
                      <span title={formatDateTime(record.punch_time)}>{formatRelativeTime(record.punch_time)}</span>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">
                      <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 group-hover:bg-white group-hover:shadow-sm transition-all">{punchTypeLabel(record.punch_type)}</span>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">
                      <AttendanceStatusBadge status={record.review?.status || record.status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/50 dark:border-slate-700 dark:bg-slate-900 dark:shadow-black/20">
        <h2 className="mb-6 text-xl font-bold text-slate-900 dark:text-slate-100">{text('records_status_title')}</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {snapshots.length === 0 ? (
            <div className="col-span-full mx-auto flex w-full max-w-md flex-col items-center justify-center rounded-3xl border-2 border-dashed border-slate-200 bg-slate-50/50 p-10 text-center dark:border-slate-700 dark:bg-slate-900/50">
              <svg className="mx-auto mb-4 h-12 w-12 text-slate-400 dark:text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              <div className="text-sm font-medium text-slate-500 dark:text-slate-400">{text('records_empty_snapshots')}</div>
              <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">今日尚无考勤统计数据</p>
            </div>
          ) : (
            snapshots.map((snapshot) => (
              <div key={snapshot.id} className="group rounded-2xl border border-slate-200 bg-slate-50/50 p-5 transition-all hover:-translate-y-1 hover:bg-white hover:shadow-xl hover:shadow-slate-200/40 dark:border-slate-700 dark:bg-slate-950/50">
                <button onClick={() => onInspectEmployee?.(snapshot.employee_id)} className="font-bold text-slate-800 hover:text-blue-600 dark:text-slate-100 dark:hover:text-blue-300 transition-colors">
                  {snapshot.employee_id}
                </button>
                <div className="mt-3">
                  <AttendanceStatusBadge status={snapshot.status} />
                </div>
                <div className="mt-4 flex flex-wrap gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <span className="rounded-md bg-slate-200/50 px-2 py-1 group-hover:bg-slate-100">{statusLabel('late')} <strong className="text-slate-700">{snapshot.late_minutes}</strong> {text('unit_minutes')}</span>
                  <span className="rounded-md bg-slate-200/50 px-2 py-1 group-hover:bg-slate-100">{text('metric_early')} <strong className="text-slate-700">{snapshot.early_leave_minutes}</strong> {text('unit_minutes')}</span>
                  {snapshot.exception_code && (
                    <span className="rounded-md bg-rose-100/50 px-2 py-1 text-rose-700">{text('metric_exception')} <strong>{snapshot.exception_code}</strong></span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
