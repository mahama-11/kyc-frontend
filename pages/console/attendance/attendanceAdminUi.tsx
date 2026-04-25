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
  group_site_bindings_title: 'Group site bindings',
  group_site_bindings_desc: 'Allow each attendance group to use one or more punch sites while keeping a primary location.',
  site_center_submissions_title: 'Center point submissions',
  site_center_submissions_desc: 'Review and approve center point calibrations submitted from manager H5.',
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
  btn_generate_site_calibration_link: 'Generate calibration H5 link',
  btn_create_group_site_binding: 'Create binding',
  btn_save_group_site_binding: 'Save binding',
  btn_adjust_north: 'North +5m',
  btn_adjust_south: 'South +5m',
  btn_adjust_west: 'West +5m',
  btn_adjust_east: 'East +5m',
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
  placeholder_radius_meters: 'Radius (m)',
  placeholder_override_radius: 'Apply radius (m)',
  placeholder_review_note: 'Add review note',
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
  feedback_group_site_binding_created: 'Group site binding created',
  feedback_group_site_binding_updated: 'Group site binding updated',
  feedback_site_calibration_link_generated: 'Site calibration link generated',
  feedback_site_center_submission_approved: 'Center point submission approved',
  feedback_site_center_submission_rejected: 'Center point submission rejected',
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
  label_latitude: 'Latitude',
  label_longitude: 'Longitude',
  label_accuracy_meters: 'Accuracy',
  label_primary_site: 'Primary site',
  label_secondary_site: 'Secondary site',
  site_center_submissions_empty: 'No center point submissions yet.',
  empty_sites_hint: 'No sites yet. Create the first punch site above.',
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

  const formatRelativeTime = React.useCallback((date?: string | Date) => {
    if (!date) return '-'
    const now = new Date()
    const d = new Date(date)
    const diffInSeconds = Math.floor((now.getTime() - d.getTime()) / 1000)
    
    if (diffInSeconds < 60) return 'Just now'
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`
    return formatDateTime(date)
  }, [formatDateTime])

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

  return { lang, text, formatDateTime, formatDate, formatRelativeTime, statusLabel, punchTypeLabel }
}

import { CheckCircle2, XCircle, AlertTriangle, Clock, Info } from 'lucide-react'

const STATUS_CONFIG: Record<string, { color: string, Icon: React.ElementType }> = {
  pending: { color: 'text-amber-700 bg-amber-50 border-amber-200/60 shadow-sm', Icon: Clock },
  approved: { color: 'text-emerald-700 bg-emerald-50 border-emerald-200/60 shadow-sm', Icon: CheckCircle2 },
  rejected: { color: 'text-rose-700 bg-rose-50 border-rose-200/60 shadow-sm', Icon: XCircle },
  success: { color: 'text-emerald-700 bg-emerald-50 border-emerald-200/60 shadow-sm', Icon: CheckCircle2 },
  failed: { color: 'text-rose-700 bg-rose-50 border-rose-200/60 shadow-sm', Icon: XCircle },
  manual_review: { color: 'text-amber-700 bg-amber-50 border-amber-200/60 shadow-sm', Icon: AlertTriangle },
  checked_in: { color: 'text-emerald-700 bg-emerald-50 border-emerald-200/60 shadow-sm', Icon: CheckCircle2 },
  checked_out: { color: 'text-emerald-700 bg-emerald-50 border-emerald-200/60 shadow-sm', Icon: CheckCircle2 },
  late: { color: 'text-amber-700 bg-amber-50 border-amber-200/60 shadow-sm', Icon: Clock },
  missing_punch: { color: 'text-rose-700 bg-rose-50 border-rose-200/60 shadow-sm', Icon: AlertTriangle },
  offsite: { color: 'text-amber-700 bg-amber-50 border-amber-200/60 shadow-sm', Icon: Info },
  review_pending: { color: 'text-amber-700 bg-amber-50 border-amber-200/60 shadow-sm', Icon: Clock },
  exception: { color: 'text-rose-700 bg-rose-50 border-rose-200/60 shadow-sm', Icon: AlertTriangle },
  active: { color: 'text-emerald-700 bg-emerald-50 border-emerald-200/60 shadow-sm', Icon: CheckCircle2 },
  inactive: { color: 'text-slate-600 bg-slate-100 border-slate-200/60 shadow-sm', Icon: XCircle },
  photo_only: { color: 'text-slate-700 bg-slate-100 border-slate-200/60 shadow-sm', Icon: Info },
  liveness_silent: { color: 'text-blue-700 bg-blue-50 border-blue-200/60 shadow-sm', Icon: CheckCircle2 },
  liveness_active: { color: 'text-blue-700 bg-blue-50 border-blue-200/60 shadow-sm', Icon: CheckCircle2 },
}

export const AttendanceStatusBadge: React.FC<{ status?: string; className?: string }> = ({ status, className = '' }) => {
  const { statusLabel } = useAttendanceAdminText()
  const config = STATUS_CONFIG[status || ''] || { color: 'text-slate-600 bg-slate-100 border-slate-200/60 shadow-sm', Icon: Info }
  const Icon = config.Icon

  return (
    <span className={`inline-flex items-center justify-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold tracking-wide transition-colors ${config.color} ${className}`}>
      <Icon className="w-3.5 h-3.5" />
      {statusLabel(status)}
    </span>
  )
}
