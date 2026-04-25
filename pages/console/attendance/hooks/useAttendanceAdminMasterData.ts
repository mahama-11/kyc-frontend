import { useCallback, useEffect, useState } from 'react'
import { attendanceConsoleService } from '../../../../services/attendance/console'
import {
  AttendanceGroup,
  AttendanceGroupMembership,
  AttendanceGroupSiteBinding,
  AttendanceSiteCalibrationLink,
  AttendanceSiteCenterPointSubmission,
  AttendanceShiftAssignment,
  AttendanceShiftTemplate,
  AttendanceSite,
} from '../types'

const todayString = () => new Date().toISOString().slice(0, 10)

export const useAttendanceAdminMasterData = (enabled: boolean) => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [groups, setGroups] = useState<AttendanceGroup[]>([])
  const [sites, setSites] = useState<AttendanceSite[]>([])
  const [memberships, setMemberships] = useState<AttendanceGroupMembership[]>([])
  const [groupSiteBindings, setGroupSiteBindings] = useState<AttendanceGroupSiteBinding[]>([])
  const [siteCenterPointSubmissions, setSiteCenterPointSubmissions] = useState<AttendanceSiteCenterPointSubmission[]>([])
  const [shiftTemplates, setShiftTemplates] = useState<AttendanceShiftTemplate[]>([])
  const [assignments, setAssignments] = useState<AttendanceShiftAssignment[]>([])
  const [assignmentDate, setAssignmentDate] = useState(todayString())

  const refresh = useCallback(async () => {
    if (!enabled) {
      return
    }
    setLoading(true)
    setError('')
    const [groupsRes, sitesRes, membershipsRes, bindingsRes, submissionsRes, shiftsRes, assignmentsRes] = await Promise.all([
      attendanceConsoleService.getGroups(),
      attendanceConsoleService.getSites(),
      attendanceConsoleService.getGroupMemberships(),
      attendanceConsoleService.getGroupSiteBindings(),
      attendanceConsoleService.getSiteCenterPointSubmissions(),
      attendanceConsoleService.getShiftTemplates(),
      attendanceConsoleService.getShiftAssignments(assignmentDate),
    ])

    if (groupsRes.success && groupsRes.data) setGroups(groupsRes.data)
    if (sitesRes.success && sitesRes.data) setSites(sitesRes.data)
    if (membershipsRes.success && membershipsRes.data) setMemberships(membershipsRes.data)
    if (bindingsRes.success && bindingsRes.data) setGroupSiteBindings(bindingsRes.data)
    if (submissionsRes.success && submissionsRes.data) setSiteCenterPointSubmissions(submissionsRes.data)
    if (shiftsRes.success && shiftsRes.data) setShiftTemplates(shiftsRes.data)
    if (assignmentsRes.success && assignmentsRes.data) setAssignments(assignmentsRes.data)

    const failure = groupsRes.error || sitesRes.error || membershipsRes.error || bindingsRes.error || submissionsRes.error || shiftsRes.error || assignmentsRes.error
    if (failure) {
      setError(failure)
    }
    setLoading(false)
  }, [assignmentDate, enabled])

  useEffect(() => {
    refresh()
  }, [refresh])

  const createGroup = useCallback(
    async (payload: Pick<AttendanceGroup, 'code' | 'name' | 'description' | 'status'>) => {
      const res = await attendanceConsoleService.createGroup(payload)
      if (!res.success) {
        setError(res.error || 'Failed to create group')
        return false
      }
      setSuccessMessage('feedback_group_created')
      await refresh()
      return true
    },
    [refresh],
  )

  const updateGroup = useCallback(
    async (id: string, payload: Pick<AttendanceGroup, 'code' | 'name' | 'description' | 'status'>) => {
      const res = await attendanceConsoleService.updateGroup(id, payload)
      if (!res.success) {
        setError(res.error || 'Failed to update group')
        return false
      }
      setSuccessMessage('feedback_group_updated')
      await refresh()
      return true
    },
    [refresh],
  )

  const createSite = useCallback(
    async (
      payload: Pick<
        AttendanceSite,
        'site_code' | 'name' | 'description' | 'address_line_1' | 'address_line_2' | 'city' | 'state' | 'country_code' | 'postal_code' | 'latitude' | 'longitude' | 'radius_meters' | 'timezone' | 'status'
      >,
    ) => {
      const res = await attendanceConsoleService.createSite(payload)
      if (!res.success) {
        setError(res.error || 'Failed to create site')
        return false
      }
      setSuccessMessage('feedback_site_created')
      await refresh()
      return true
    },
    [refresh],
  )

  const updateSite = useCallback(
    async (
      id: string,
      payload: Pick<
        AttendanceSite,
        'site_code' | 'name' | 'description' | 'address_line_1' | 'address_line_2' | 'city' | 'state' | 'country_code' | 'postal_code' | 'latitude' | 'longitude' | 'radius_meters' | 'timezone' | 'status'
      >,
    ) => {
      const res = await attendanceConsoleService.updateSite(id, payload)
      if (!res.success) {
        setError(res.error || 'Failed to update site')
        return false
      }
      setSuccessMessage('feedback_site_updated')
      await refresh()
      return true
    },
    [refresh],
  )

  const createGroupSiteBinding = useCallback(
    async (payload: Pick<AttendanceGroupSiteBinding, 'group_id' | 'site_id' | 'relation_type' | 'status'>) => {
      const res = await attendanceConsoleService.createGroupSiteBinding(payload)
      if (!res.success) {
        setError(res.error || 'Failed to create group site binding')
        return false
      }
      setSuccessMessage('feedback_group_site_binding_created')
      await refresh()
      return true
    },
    [refresh],
  )

  const updateGroupSiteBinding = useCallback(
    async (id: string, payload: Pick<AttendanceGroupSiteBinding, 'group_id' | 'site_id' | 'relation_type' | 'status'>) => {
      const res = await attendanceConsoleService.updateGroupSiteBinding(id, payload)
      if (!res.success) {
        setError(res.error || 'Failed to update group site binding')
        return false
      }
      setSuccessMessage('feedback_group_site_binding_updated')
      await refresh()
      return true
    },
    [refresh],
  )

  const reviewSiteCenterPointSubmission = useCallback(
    async (id: string, payload: { action: 'approve' | 'reject'; review_note?: string; radius_meters?: number }) => {
      const res = await attendanceConsoleService.reviewSiteCenterPointSubmission(id, payload)
      if (!res.success) {
        setError(res.error || 'Failed to review center point submission')
        return false
      }
      setSuccessMessage(payload.action === 'approve' ? 'feedback_site_center_submission_approved' : 'feedback_site_center_submission_rejected')
      await refresh()
      return true
    },
    [refresh],
  )

  const generateSiteCalibrationLink = useCallback(async (siteId: string): Promise<AttendanceSiteCalibrationLink | null> => {
    const res = await attendanceConsoleService.generateSiteCalibrationLink(siteId)
    if (!res.success || !res.data) {
      setError(res.error || 'Failed to generate site calibration link')
      return null
    }
    setSuccessMessage('feedback_site_calibration_link_generated')
    return res.data
  }, [])

  const createMembership = useCallback(
    async (payload: {
      group_id: string
      employee_id: string
      membership_role?: string
      is_primary?: boolean
      effective_from: string
      effective_to?: string
      status?: string
    }) => {
      const res = await attendanceConsoleService.createGroupMembership(payload)
      if (!res.success) {
        setError(res.error || 'Failed to create membership')
        return false
      }
      setSuccessMessage('feedback_membership_created')
      await refresh()
      return true
    },
    [refresh],
  )

  const updateMembership = useCallback(
    async (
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
    ) => {
      const res = await attendanceConsoleService.updateGroupMembership(id, payload)
      if (!res.success) {
        setError(res.error || 'Failed to update membership')
        return false
      }
      setSuccessMessage('feedback_membership_updated')
      await refresh()
      return true
    },
    [refresh],
  )

  const createShiftTemplate = useCallback(
    async (
      payload: Pick<
        AttendanceShiftTemplate,
        'shift_code' | 'name' | 'description' | 'start_time' | 'end_time' | 'late_grace_minutes' | 'early_leave_grace_minutes' | 'default_site_id' | 'status'
      >,
    ) => {
      const res = await attendanceConsoleService.createShiftTemplate(payload)
      if (!res.success) {
        setError(res.error || 'Failed to create shift template')
        return false
      }
      setSuccessMessage('feedback_shift_created')
      await refresh()
      return true
    },
    [refresh],
  )

  const updateShiftTemplate = useCallback(
    async (
      id: string,
      payload: Pick<
        AttendanceShiftTemplate,
        'shift_code' | 'name' | 'description' | 'start_time' | 'end_time' | 'late_grace_minutes' | 'early_leave_grace_minutes' | 'default_site_id' | 'status'
      >,
    ) => {
      const res = await attendanceConsoleService.updateShiftTemplate(id, payload)
      if (!res.success) {
        setError(res.error || 'Failed to update shift template')
        return false
      }
      setSuccessMessage('feedback_shift_updated')
      await refresh()
      return true
    },
    [refresh],
  )

  const createShiftAssignment = useCallback(
    async (payload: {
      assignment_date: string
      group_id?: string
      employee_id?: string
      site_id?: string
      shift_template_id: string
      assignment_source?: string
      status?: string
      notes?: string
    }) => {
      const res = await attendanceConsoleService.createShiftAssignment(payload)
      if (!res.success) {
        setError(res.error || 'Failed to create assignment')
        return false
      }
      setSuccessMessage('feedback_assignment_created')
      await refresh()
      return true
    },
    [refresh],
  )

  const updateShiftAssignment = useCallback(
    async (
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
    ) => {
      const res = await attendanceConsoleService.updateShiftAssignment(id, payload)
      if (!res.success) {
        setError(res.error || 'Failed to update assignment')
        return false
      }
      setSuccessMessage('feedback_assignment_updated')
      await refresh()
      return true
    },
    [refresh],
  )

  return {
    loading,
    error,
    successMessage,
    groups,
    sites,
    memberships,
    groupSiteBindings,
    siteCenterPointSubmissions,
    shiftTemplates,
    assignments,
    assignmentDate,
    setAssignmentDate,
    refresh,
    createGroup,
    updateGroup,
    createSite,
    updateSite,
    createGroupSiteBinding,
    updateGroupSiteBinding,
    reviewSiteCenterPointSubmission,
    generateSiteCalibrationLink,
    createMembership,
    updateMembership,
    createShiftTemplate,
    updateShiftTemplate,
    createShiftAssignment,
    updateShiftAssignment,
  }
}
