import React from 'react'
import { useAuth } from '../../../AuthContext'
import { useI18n } from '../../../I18nContext'
import { usePermissions } from '../../../PermissionContext'
import { AttendanceConsoleTab, AttendanceTabs } from './components/AttendanceTabs'
import { AssignmentsPanel } from './components/AssignmentsPanel'
import { GroupMembershipsPanel } from './components/GroupMembershipsPanel'
import { GroupsPanel } from './components/GroupsPanel'
import { MagicLinkPanel } from './components/MagicLinkPanel'
import { RecordsPanel } from './components/RecordsPanel'
import { ReportsPanel } from './components/ReportsPanel'
import { ReviewsPanel } from './components/ReviewsPanel'
import { SettingsPanel } from './components/SettingsPanel'
import { ShiftTemplatesPanel } from './components/ShiftTemplatesPanel'
import { SitesPanel } from './components/SitesPanel'
import { useAttendanceAdminMasterData } from './hooks/useAttendanceAdminMasterData'
import { useAttendanceTimeline } from './hooks/useAttendanceTimeline'
import { StatsCards } from './components/StatsCards'
import { TimelinePanel } from './components/TimelinePanel'
import { useAttendanceAdminDashboard } from './hooks/useAttendanceAdminDashboard'
import { useAttendanceAdminText } from './attendanceAdminUi'

