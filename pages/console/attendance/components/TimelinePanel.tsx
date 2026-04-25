import React from 'react'
import { AttendanceEmployeeTimeline } from '../types'
import { AttendanceStatusBadge, useAttendanceAdminText } from '../attendanceAdminUi'

interface TimelinePanelProps {
  timeline: AttendanceEmployeeTimeline | null
  loading: boolean
  error: string
}

export const TimelinePanel: React.FC<TimelinePanelProps> = ({ timeline, loading, error }) => {
  const { formatDate, formatDateTime, formatRelativeTime, punchTypeLabel, statusLabel, text } = useAttendanceAdminText()

  return (
    <div className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/50 dark:border-slate-700 dark:bg-slate-900 dark:shadow-black/20 md:p-8">
      <div className="border-b border-slate-100 pb-6 dark:border-slate-800">
        <h3 className="text-xl font-bold text-slate-900 tracking-tight dark:text-slate-100">{text('timeline_title')}</h3>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{text('timeline_desc')}</p>
      </div>

      {loading && (
        <div className="flex flex-col items-center justify-center rounded-2xl bg-slate-50/50 py-12 px-4 dark:bg-slate-950/60 text-center">
          <svg className="animate-spin h-8 w-8 text-blue-500 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
          <span className="text-sm font-medium text-slate-500 dark:text-slate-400">{text('timeline_loading')}</span>
        </div>
      )}
      {!loading && error && (
        <div className="rounded-2xl border border-rose-200/60 bg-rose-50 px-6 py-4 text-sm font-medium text-rose-700 shadow-sm dark:bg-rose-500/10 dark:text-rose-200">{error}</div>
      )}
      {!loading && !error && !timeline && (
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/50 py-12 px-6 text-center dark:border-slate-700 dark:bg-slate-950/50">
          <svg className="mx-auto mb-4 h-12 w-12 text-slate-400 dark:text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="text-sm font-medium text-slate-500 dark:text-slate-400">{text('timeline_empty')}</span>
          <p className="mt-1 text-sm text-slate-400 dark:text-slate-500">点击左侧记录查看详情</p>
        </div>
      )}

      {timeline && (
        <div className="space-y-8">
          <div className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-slate-50/50 p-5 shadow-sm dark:border-slate-700 dark:bg-slate-950/50">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-blue-700 font-bold text-lg dark:bg-blue-900/50 dark:text-blue-300">
              {(timeline.employee.name || timeline.employee.employee_no || '?')[0].toUpperCase()}
            </div>
            <div>
              <div className="font-bold text-slate-900 text-lg dark:text-slate-100">{timeline.employee.name || timeline.employee.employee_no}</div>
              <div className="mt-0.5 text-sm font-medium text-slate-500 dark:text-slate-400">{timeline.employee.employee_no || timeline.employee.id}</div>
            </div>
          </div>

          <div>
            <div className="mb-4 text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">{text('timeline_events')}</div>
            <div className="relative space-y-4 before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-200 before:to-transparent">
              {timeline.events.map((event) => (
                <div key={event.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                  <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-white bg-blue-50 text-blue-500 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10 dark:border-slate-900 dark:bg-blue-900/50">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  </div>
                  <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition-all hover:shadow-md dark:border-slate-700 dark:bg-slate-950">
                    <div className="flex items-center justify-between gap-3 mb-2">
                      <div className="font-semibold text-slate-900 dark:text-slate-100">
                        {punchTypeLabel(event.punch_type)}
                      </div>
                      <AttendanceStatusBadge status={event.status} />
                    </div>
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400" title={formatDateTime(event.punch_time)}>{formatRelativeTime(event.punch_time)}</div>
                    {event.review_status && (
                      <div className="mt-3 inline-flex items-center rounded-lg bg-slate-50 px-2 py-1 text-xs font-medium text-slate-600 border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
                        {text('timeline_review_prefix')} <span className="ml-1 text-slate-900 dark:text-slate-300">{statusLabel(event.review_status)}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-4 text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">{text('timeline_snapshots')}</div>
            <div className="grid gap-4 sm:grid-cols-2">
              {timeline.snapshots.map((snapshot) => (
                <div key={snapshot.id} className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-5 shadow-sm transition-all hover:bg-white hover:shadow-md dark:border-slate-700 dark:bg-slate-950/50 dark:hover:bg-slate-900">
                  <div className="flex items-center justify-between gap-3 border-b border-slate-200/60 pb-3 dark:border-slate-800">
                    <div className="font-bold text-slate-900 dark:text-slate-100">{formatDate(snapshot.snapshot_date)}</div>
                    <AttendanceStatusBadge status={snapshot.status} />
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2 text-xs font-medium text-slate-600 dark:text-slate-400">
                    <span className="rounded-md bg-white px-2 py-1 shadow-sm border border-slate-100">{text('metric_late')} <strong className="text-slate-900">{snapshot.late_minutes}</strong>{text('unit_minutes')}</span>
                    <span className="rounded-md bg-white px-2 py-1 shadow-sm border border-slate-100">{text('metric_early')} <strong className="text-slate-900">{snapshot.early_leave_minutes}</strong>{text('unit_minutes')}</span>
                    {snapshot.exception_code && (
                      <span className="rounded-md bg-rose-50 text-rose-700 px-2 py-1 shadow-sm border border-rose-100">{text('metric_exception')} <strong>{snapshot.exception_code}</strong></span>
                    )}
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
