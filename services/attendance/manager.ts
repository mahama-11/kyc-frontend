import { CONFIG } from '../config'
import { AttendanceSiteCalibrationContext } from '../../pages/console/attendance/types'

const getManagerToken = () => sessionStorage.getItem('attendance_site_center_token') || ''

const managerFetch = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const response = await fetch(`${CONFIG.API_BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getManagerToken()}`,
      ...(init?.headers || {}),
    },
  })

  const json = (await response.json()) as { code: number; message?: string; data?: T }
  if (!response.ok || json.code !== 0) {
    throw new Error(json.message || 'Request failed')
  }

  return json.data as T
}

export const attendanceManagerService = {
  getSiteContext() {
    return managerFetch<AttendanceSiteCalibrationContext>('/attendance/manager/site-context')
  },

  createCenterPointSubmission(payload: {
    candidate_latitude: number
    candidate_longitude: number
    accuracy_meters: number
    suggested_radius_meters: number
    sample_count: number
    submitted_by_label?: string
    samples: Array<{
      latitude: number
      longitude: number
      accuracy_meters?: number
      captured_at?: string
    }>
  }) {
    return managerFetch('/attendance/manager/center-point-submissions', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },
}
