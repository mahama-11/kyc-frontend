import React from 'react'
import { useAuth } from '../../../AuthContext'
import { useI18n } from '../../../I18nContext'
import { usePermissions } from '../../../PermissionContext'
import { AttendanceConsoleTab, AttendanceTabs } from './components/AttendanceTabs'
import { AssignmentsPanel } from './components/AssignmentsPanel'
import { GroupMembershipsPanel } from './components/GroupMembershipsPanel'
import { GroupSiteBindingsPanel } from './components/GroupSiteBindingsPanel'
import { GroupsPanel } from './components/GroupsPanel'
import { MagicLinkPanel } from './components/MagicLinkPanel'
import { RecordsPanel } from './components/RecordsPanel'
import { ReportsPanel } from './components/ReportsPanel'
import { ReviewsPanel } from './components/ReviewsPanel'
import { SettingsPanel } from './components/SettingsPanel'
import { ShiftTemplatesPanel } from './components/ShiftTemplatesPanel'
import { SiteCenterSubmissionsPanel } from './components/SiteCenterSubmissionsPanel'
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
  const [settingsTab, setSettingsTab] = React.useState<'policy' | 'groups' | 'sites' | 'assignments'>('policy')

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
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm shadow-slate-200/50 dark:border-slate-700 dark:bg-slate-900 dark:shadow-black/20">
          <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-blue-900 px-8 py-10 text-center text-white dark:from-slate-950 dark:via-slate-900 dark:to-blue-950">
            <h1 className="text-2xl font-bold">{text('admin_access_restricted_title')}</h1>
            <p className="mt-2 text-sm text-slate-200">{text('admin_access_restricted_desc')}</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-[1400px] space-y-8 p-6 md:p-8 lg:p-10 animate-fade-in">
      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm shadow-slate-200/50 dark:border-slate-700 dark:bg-slate-900 dark:shadow-black/20">
        <div className="absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-blue-500/20 blur-[100px] pointer-events-none" />
        <div className="absolute -right-40 -bottom-40 h-[500px] w-[500px] rounded-full bg-indigo-500/20 blur-[100px] pointer-events-none" />
        <div className="relative grid gap-8 bg-gradient-to-br from-slate-950/95 via-slate-900/95 to-blue-950/95 px-8 py-10 text-white lg:grid-cols-[minmax(0,1fr)_340px] dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950 backdrop-blur-xl">
          <div className="flex flex-col justify-center">
            <div className="inline-flex items-center space-x-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium uppercase tracking-[0.22em] text-slate-300 backdrop-blur-md w-fit shadow-inner">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-400 animate-pulse" />
              <span>{text('admin_kicker')}</span>
            </div>
            <h1 className="mt-6 text-4xl font-extrabold tracking-tight sm:text-5xl bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
              {t.attendance.admin_title || text('admin_overview_heading')}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-400">
              {t.attendance.admin_desc || text('admin_overview_desc')}
            </p>
          </div>
          <div className="relative rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-md shadow-2xl transition-transform hover:scale-[1.02] duration-300">
            <div className="absolute inset-0 rounded-3xl bg-gradient-to-b from-white/5 to-transparent pointer-events-none" />
            <div className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-300">{text('tab_overview')}</div>
            <div className="mt-4 text-2xl font-bold text-white tracking-tight">{text('admin_overview_heading')}</div>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">{text('admin_overview_desc')}</p>
          </div>
        </div>
      </div>

      {dashboard.error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50/90 px-4 py-3 text-sm text-rose-700 shadow-sm dark:border-rose-400/30 dark:bg-rose-500/10 dark:text-rose-200">
          {dashboard.error}
        </div>
      )}

      {dashboard.successMessage && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/90 px-4 py-3 text-sm text-emerald-700 shadow-sm dark:border-emerald-400/30 dark:bg-emerald-500/10 dark:text-emerald-200">
          {text(dashboard.successMessage, dashboard.successMessage)}
        </div>
      )}

      {masterData.error && (
        <div className="rounded-xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-sm text-amber-700 shadow-sm dark:border-amber-400/30 dark:bg-amber-500/10 dark:text-amber-200">
          {masterData.error}
        </div>
      )}

      {masterData.successMessage && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/90 px-4 py-3 text-sm text-emerald-700 shadow-sm dark:border-emerald-400/30 dark:bg-emerald-500/10 dark:text-emerald-200">
          {text(masterData.successMessage, masterData.successMessage)}
        </div>
      )}

      <StatsCards stats={dashboard.stats} policy={dashboard.policy} />
      <AttendanceTabs activeTab={activeTab} tabs={visibleTabs.map(({ id, label, description }) => ({ id, label, description }))} onChange={setActiveTab} />

      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 gap-6">
          <ReviewsPanel
            reviews={dashboard.reviews}
            actionLoadingId={dashboard.actionLoading}
            onInspectEmployee={timeline.loadTimeline}
            onAction={dashboard.reviewAction}
          />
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
        <div className="flex flex-col lg:flex-row gap-8">
          <div className="lg:w-64 shrink-0">
            <nav className="flex lg:flex-col space-x-2 lg:space-x-0 lg:space-y-1.5 overflow-x-auto no-scrollbar pb-2 lg:pb-0">
              {[
                { id: 'policy', label: 'Policy & Access' },
                { id: 'groups', label: 'Groups & Members' },
                { id: 'sites', label: 'Sites & Shifts' },
                { id: 'assignments', label: 'Schedule Assignments' },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setSettingsTab(item.id as any)}
                  className={`flex items-center px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300 ease-in-out whitespace-nowrap ${
                    settingsTab === item.id
                      ? 'bg-blue-50/80 text-blue-700 ring-1 ring-inset ring-blue-500/20 shadow-sm'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>
          </div>
          <div className="flex-1 min-w-0 space-y-6">
            {settingsTab === 'policy' && (
              <div className="flex flex-col gap-6">
                <SettingsPanel
                  policy={dashboard.policy}
                  loading={dashboard.actionLoading === 'policy'}
                  onSave={dashboard.updatePolicy}
                />
                <MagicLinkPanel magicLinks={dashboard.magicLinks} loading={dashboard.loading} onRotate={dashboard.rotateMagicLink} />
              </div>
            )}

            {settingsTab === 'groups' && (
              <div className="flex flex-col gap-6">
                <GroupsPanel groups={masterData.groups} onCreate={masterData.createGroup} onUpdate={masterData.updateGroup} />
                <GroupMembershipsPanel
                  groups={masterData.groups}
                  memberships={masterData.memberships}
                  onCreate={masterData.createMembership}
                  onUpdate={masterData.updateMembership}
                />
              </div>
            )}

            {settingsTab === 'sites' && (
              <div className="flex flex-col gap-6">
                <SitesPanel
                  sites={masterData.sites}
                  onCreate={masterData.createSite}
                  onUpdate={masterData.updateSite}
                  onGenerateCalibrationLink={masterData.generateSiteCalibrationLink}
                />
                <GroupSiteBindingsPanel
                  groups={masterData.groups}
                  sites={masterData.sites}
                  bindings={masterData.groupSiteBindings}
                  onCreate={masterData.createGroupSiteBinding}
                  onUpdate={masterData.updateGroupSiteBinding}
                />
                <SiteCenterSubmissionsPanel
                  sites={masterData.sites}
                  submissions={masterData.siteCenterPointSubmissions}
                  onReview={masterData.reviewSiteCenterPointSubmission}
                />
                <ShiftTemplatesPanel
                  sites={masterData.sites}
                  shiftTemplates={masterData.shiftTemplates}
                  onCreate={masterData.createShiftTemplate}
                  onUpdate={masterData.updateShiftTemplate}
                />
              </div>
            )}

            {settingsTab === 'assignments' && (
              <div className="flex flex-col gap-6">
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
            )}
          </div>
        </div>
      )}
    </div>
  )
}
