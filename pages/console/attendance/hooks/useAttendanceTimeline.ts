import { useCallback, useState } from 'react'
import { attendanceConsoleService } from '../../../../services/attendance/console'
import { AttendanceEmployeeTimeline } from '../types'

export const useAttendanceTimeline = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [timeline, setTimeline] = useState<AttendanceEmployeeTimeline | null>(null)
  const [employeeId, setEmployeeId] = useState('')

  const loadTimeline = useCallback(async (nextEmployeeId: string) => {
    if (!nextEmployeeId) {
      return
    }
    setLoading(true)
    setError('')
    setEmployeeId(nextEmployeeId)
    const res = await attendanceConsoleService.getTimeline(nextEmployeeId)
    if (res.success && res.data) {
      setTimeline(res.data)
    } else {
      setError(res.error || 'Failed to load employee timeline')
    }
    setLoading(false)
  }, [])

  return {
    loading,
    error,
    timeline,
    employeeId,
    loadTimeline,
  }
}
