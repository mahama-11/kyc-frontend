import { apiClient } from '../../lib/api'
import { ServiceResponse } from '../../types'
import {
  AttendanceDailyReport,
  AttendanceEmployeeTimeline,
  AttendanceGroup,
  AttendanceGroupMembership,
  AttendanceMagicLinks,
  AttendanceMonthlyReport,
  AttendancePolicy,
  AttendanceRecord,
  AttendanceReviewItem,
  AttendanceShiftAssignment,
  AttendanceShiftTemplate,
  AttendanceSite,
  AttendanceSnapshot,
  AttendanceStats,
} from '../../pages/console/attendance/types'

const buildQuery = (params: Record<string, string | undefined>) => {
  const query = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value) {
      query.set(key, value)
    }
  })
  const queryString = query.toString()
  return queryString ? `?${queryString}` : ''
}

export const attendanceConsoleService = {
  getMagicLink(rotate = false): Promise<ServiceResponse<AttendanceMagicLinks>> {
    return apiClient.get(`/console/attendance/magic-link${rotate ? '?rotate=true' : ''}`)
  },

  getStats(): Promise<ServiceResponse<AttendanceStats>> {
    return apiClient.get('/console/attendance/stats')
  },

  getRecords(): Promise<ServiceResponse<AttendanceRecord[]>> {
    return apiClient.get('/console/attendance/records')
  },

  getReviews(status?: string): Promise<ServiceResponse<AttendanceReviewItem[]>> {
    return apiClient.get(`/console/attendance/reviews${buildQuery({ status })}`)
  },

  reviewRecord(id: string, action: 'approve' | 'reject', reviewReason?: string, decisionNotes?: string) {
    return apiClient.put(`/console/attendance/records/${id}/review`, {
      action,
      review_reason: reviewReason,
      decision_notes: decisionNotes,
    })
  },

  getSnapshots(date: string): Promise<ServiceResponse<AttendanceSnapshot[]>> {
    return apiClient.get(`/console/attendance/snapshots${buildQuery({ date })}`)
  },

  getPolicy(): Promise<ServiceResponse<AttendancePolicy>> {
    return apiClient.get('/console/attendance/policy')
  },

  updatePolicy(payload: Pick<AttendancePolicy, 'punch_mode' | 'allow_late_punch' | 'require_location'>): Promise<ServiceResponse<AttendancePolicy>> {
    return apiClient.put('/console/attendance/policy', payload)
  },

  getGroups(): Promise<ServiceResponse<AttendanceGroup[]>> {
    return apiClient.get('/console/attendance/groups')
  },

  createGroup(payload: Pick<AttendanceGroup, 'code' | 'name' | 'description' | 'status'>) {
    return apiClient.post('/console/attendance/groups', payload)
  },

  updateGroup(id: string, payload: Pick<AttendanceGroup, 'code' | 'name' | 'description' | 'status'>) {
    return apiClient.put(`/console/attendance/groups/${id}`, payload)
  },

  getGroupMemberships(): Promise<ServiceResponse<AttendanceGroupMembership[]>> {
    return apiClient.get('/console/attendance/group-memberships')
  },

  createGroupMembership(payload: {
    group_id: string
    employee_id: string
    membership_role?: string
    is_primary?: boolean
    effective_from: string
    effective_to?: string
    status?: string
  }) {
    return apiClient.post('/console/attendance/group-memberships', payload)
  },

  updateGroupMembership(
    id: string,
    payload: {
      group_id: string
      employee_id: string
      membership_role?: string
      is_primary?: boolean
      effective_from: string
      effective_to?: string
      status?: string
    },
  ) {
    return apiClient.put(`/console/attendance/group-memberships/${id}`, payload)
  },

  getSites(): Promise<ServiceResponse<AttendanceSite[]>> {
    return apiClient.get('/console/attendance/sites')
  },

  createSite(payload: Pick<AttendanceSite, 'site_code' | 'name' | 'description' | 'city' | 'state' | 'country_code' | 'radius_meters' | 'timezone' | 'status'>) {
    return apiClient.post('/console/attendance/sites', payload)
  },

  updateSite(id: string, payload: Pick<AttendanceSite, 'site_code' | 'name' | 'description' | 'city' | 'state' | 'country_code' | 'radius_meters' | 'timezone' | 'status'>) {
    return apiClient.put(`/console/attendance/sites/${id}`, payload)
  },

  getShiftTemplates(): Promise<ServiceResponse<AttendanceShiftTemplate[]>> {
    return apiClient.get('/console/attendance/shift-templates')
  },

  createShiftTemplate(
    payload: Pick<
      AttendanceShiftTemplate,
      'shift_code' | 'name' | 'description' | 'start_time' | 'end_time' | 'late_grace_minutes' | 'early_leave_grace_minutes' | 'default_site_id' | 'status'
    >,
  ) {
    return apiClient.post('/console/attendance/shift-templates', {
      ...payload,
      check_in_window_before_minutes: 60,
      check_in_window_after_minutes: 120,
      check_out_window_before_minutes: 120,
      check_out_window_after_minutes: 240,
      work_minutes: 480,
      require_location: false,
      crosses_day_boundary: false,
    })
  },

  updateShiftTemplate(
    id: string,
    payload: Pick<
      AttendanceShiftTemplate,
      'shift_code' | 'name' | 'description' | 'start_time' | 'end_time' | 'late_grace_minutes' | 'early_leave_grace_minutes' | 'default_site_id' | 'status'
    >,
  ) {
    return apiClient.put(`/console/attendance/shift-templates/${id}`, {
      ...payload,
      check_in_window_before_minutes: 60,
      check_in_window_after_minutes: 120,
      check_out_window_before_minutes: 120,
      check_out_window_after_minutes: 240,
      work_minutes: 480,
      require_location: false,
      crosses_day_boundary: false,
    })
  },

  getShiftAssignments(date?: string): Promise<ServiceResponse<AttendanceShiftAssignment[]>> {
    return apiClient.get(`/console/attendance/shift-assignments${buildQuery({ date })}`)
  },

  createShiftAssignment(payload: {
    assignment_date: string
    group_id?: string
    employee_id?: string
    site_id?: string
    shift_template_id: string
    assignment_source?: string
    status?: string
    notes?: string
  }) {
    return apiClient.post('/console/attendance/shift-assignments', payload)
  },

  updateShiftAssignment(
    id: string,
    payload: {
      assignment_date: string
      group_id?: string
      employee_id?: string
      site_id?: string
      shift_template_id: string
      assignment_source?: string
      status?: string
      notes?: string
    },
  ) {
    return apiClient.put(`/console/attendance/shift-assignments/${id}`, payload)
  },

  getDailyReport(date: string): Promise<ServiceResponse<AttendanceDailyReport>> {
    return apiClient.get(`/console/attendance/reports/daily${buildQuery({ date })}`)
  },

  getMonthlyReport(month: string): Promise<ServiceResponse<AttendanceMonthlyReport>> {
    return apiClient.get(`/console/attendance/reports/monthly${buildQuery({ month })}`)
  },

  exportDailyReport(date: string) {
    return apiClient.getBlob(`/console/attendance/reports/export/daily${buildQuery({ date })}`)
  },

  getTimeline(employeeId: string): Promise<ServiceResponse<AttendanceEmployeeTimeline>> {
    return apiClient.get(`/console/attendance/timeline/${employeeId}`)
  },
}
