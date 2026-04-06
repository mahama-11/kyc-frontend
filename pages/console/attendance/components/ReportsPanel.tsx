import React from 'react'
import { AttendanceDailyReport, AttendanceMonthlyReport } from '../types'
import { useAttendanceAdminText } from '../attendanceAdminUi'

interface ReportsPanelProps {
  selectedDate: string
  selectedMonth: string
  dailyReport: AttendanceDailyReport | null
  monthlyReport: AttendanceMonthlyReport | null
  onDateChange: (value: string) => void
  onMonthChange: (value: string) => void
  onExport: () => void
}

export const ReportsPanel: React.FC<ReportsPanelProps> = ({
  selectedDate,
  selectedMonth,
  dailyReport,
  monthlyReport,
  onDateChange,
  onMonthChange,
  onExport,
}) => {
  const { text } = useAttendanceAdminText()

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/60 dark:border-slate-700 dark:bg-slate-900 dark:shadow-black/20">
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">{text('reports_title')}</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{text('reports_desc')}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => onDateChange(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 shadow-sm outline-none transition focus:border-blue-300 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20"
          />
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => onMonthChange(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 shadow-sm outline-none transition focus:border-blue-300 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20"
          />
          <button
            onClick={onExport}
            className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm shadow-blue-500/20 transition hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-400"
          >
            {text('btn_export_daily')}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-5 dark:border-slate-700 dark:from-slate-900 dark:to-slate-900">
          <div className="mb-4">
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">{text('report_daily')}</div>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{text('report_daily_desc')}</div>
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <Metric label={text('report_metric_employees')} value={dailyReport?.total_employees} />
            <Metric label={text('report_metric_checked_in')} value={dailyReport?.checked_in_count} />
            <Metric label={text('report_metric_checked_out')} value={dailyReport?.checked_out_count} />
            <Metric label={text('report_metric_late')} value={dailyReport?.late_count} />
            <Metric label={text('report_metric_missing_punch')} value={dailyReport?.missing_punch_count} />
            <Metric label={text('report_metric_exceptions')} value={dailyReport?.exception_count} />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-blue-50 to-white p-5 dark:border-slate-700 dark:from-blue-950/30 dark:to-slate-900">
          <div className="mb-4">
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">{text('report_monthly')}</div>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{text('report_monthly_desc')}</div>
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <Metric label={text('report_metric_attendance_days')} value={monthlyReport?.attendance_days} />
            <Metric label={text('report_metric_checked_in_days')} value={monthlyReport?.checked_in_days} />
            <Metric label={text('report_metric_checked_out_days')} value={monthlyReport?.checked_out_days} />
            <Metric label={text('report_metric_late_count')} value={monthlyReport?.late_count} />
            <Metric label={text('report_metric_missing_punch')} value={monthlyReport?.missing_punch_count} />
            <Metric label={text('report_metric_pending_reviews')} value={monthlyReport?.review_pending_count} />
          </div>
        </div>
      </div>
    </div>
  )
}

const Metric: React.FC<{ label: string; value?: number }> = ({ label, value }) => (
  <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm shadow-slate-200/40 dark:border-slate-700 dark:bg-slate-950 dark:shadow-black/10">
    <div className="text-slate-500 dark:text-slate-400">{label}</div>
    <div className="mt-1 text-lg font-semibold text-slate-800 dark:text-slate-100">{value ?? 0}</div>
  </div>
)
