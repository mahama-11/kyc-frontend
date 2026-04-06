import React from 'react'
import { useAttendanceAdminText } from '../attendanceAdminUi'

export type AttendanceConsoleTab = 'overview' | 'reviews' | 'records' | 'reports' | 'settings'

interface AttendanceTabsProps {
  activeTab: AttendanceConsoleTab
  tabs?: Array<{ id: AttendanceConsoleTab; label: string; description: string }>
  onChange: (tab: AttendanceConsoleTab) => void
}

const tabs: Array<{ id: AttendanceConsoleTab; label: string; description: string }> = [
  { id: 'overview', label: 'tab_overview', description: 'tab_overview_desc' },
  { id: 'reviews', label: 'tab_reviews', description: 'tab_reviews_desc' },
  { id: 'records', label: 'tab_records', description: 'tab_records_desc' },
  { id: 'reports', label: 'tab_reports', description: 'tab_reports_desc' },
  { id: 'settings', label: 'tab_settings', description: 'tab_settings_desc' },
]

export const AttendanceTabs: React.FC<AttendanceTabsProps> = ({ activeTab, tabs = defaultTabs, onChange }) => {
  const { text } = useAttendanceAdminText()

  return (
    <div className="rounded-2xl border border-slate-200 bg-white/90 p-2 shadow-sm shadow-slate-200/60">
      <div className="grid grid-cols-2 xl:grid-cols-5 gap-2">
      {tabs.map((tab) => {
        const active = tab.id === activeTab
        return (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={`rounded-xl border px-4 py-3 text-left transition ${
              active
                ? 'border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50 shadow-sm shadow-blue-100/60'
                : 'border-transparent bg-transparent hover:border-slate-200 hover:bg-slate-50'
            }`}
          >
            <div className={`font-semibold ${active ? 'text-blue-700' : 'text-slate-800'}`}>{text(tab.label, tab.label)}</div>
            <div className={`mt-1 text-xs ${active ? 'text-blue-600' : 'text-slate-500'}`}>{text(tab.description, tab.description)}</div>
          </button>
        )
      })}
      </div>
    </div>
  )
}

const defaultTabs = tabs
