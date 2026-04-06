import React from 'react'
import { AttendancePolicy, AttendanceStats } from '../types'
import { AttendanceStatusBadge, useAttendanceAdminText } from '../attendanceAdminUi'

interface StatsCardsProps {
  stats: AttendanceStats
  policy: AttendancePolicy | null
}

export const StatsCards: React.FC<StatsCardsProps> = ({ stats, policy }) => {
  const { text } = useAttendanceAdminText()
  const items = [
    { label: text('stats_todays_punches_title'), value: stats.todays_punches, hint: text('stats_todays_punches_hint') },
    { label: text('stats_pending_reviews_title'), value: stats.manual_reviews, hint: text('stats_pending_reviews_hint') },
    { label: text('stats_total_employees_title'), value: stats.total_employees, hint: text('stats_total_employees_hint') },
    { label: text('stats_punch_mode_title'), value: policy?.punch_mode || '—', hint: policy?.require_location ? text('stats_location_required') : text('stats_location_optional') },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
      {items.map((item, index) => (
        <div key={item.label} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm shadow-slate-200/60">
          <div className={`h-1.5 ${index === 0 ? 'bg-blue-500' : index === 1 ? 'bg-amber-500' : index === 2 ? 'bg-emerald-500' : 'bg-indigo-500'}`} />
          <div className="p-5">
            <div className="text-slate-500 text-sm font-medium mb-2">{item.label}</div>
            <div className="flex items-end justify-between gap-3">
              <div className="text-3xl font-bold text-slate-900">{item.value}</div>
              {index === 3 && policy?.punch_mode ? <AttendanceStatusBadge status={policy.punch_mode} /> : null}
            </div>
            <div className="text-slate-400 text-sm mt-3">{item.hint}</div>
          </div>
        </div>
      ))}
    </div>
  )
}
