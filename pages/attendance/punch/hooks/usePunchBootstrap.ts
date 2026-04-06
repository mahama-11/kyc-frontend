import { useEffect, useState } from 'react'
import { AttendanceService } from '../../../../services/attendance/api'

type PunchState = 'init' | 'identity_check' | 'identity_select' | 'ready' | 'fallback' | 'success' | 'loading' | 'liveness' | 'liveness_failed' | 'records'

export const usePunchBootstrap = (
  setState: (state: PunchState) => void
) => {
  const [punchConfig, setPunchConfig] = useState<any>(null)
  const [cachedName, setCachedName] = useState<string | null>(null)
  const [employeeIdNumber, setEmployeeIdNumber] = useState<string | null>(null)

  useEffect(() => {
    const token = new URLSearchParams(window.location.search).get('token')
    if (token) {
      sessionStorage.setItem('attendance_token', token)
    }
  }, [])

  useEffect(() => {
    const initConfig = async () => {
      try {
        const config = await AttendanceService.getPunchConfig() as any
        setPunchConfig(config)
        localStorage.setItem('attendance_punch_config', JSON.stringify(config))
      } catch (err) {
        console.error('Failed to fetch punch config', err)
        setPunchConfig({ punch_mode: 'liveness_active' })
      }

      const savedName = localStorage.getItem('attendance_employee_name')
      const savedId = localStorage.getItem('attendance_employee_id_number')
      const savedNo = localStorage.getItem('attendance_employee_no')

      if (savedName && savedNo) {
        setCachedName(savedName)
        setEmployeeIdNumber(savedId)
        setState('ready')
      } else {
        if (savedId && !savedNo) {
          localStorage.removeItem('attendance_employee_id_number')
        }
        setState('identity_check')
      }
    }

    initConfig()
  }, [setState])

  return {
    punchConfig,
    cachedName,
    setCachedName,
    employeeIdNumber,
    setEmployeeIdNumber,
  }
}
