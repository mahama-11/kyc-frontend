export interface AttendanceMagicLinks {
  token: string
  enroll_url: string
  punch_url: string
}

export interface AttendanceStats {
  todays_punches: number
  manual_reviews: number
  total_employees: number
}

export interface AttendanceRecord {
  id: string
  punch_time: string
  punch_type: string
  status: string
  review?: {
    status?: string
  }
  employee?: {
    name?: string
    id_number?: string
    employee_no?: string
  }
}

export interface AttendanceReviewItem {
  id: string
  attendance_punch_event_id: string
  employee_id: string
  review_status: string
  review_reason: string
  decision_notes: string
  created_at: string
  reviewed_at?: string
  event: {
    punch_time: string
    punch_type: string
    status: string
  }
  employee: {
    name: string
    employee_no: string
  }
}

export interface AttendanceSnapshot {
  id: string
  snapshot_date: string
  employee_id: string
  group_id?: string
  site_id?: string
  shift_assignment_id?: string
  status: string
  late_minutes: number
  early_leave_minutes: number
  missing_punch: boolean
  review_pending: boolean
  exception_code: string
}

export interface AttendancePolicy {
  org_id: string
  punch_mode: string
  allow_late_punch: boolean
  require_location: boolean
}

export interface AttendanceDailyReport {
  report_date: string
  total_employees: number
  checked_in_count: number
  checked_out_count: number
  late_count: number
  missing_punch_count: number
  review_pending_count: number
  exception_count: number
}

export interface AttendanceMonthlyReport {
  report_month: string
  total_employees: number
  attendance_days: number
  checked_in_days: number
  checked_out_days: number
  late_count: number
  missing_punch_count: number
  review_pending_count: number
  exception_count: number
}

export interface AttendanceGroup {
  id: string
  code: string
  name: string
  description?: string
  parent_group_id?: string
  manager_employee_id?: string
  status: string
}

export interface AttendanceSite {
  id: string
  site_code: string
  name: string
  description?: string
  city?: string
  state?: string
  country_code?: string
  radius_meters: number
  timezone: string
  status: string
}

export interface AttendanceShiftTemplate {
  id: string
  shift_code: string
  name: string
  description?: string
  start_time: string
  end_time: string
  late_grace_minutes: number
  early_leave_grace_minutes: number
  default_site_id?: string
  status: string
}

export interface AttendanceShiftAssignment {
  id: string
  assignment_date: string
  employee_id?: string
  group_id?: string
  site_id?: string
  shift_template_id: string
  assignment_source: string
  status: string
  notes?: string
}

export interface AttendanceGroupMembership {
  id: string
  group_id: string
  employee_id: string
  membership_role: string
  is_primary: boolean
  effective_from: string
  effective_to?: string
  status: string
}

export interface AttendanceTimelineEvent {
  id: string
  punch_time: string
  punch_type: string
  status: string
  review_status?: string
}

export interface AttendanceEmployeeTimeline {
  employee: {
    id: string
    name: string
    employee_no: string
  }
  events: AttendanceTimelineEvent[]
  snapshots: AttendanceSnapshot[]
}
