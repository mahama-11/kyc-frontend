import React from 'react'
import { useI18n } from '../../../I18nContext'

const FALLBACK_TEXT: Record<string, string> = {
  admin_kicker: 'Attendance console',
  admin_access_restricted_title: 'Attendance access restricted',
  admin_access_restricted_desc: 'You do not currently have attendance console permissions in this organization.',
  admin_overview_heading: 'Attendance operations',
  admin_overview_desc: 'Run reviews, monitor clock-in activity, and maintain attendance data from one focused workspace.',
  tab_overview: 'Overview',
  tab_overview_desc: 'Health and quick actions',
  tab_reviews: 'Exceptions',
  tab_reviews_desc: 'Review risky events',
  tab_records: 'Records',
  tab_records_desc: 'Events and daily status',
  tab_reports: 'Reports',
  tab_reports_desc: 'Rollups and exports',
  tab_settings: 'Settings',
  tab_settings_desc: 'Policy and master data',
  stats_todays_punches_title: "Today's clock-ins",
  stats_todays_punches_hint: 'Verified attendance events today',
  stats_pending_reviews_title: 'Pending exceptions',
  stats_pending_reviews_hint: 'Need manager review',
  stats_total_employees_title: 'Active employees',
  stats_total_employees_hint: 'Included in attendance scope',
  stats_punch_mode_title: 'Default policy',
  stats_location_required: 'Location required',
  stats_location_optional: 'Location optional',
  qr_panel_title: 'Attendance entry QR',
  qr_panel_desc: 'Refresh the employee entry QR and onboarding QR from one secure panel.',
  qr_clock_title: 'Clock-in QR',
  qr_enroll_title: 'Onboarding QR',
  btn_refresh_qr: 'Refresh QR code',
  no_qr_generated: 'No QR code has been generated yet.',
  btn_generate_qr: 'Generate QR code',
  loading: 'Loading...',
  reviews_title: 'Pending exceptions',
  reviews_empty: 'No attendance exceptions are waiting for review.',
  reviews_items_suffix: 'items',
  review_reason: 'Reason',
  review_notes: 'Decision note',
  review_reason_placeholder: 'Summarize why this event needs manual review',
  review_notes_placeholder: 'Capture the rationale for your final decision',
  review_approve: 'Approve exception',
  review_reject: 'Reject exception',
  saving: 'Saving...',
  label_event_status: 'Event status',
  label_review_status: 'Review status',
  label_created_at: 'Created at',
  label_group: 'Group',
  label_site: 'Site',
  label_shift_template: 'Shift template',
  label_effective_from: 'Effective from',
  label_radius: 'Radius',
  records_title: 'Recent attendance events',
  records_status_title: 'Daily attendance status',
  records_empty_snapshots: 'No daily status snapshots exist for the selected date.',
  unknown_employee: 'Unknown employee',
  empty_value: 'None',
  value_not_available: 'N/A',
  metric_late: 'Late',
  metric_early: 'Early leave',
  metric_exception: 'Exception',
  metric_review: 'Review',
  metric_radius_suffix: 'm',
  unit_minutes: 'm',
  filter_all_types: 'All types',
  filter_all_status: 'All status',
  filter_punch_in: 'Clock-in',
  filter_punch_out: 'Clock-out',
  filter_success: 'Verified',
  filter_failed: 'Failed',
  filter_requires_review: 'Needs review',
  reports_title: 'Reports',
  reports_desc: 'Compare daily and monthly attendance signals, then export operational summaries.',
  report_daily: 'Daily report',
  report_monthly: 'Monthly report',
  report_daily_desc: 'Track daily attendance execution and exception load.',
  report_monthly_desc: 'Review the current month attendance stability and review backlog.',
  report_metric_employees: 'Employees',
  report_metric_checked_in: 'Checked in',
  report_metric_checked_out: 'Checked out',
  report_metric_late: 'Late',
  report_metric_missing_punch: 'Missing punch',
  report_metric_exceptions: 'Exceptions',
  report_metric_attendance_days: 'Attendance days',
  report_metric_checked_in_days: 'Checked-in days',
  report_metric_checked_out_days: 'Checked-out days',
  report_metric_late_count: 'Late count',
  report_metric_pending_reviews: 'Pending reviews',
  btn_export_daily: 'Export daily CSV',
  settings_title: 'Attendance settings',
  settings_desc: 'Configure the default attendance policy for this organization.',
  label_punch_mode: 'Punch mode',
  label_allow_late: 'Allow late punch submissions',
  label_require_location: 'Require location verification',
  btn_save_settings: 'Save settings',
  punch_mode_photo_only: 'Photo only',
  punch_mode_liveness_silent: 'Silent liveness',
  punch_mode_liveness_active: 'Active liveness',
  groups_title: 'Groups',
  groups_desc: 'Organize stores, teams, or business units into attendance groups.',
  sites_title: 'Sites',
  sites_desc: 'Register attendance locations and their allowed radius.',
  memberships_title: 'Group memberships',
  memberships_desc: 'Assign employees into attendance groups with an effective date.',
  shifts_title: 'Shift templates',
  shifts_desc: 'Define reusable working hours and grace periods.',
  assignments_title: 'Shift assignments',
  assignments_desc: 'Assign a shift template to a group for the selected day.',
  btn_create_group: 'Create group',
  btn_save_group: 'Save group',
  btn_create_site: 'Create site',
  btn_save_site: 'Save site',
  btn_create_membership: 'Create membership',
  btn_save_membership: 'Save membership',
  btn_create_shift: 'Create shift template',
  btn_save_shift: 'Save shift template',
  btn_create_assignment: 'Create assignment',
  btn_save_assignment: 'Save assignment',
  btn_cancel: 'Cancel',
  placeholder_group_code: 'Group code',
  placeholder_group_name: 'Group name',
  placeholder_shift_code: 'Shift code',
  placeholder_shift_name: 'Shift name',
  placeholder_description: 'Description',
  placeholder_site_code: 'Site code',
  placeholder_site_name: 'Site name',
  placeholder_city: 'City',
  placeholder_employee_id: 'Employee ID',
  placeholder_notes: 'Notes',
  placeholder_select_group: 'Select group',
  placeholder_select_site: 'Select site',
  placeholder_select_shift: 'Select shift template',
  placeholder_default_site: 'Default site',
  timeline_title: 'Employee timeline',
  timeline_desc: 'Inspect recent attendance events and daily status for the selected employee.',
  timeline_loading: 'Loading timeline...',
  timeline_empty: 'Select a review or status record to inspect employee history.',
  timeline_events: 'Attendance events',
  timeline_snapshots: 'Daily status',
  timeline_review_prefix: 'Review',
  feedback_qr_rotated: 'QR code refreshed',
  feedback_review_approved: 'Exception approved',
  feedback_review_rejected: 'Exception rejected',
  feedback_policy_updated: 'Policy updated',
  feedback_group_created: 'Group created',
  feedback_group_updated: 'Group updated',
  feedback_site_created: 'Site created',
  feedback_site_updated: 'Site updated',
  feedback_membership_created: 'Membership created',
  feedback_membership_updated: 'Membership updated',
  feedback_shift_created: 'Shift template created',
  feedback_shift_updated: 'Shift template updated',
  feedback_assignment_created: 'Assignment created',
  feedback_assignment_updated: 'Assignment updated',
  status_pending: 'Pending',
  status_approved: 'Approved',
  status_rejected: 'Rejected',
  status_success: 'Verified',
  status_failed: 'Failed',
  status_manual_review: 'Needs review',
  status_checked_in: 'Clocked in',
  status_checked_out: 'Clocked out',
  status_late: 'Late',
  status_missing_punch: 'Missing punch',
  status_offsite: 'Offsite',
  status_review_pending: 'Review pending',
  status_exception: 'Exception',
  status_active: 'Active',
  status_inactive: 'Inactive',
  status_photo_only: 'Photo only',
  status_liveness_silent: 'Silent liveness',
  status_liveness_active: 'Active liveness',
}