export const AttendanceAdminDashboard: React.FC = () => {
  const { t } = useI18n()
  const { text } = useAttendanceAdminText()
  const { user } = useAuth()
  const { can, canAny } = usePermissions()
  const dashboard = useAttendanceAdminDashboard(Boolean(user?.currentOrgId))
  const masterData = useAttendanceAdminMasterData(Boolean(user?.currentOrgId))
  const timeline = useAttendanceTimeline()
  const [activeTab, setActiveTab] = React.useState<AttendanceConsoleTab>('overview')

  const visibleTabs = React.useMemo(
    () =>
      [
        { id: 'overview' as const, label: 'tab_overview', description: 'tab_overview_desc', visible: canAny(['attendance.read', 'attendance.review', 'attendance.write']) },
        { id: 'reviews' as const, label: 'tab_reviews', description: 'tab_reviews_desc', visible: can('attendance.review') },
        { id: 'records' as const, label: 'tab_records', description: 'tab_records_desc', visible: can('attendance.read') },
        { id: 'reports' as const, label: 'tab_reports', description: 'tab_reports_desc', visible: can('attendance.report') },
        { id: 'settings' as const, label: 'tab_settings', description: 'tab_settings_desc', visible: can('attendance.write') },
      ].filter((tab) => tab.visible),
    [can, canAny],
  )

  React.useEffect(() => {
    if (!visibleTabs.some((tab) => tab.id === activeTab) && visibleTabs[0]) {
      setActiveTab(visibleTabs[0].id)
    }
  }, [activeTab, visibleTabs])

  if (!canAny(['attendance.read', 'attendance.write', 'attendance.review', 'attendance.report'])) {
    return (
      <div className="mx-auto max-w-4xl p-8">
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-200/50 dark:border-slate-700 dark:bg-slate-900 dark:shadow-black/20">
          <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-blue-900 px-8 py-10 text-center text-white dark:from-slate-950 dark:via-slate-900 dark:to-blue-950">
            <h1 className="text-2xl font-bold">{text('admin_access_restricted_title')}</h1>
            <p className="mt-2 text-sm text-slate-200">{text('admin_access_restricted_desc')}</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-8 animate-fade-in">
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-200/40 dark:border-slate-700 dark:bg-slate-900 dark:shadow-black/20">
        <div className="grid gap-6 bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 px-8 py-8 text-white lg:grid-cols-[minmax(0,1fr)_320px] dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950">
          <div>
            <span className="inline-flex rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium uppercase tracking-[0.22em] text-slate-200">
              {text('admin_kicker')}
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight">{t.attendance.admin_title || text('admin_overview_heading')}</h1>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300">
              {t.attendance.admin_desc || text('admin_overview_desc')}
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/10 p-5 backdrop-blur">
            <div className="text-xs font-medium uppercase tracking-[0.2em] text-slate-300">{text('tab_overview')}</div>
            <div className="mt-3 text-2xl font-semibold text-white">{text('admin_overview_heading')}</div>
            <p className="mt-2 text-sm leading-6 text-slate-300">{text('admin_overview_desc')}</p>
          </div>
        </div>
      </div>

      {dashboard.error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50/90 px-4 py-3 text-sm text-rose-700 shadow-sm dark:border-rose-400/30 dark:bg-rose-500/10 dark:text-rose-200">
          {dashboard.error}
        </div>
      )}

      {dashboard.successMessage && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/90 px-4 py-3 text-sm text-emerald-700 shadow-sm dark:border-emerald-400/30 dark:bg-emerald-500/10 dark:text-emerald-200">
          {text(dashboard.successMessage, dashboard.successMessage)}
        </div>
      )}

      {masterData.error && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-sm text-amber-700 shadow-sm dark:border-amber-400/30 dark:bg-amber-500/10 dark:text-amber-200">
          {masterData.error}
        </div>
      )}

      {masterData.successMessage && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/90 px-4 py-3 text-sm text-emerald-700 shadow-sm dark:border-emerald-400/30 dark:bg-emerald-500/10 dark:text-emerald-200">
          {text(masterData.successMessage, masterData.successMessage)}
        </div>
      )}

      <StatsCards stats={dashboard.stats} policy={dashboard.policy} />
      <AttendanceTabs activeTab={activeTab} tabs={visibleTabs.map(({ id, label, description }) => ({ id, label, description }))} onChange={setActiveTab} />

      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-1">
            <MagicLinkPanel magicLinks={dashboard.magicLinks} loading={dashboard.loading} onRotate={dashboard.rotateMagicLink} />
          </div>
          <div className="xl:col-span-2">
            <ReviewsPanel
              reviews={dashboard.reviews}
              actionLoadingId={dashboard.actionLoading}
              onInspectEmployee={timeline.loadTimeline}
              onAction={dashboard.reviewAction}
            />
          </div>
        </div>
      )}

      {activeTab === 'reviews' && (
        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_380px] gap-6">
          <ReviewsPanel
            reviews={dashboard.reviews}
            actionLoadingId={dashboard.actionLoading}
            onInspectEmployee={timeline.loadTimeline}
            onAction={dashboard.reviewAction}
          />
          <TimelinePanel timeline={timeline.timeline} loading={timeline.loading} error={timeline.error} />
        </div>
      )}

      {activeTab === 'records' && (
        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_380px] gap-6">
          <RecordsPanel records={dashboard.records} snapshots={dashboard.snapshots} onInspectEmployee={timeline.loadTimeline} />
          <TimelinePanel timeline={timeline.timeline} loading={timeline.loading} error={timeline.error} />
        </div>
      )}

      {activeTab === 'reports' && (
        <ReportsPanel
          selectedDate={dashboard.selectedDate}
          selectedMonth={dashboard.selectedMonth}
          dailyReport={dashboard.dailyReport}
          monthlyReport={dashboard.monthlyReport}
          onDateChange={dashboard.setSelectedDate}
          onMonthChange={dashboard.setSelectedMonth}
          onExport={dashboard.exportDailyReport}
        />
      )}

      {activeTab === 'settings' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 xl:grid-cols-[420px_minmax(0,1fr)] gap-6">
            <SettingsPanel
              policy={dashboard.policy}
              loading={dashboard.actionLoading === 'policy'}
              onSave={dashboard.updatePolicy}
            />
            <MagicLinkPanel magicLinks={dashboard.magicLinks} loading={dashboard.loading} onRotate={dashboard.rotateMagicLink} />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <GroupsPanel groups={masterData.groups} onCreate={masterData.createGroup} onUpdate={masterData.updateGroup} />
            <SitesPanel sites={masterData.sites} onCreate={masterData.createSite} onUpdate={masterData.updateSite} />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <GroupMembershipsPanel
              groups={masterData.groups}
              memberships={masterData.memberships}
              onCreate={masterData.createMembership}
              onUpdate={masterData.updateMembership}
            />
            <ShiftTemplatesPanel
              sites={masterData.sites}
              shiftTemplates={masterData.shiftTemplates}
              onCreate={masterData.createShiftTemplate}
              onUpdate={masterData.updateShiftTemplate}
            />
          </div>

          <div className="grid grid-cols-1 gap-6">
            <AssignmentsPanel
              assignmentDate={masterData.assignmentDate}
              onDateChange={masterData.setAssignmentDate}
              groups={masterData.groups}
              sites={masterData.sites}
              shiftTemplates={masterData.shiftTemplates}
              assignments={masterData.assignments}
              onCreate={masterData.createShiftAssignment}
              onUpdate={masterData.updateShiftAssignment}
            />
          </div>
        </div>
      )}
    </div>
  )
}
