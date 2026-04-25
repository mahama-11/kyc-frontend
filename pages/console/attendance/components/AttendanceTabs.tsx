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
    <div className="relative border-b border-slate-200/60">
      <div className="flex overflow-x-auto no-scrollbar gap-8 px-1">
        {tabs.map((tab) => {
          const active = tab.id === activeTab
          return (
            <button
              key={tab.id}
              onClick={() => onChange(tab.id)}
              className={`relative whitespace-nowrap py-4 text-sm font-medium transition-colors duration-300 ease-out outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50 focus-visible:ring-offset-2 ${
                active
                  ? 'text-blue-600'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {text(tab.label, tab.label)}
              {active && (
                <span className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600 rounded-t-full" />
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}

const defaultTabs = tabs
