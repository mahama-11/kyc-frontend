import React from 'react'
import { AttendanceEmployeeTimeline } from '../types'
import { AttendanceStatusBadge, useAttendanceAdminText } from '../attendanceAdminUi'

interface TimelinePanelProps {
  timeline: AttendanceEmployeeTimeline | null
  loading: boolean
  error: string
}

export const TimelinePanel: React.FC<TimelinePanelProps> = ({ timeline, loading, error }) => {
  const { formatDate, formatDateTime, punchTypeLabel, statusLabel, text } = useAttendanceAdminText()

  return (
    <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/60 dark:border-slate-700 dark:bg-slate-900 dark:shadow-black/20">
      <div>
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{text('timeline_title')}</h3>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{text('timeline_desc')}</p>
      </div>

      {loading && <div className="rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-500 dark:bg-slate-950/60 dark:text-slate-400">{text('timeline_loading')}</div>}
      {!loading && error && <div className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-200">{error}</div>}
      {!loading && !error && !timeline && (
        <div className="rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-500 dark:bg-slate-950/60 dark:text-slate-400">{text('timeline_empty')}</div>
      )}

      {timeline && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 px-4 py-3 dark:border-slate-700">
            <div className="font-semibold text-slate-800 dark:text-slate-100">{timeline.employee.name || timeline.employee.employee_no}</div>
            <div className="mt-1 text-sm text-slate-500 dark:text-slate-400">{timeline.employee.employee_no || timeline.employee.id}</div>
          </div>

          <div>
            <div className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">{text('timeline_events')}</div>
            <div className="space-y-2">
              {timeline.events.map((event) => (
                <div key={event.id} className="rounded-2xl border border-slate-200 px-4 py-3 dark:border-slate-700">
                  <div className="flex items-center justify-between gap-3">
                    <div className="font-medium text-slate-800 dark:text-slate-100">
                      {punchTypeLabel(event.punch_type)} · {formatDateTime(event.punch_time)}
                    </div>
                    <AttendanceStatusBadge status={event.status} />
                  </div>
                  <div className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    {event.review_status ? `${text('timeline_review_prefix')} ${statusLabel(event.review_status)}` : text('empty_value')}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">{text('timeline_snapshots')}</div>
            <div className="space-y-2">
              {timeline.snapshots.map((snapshot) => (
                <div key={snapshot.id} className="rounded-2xl border border-slate-200 px-4 py-3 dark:border-slate-700">
                  <div className="flex items-center justify-between gap-3">
                    <div className="font-medium text-slate-800 dark:text-slate-100">{formatDate(snapshot.snapshot_date)}</div>
                    <AttendanceStatusBadge status={snapshot.status} />
                  </div>
                  <div className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    {text('metric_late')} {snapshot.late_minutes}
                    {text('unit_minutes')} · {text('metric_early')} {snapshot.early_leave_minutes}
                    {text('unit_minutes')} · {text('metric_exception')} {snapshot.exception_code || text('empty_value')}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
