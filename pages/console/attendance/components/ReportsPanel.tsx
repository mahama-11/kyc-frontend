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
    <div className="rounded-3xl border border-slate-200 bg-white p-6 md:p-8 shadow-sm shadow-slate-200/50 dark:border-slate-700 dark:bg-slate-900 dark:shadow-black/20">
      <div className="mb-8 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between border-b border-slate-100 pb-6 dark:border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight dark:text-slate-100">{text('reports_title')}</h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{text('reports_desc')}</p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => onDateChange(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20"
          />
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => onMonthChange(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20"
          />
          <button
            onClick={async (e) => {
              const btn = e.currentTarget;
              if (btn) btn.disabled = true;
              try {
                await onExport()
              } finally {
                if (btn) btn.disabled = false;
              }
            }}
            className="rounded-2xl bg-blue-600 px-6 py-2.5 text-sm font-bold text-white shadow-md shadow-blue-500/20 transition-all hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-500/30 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center min-w-[140px]"
          >
            {text('btn_export_daily')}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="rounded-3xl border border-slate-200/80 bg-gradient-to-br from-slate-50 to-white p-6 shadow-sm dark:border-slate-700 dark:from-slate-900 dark:to-slate-900">
          <div className="mb-6">
            <div className="text-lg font-bold text-slate-900 dark:text-slate-100">{text('report_daily')}</div>
            <div className="mt-1 text-sm text-slate-500 dark:text-slate-400">{text('report_daily_desc')}</div>
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <Metric label={text('report_metric_employees')} value={dailyReport?.total_employees} />
            <Metric label={text('report_metric_checked_in')} value={dailyReport?.checked_in_count} />
            <Metric label={text('report_metric_checked_out')} value={dailyReport?.checked_out_count} />
            <Metric label={text('report_metric_late')} value={dailyReport?.late_count} />
            <Metric label={text('report_metric_missing_punch')} value={dailyReport?.missing_punch_count} />
            <Metric label={text('report_metric_exceptions')} value={dailyReport?.exception_count} />
          </div>
        </div>

        <div className="rounded-3xl border border-blue-200/60 bg-gradient-to-br from-blue-50/80 to-white p-6 shadow-sm dark:border-slate-700 dark:from-blue-950/30 dark:to-slate-900">
          <div className="mb-6">
            <div className="text-lg font-bold text-blue-950 dark:text-slate-100">{text('report_monthly')}</div>
            <div className="mt-1 text-sm text-slate-500 dark:text-slate-400">{text('report_monthly_desc')}</div>
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm">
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
  <div className="rounded-2xl border border-slate-200/60 bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-slate-950 dark:shadow-black/10">
    <div className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{label}</div>
    <div className="mt-2 text-2xl font-extrabold text-slate-900 tracking-tight dark:text-slate-100">{(value ?? 0).toLocaleString()}</div>
  </div>
)
