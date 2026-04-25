import React from 'react'
import { AttendancePolicy, AttendanceStats } from '../types'
import { AttendanceStatusBadge, useAttendanceAdminText } from '../attendanceAdminUi'

interface StatsCardsProps {
  stats: AttendanceStats
  policy: AttendancePolicy | null
}

export const StatsCards: React.FC<StatsCardsProps> = ({ stats, policy }) => {
  const { text, statusLabel } = useAttendanceAdminText()
  
  const getPunchModeLabel = (mode?: string) => {
    if (!mode) return '—'
    switch(mode) {
      case 'face_liveness': return 'Face Liveness'
      case 'camera': return 'Camera Only'
      case 'gps': return 'GPS Only'
      case 'wifi': return 'WiFi Only'
      case 'any': return 'Any Mode'
      case 'liveness_silent': return text('status_liveness_silent', 'Silent Liveness')
      case 'liveness_active': return text('status_liveness_active', 'Active Liveness')
      case 'photo_only': return text('status_photo_only', 'Photo Only')
      default: return statusLabel(mode)
    }
  }

  const items = [
    { label: text('stats_todays_punches_title'), value: stats.todays_punches, hint: text('stats_todays_punches_hint') },
    { label: text('stats_pending_reviews_title'), value: stats.manual_reviews, hint: text('stats_pending_reviews_hint') },
    { label: text('stats_total_employees_title'), value: stats.total_employees, hint: text('stats_total_employees_hint') },
    { label: text('stats_punch_mode_title'), value: getPunchModeLabel(policy?.punch_mode), hint: policy?.require_location ? text('stats_location_required') : text('stats_location_optional') },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
      {items.map((item, index) => (
        <div key={item.label} className="group overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm shadow-slate-200/50 transition-all duration-300 ease-in-out hover:-translate-y-1 hover:shadow-md hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:shadow-black/20">
          <div className={`h-1.5 w-full ${index === 0 ? 'bg-blue-500' : index === 1 ? 'bg-amber-500' : index === 2 ? 'bg-emerald-500' : 'bg-indigo-500'} opacity-80 group-hover:opacity-100 transition-opacity`} />
          <div className="p-6">
            <div className="text-slate-500 text-sm font-semibold tracking-wide uppercase mb-3">{item.label}</div>
            <div className="flex items-end justify-between gap-4">
              <div className={`font-extrabold text-slate-900 tracking-tight truncate ${index === 3 ? 'text-xl md:text-2xl' : 'text-3xl md:text-4xl'}`} title={String(item.value)}>{typeof item.value === 'number' ? item.value.toLocaleString() : item.value}</div>
            </div>
            <div className="text-slate-400 text-sm mt-4 font-medium">{item.hint}</div>
          </div>
        </div>
      ))}
    </div>
  )
}
