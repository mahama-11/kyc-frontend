import { useCallback, useEffect, useMemo, useState } from 'react'
import { attendanceConsoleService } from '../../../../services/attendance/console'
import {
  AttendanceDailyReport,
  AttendanceMagicLinks,
  AttendanceMonthlyReport,
  AttendancePolicy,
  AttendanceRecord,
  AttendanceReviewItem,
  AttendanceSnapshot,
  AttendanceStats,
} from '../types'

const todayString = () => new Date().toISOString().slice(0, 10)
const monthString = () => new Date().toISOString().slice(0, 7)

export const useAttendanceAdminDashboard = (enabled: boolean) => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [actionLoading, setActionLoading] = useState('')
  const [magicLinks, setMagicLinks] = useState<AttendanceMagicLinks | null>(null)
  const [stats, setStats] = useState<AttendanceStats>({ todays_punches: 0, manual_reviews: 0, total_employees: 0 })
  const [policy, setPolicy] = useState<AttendancePolicy | null>(null)
  const [records, setRecords] = useState<AttendanceRecord[]>([])
  const [reviews, setReviews] = useState<AttendanceReviewItem[]>([])
  const [snapshots, setSnapshots] = useState<AttendanceSnapshot[]>([])
  const [dailyReport, setDailyReport] = useState<AttendanceDailyReport | null>(null)
  const [monthlyReport, setMonthlyReport] = useState<AttendanceMonthlyReport | null>(null)
  const [selectedDate, setSelectedDate] = useState(todayString())
  const [selectedMonth, setSelectedMonth] = useState(monthString())

  const refreshDashboard = useCallback(async () => {
    if (!enabled) {
      return
    }

    setLoading(true)
    setError('')
    setSuccessMessage('')

    const [
      magicLinksRes,
      statsRes,
      recordsRes,
      reviewsRes,
      snapshotsRes,
      policyRes,
      dailyReportRes,
      monthlyReportRes,
    ] = await Promise.all([
      attendanceConsoleService.getMagicLink(false),
      attendanceConsoleService.getStats(),
      attendanceConsoleService.getRecords(),
      attendanceConsoleService.getReviews('pending'),
      attendanceConsoleService.getSnapshots(selectedDate),
      attendanceConsoleService.getPolicy(),
      attendanceConsoleService.getDailyReport(selectedDate),
      attendanceConsoleService.getMonthlyReport(selectedMonth),
    ])

    if (magicLinksRes.success && magicLinksRes.data) setMagicLinks(magicLinksRes.data)
    if (statsRes.success && statsRes.data) setStats(statsRes.data)
    if (recordsRes.success && recordsRes.data) setRecords(recordsRes.data)
    if (reviewsRes.success && reviewsRes.data) setReviews(reviewsRes.data)
    if (snapshotsRes.success && snapshotsRes.data) setSnapshots(snapshotsRes.data)
    if (policyRes.success && policyRes.data) setPolicy(policyRes.data)
    if (dailyReportRes.success && dailyReportRes.data) setDailyReport(dailyReportRes.data)
    if (monthlyReportRes.success && monthlyReportRes.data) setMonthlyReport(monthlyReportRes.data)

    const failedResponse =
      magicLinksRes.error ||
      statsRes.error ||
      recordsRes.error ||
      reviewsRes.error ||
      snapshotsRes.error ||
      policyRes.error ||
      dailyReportRes.error ||
      monthlyReportRes.error

    if (failedResponse) {
      setError(failedResponse)
    }

    setLoading(false)
  }, [enabled, selectedDate, selectedMonth])

  useEffect(() => {
    refreshDashboard()
  }, [refreshDashboard])

  const rotateMagicLink = useCallback(async () => {
    const res = await attendanceConsoleService.getMagicLink(true)
    if (res.success && res.data) {
      setMagicLinks(res.data)
      setSuccessMessage('feedback_qr_rotated')
      return
    }
    setError(res.error || 'Failed to rotate magic link')
  }, [])

  const reviewAction = useCallback(
    async (id: string, action: 'approve' | 'reject', reviewReason?: string, decisionNotes?: string) => {
      setActionLoading(id)
      const res = await attendanceConsoleService.reviewRecord(id, action, reviewReason, decisionNotes)
      if (!res.success) {
        setError(res.error || 'Failed to update review')
        setActionLoading('')
        return false
      }
      await refreshDashboard()
      setActionLoading('')
      setSuccessMessage(action === 'approve' ? 'feedback_review_approved' : 'feedback_review_rejected')
      return true
    },
    [refreshDashboard],
  )

  const updatePolicy = useCallback(
    async (payload: Pick<AttendancePolicy, 'punch_mode' | 'allow_late_punch' | 'require_location'>) => {
      setActionLoading('policy')
      const res = await attendanceConsoleService.updatePolicy(payload)
      if (!res.success || !res.data) {
        setError(res.error || 'Failed to update policy')
        setActionLoading('')
        return false
      }
      setPolicy(res.data)
      setActionLoading('')
      setSuccessMessage('feedback_policy_updated')
      return true
    },
    [],
  )

  const exportDailyReport = useCallback(async () => {
    const res = await attendanceConsoleService.exportDailyReport(selectedDate)
    if (!res.success || !res.data) {
      setError(res.error || 'Failed to export report')
      return
    }

    const url = URL.createObjectURL(res.data)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `attendance-daily-${selectedDate}.csv`
    anchor.click()
    URL.revokeObjectURL(url)
  }, [selectedDate])

  const reviewSummary = useMemo(
    () => ({
      pending: reviews.filter((item) => item.review_status === 'pending').length,
      approved: reviews.filter((item) => item.review_status === 'approved').length,
      rejected: reviews.filter((item) => item.review_status === 'rejected').length,
    }),
    [reviews],
  )

  return {
    loading,
    error,
    successMessage,
    actionLoading,
    magicLinks,
    stats,
    policy,
    records,
    reviews,
    snapshots,
    dailyReport,
    monthlyReport,
    selectedDate,
    selectedMonth,
    setSelectedDate,
    setSelectedMonth,
    rotateMagicLink,
    reviewAction,
    updatePolicy,
    exportDailyReport,
    refreshDashboard,
    reviewSummary,
  }
}