const LOCALE_MAP: Record<string, string> = {
  zh: 'zh-CN',
  en: 'en-US',
  th: 'th-TH',
  vi: 'vi-VN',
  id: 'id-ID',
  ms: 'ms-MY',
  tl: 'fil-PH',
  my: 'my-MM',
  km: 'km-KH',
  lo: 'lo-LA',
  ta: 'ta-IN',
}

export const useAttendanceAdminText = () => {
  const { lang, t } = useI18n()
  const attendance = t.attendance || {}

  const text = React.useCallback(
    (key: string, fallback?: string) => attendance[key] || FALLBACK_TEXT[key] || fallback || key,
    [attendance],
  )

  const formatDateTime = React.useCallback(
    (value?: string | Date) => {
      if (!value) return '-'
      return new Date(value).toLocaleString(LOCALE_MAP[lang] || lang)
    },
    [lang],
  )

  const formatDate = React.useCallback(
    (value?: string | Date) => {
      if (!value) return '-'
      return new Date(value).toLocaleDateString(LOCALE_MAP[lang] || lang)
    },
    [lang],
  )

  const statusLabel = React.useCallback(
    (status?: string) => {
      if (!status) return '-'
      return text(`status_${status}`, status.replace(/_/g, ' '))
    },
    [text],
  )

  const punchTypeLabel = React.useCallback(
    (value?: string) => {
      if (!value) return '-'
      if (value === 'in') return text('filter_punch_in')
      if (value === 'out') return text('filter_punch_out')
      return value
    },
    [text],
  )

  return { lang, text, formatDateTime, formatDate, statusLabel, punchTypeLabel }
}

const STATUS_TONE: Record<string, string> = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-200 dark:border-amber-400/30',
  approved: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-200 dark:border-emerald-400/30',
  rejected: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-200 dark:border-rose-400/30',
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-200 dark:border-emerald-400/30',
  failed: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-200 dark:border-rose-400/30',
  manual_review: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-200 dark:border-amber-400/30',
  checked_in: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/15 dark:text-sky-200 dark:border-sky-400/30',
  checked_out: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-200 dark:border-indigo-400/30',
  late: 'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-500/15 dark:text-orange-200 dark:border-orange-400/30',
  missing_punch: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-200 dark:border-rose-400/30',
  offsite: 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200 dark:bg-fuchsia-500/15 dark:text-fuchsia-200 dark:border-fuchsia-400/30',
  review_pending: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-200 dark:border-amber-400/30',
  exception: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-200 dark:border-rose-400/30',
  active: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-200 dark:border-emerald-400/30',
  inactive: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-700/30 dark:text-slate-200 dark:border-slate-600',
  photo_only: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-700/30 dark:text-slate-100 dark:border-slate-600',
  liveness_silent: 'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-500/15 dark:text-violet-200 dark:border-violet-400/30',
  liveness_active: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/15 dark:text-blue-200 dark:border-blue-400/30',
}

export const AttendanceStatusBadge: React.FC<{ status?: string; className?: string }> = ({ status, className = '' }) => {
  const { statusLabel } = useAttendanceAdminText()
  const tone =
    STATUS_TONE[status || ''] || 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-700/30 dark:text-slate-200 dark:border-slate-600'

  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${tone} ${className}`}>
      {statusLabel(status)}
    </span>
  )
}
