import React from 'react'
import { AttendanceService } from '../../../../services/attendance/api'

type PunchState = 'init' | 'identity_check' | 'identity_select' | 'ready' | 'fallback' | 'success' | 'loading' | 'liveness' | 'liveness_failed' | 'records'

interface UsePunchSubmissionOptions {
  t: any
  punchConfig: any
  locationStatus: string
  employeeIdNumber: string | null
  punchType: 'in' | 'out'
  videoRef: React.RefObject<HTMLVideoElement | null>
  canvasRef: React.RefObject<HTMLCanvasElement | null>
  showToast: (msg: string, isError?: boolean) => void
  getFriendlyErrorMessage: (err: any, fallbackMsg: string) => string
  setState: (state: PunchState) => void
  setLoadingText: (text: string) => void
  setCapturedImage: (value: string | null) => void
  setIsCameraActive: (value: boolean) => void
}

export const usePunchSubmission = ({
  t,
  punchConfig,
  locationStatus,
  employeeIdNumber,
  punchType,
  videoRef,
  canvasRef,
  showToast,
  getFriendlyErrorMessage,
  setState,
  setLoadingText,
  setCapturedImage,
  setIsCameraActive,
}: UsePunchSubmissionOptions) => {
  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream
      stream.getTracks().forEach((track) => track.stop())
      setIsCameraActive(false)
    }
  }

  const executePunchIn = async (latitude: number, longitude: number, blob: Blob | null, fallbackImageBase64: string | null = null) => {
    try {
      const employeeNo = localStorage.getItem('attendance_employee_no') || ''
      const idNum = employeeIdNumber || localStorage.getItem('attendance_employee_id_number')
      if (!employeeNo && !idNum) throw new Error('Missing employee identity')

      await AttendanceService.punchIn({
        employee_no: employeeNo || undefined,
        id_number: idNum || undefined,
        punch_type: punchType,
        liveness_file: blob || undefined,
        fallback_mode: !!fallbackImageBase64,
        fallback_image: fallbackImageBase64 || undefined,
        latitude,
        longitude,
      })

      setState('success')
      sessionStorage.setItem('punch_fail_count', '0')
    } catch (err: any) {
      if (err.response && err.response.status === 429) {
        showToast(t.attendance.toast_system_busy || 'System is busy. Switched to fast photo punch-in mode.')
        setState('fallback')
        return
      }

      const friendlyMsg = getFriendlyErrorMessage(err, t.attendance.toast_punch_failed || 'Failed to punch in')
      showToast(friendlyMsg)

      if (friendlyMsg.includes('face verification failed') || friendlyMsg.includes('liveness') || err.response?.status === 401) {
        const currentFail = parseInt(sessionStorage.getItem('punch_fail_count') || '0')
        sessionStorage.setItem('punch_fail_count', (currentFail + 1).toString())

        if (currentFail + 1 >= 2) {
          setState('fallback')
          return
        }
      }

      setState('ready')
    }
  }

  const executePunchInWithTask = async (latitude: number, longitude: number, taskId: string) => {
    try {
      const employeeNo = localStorage.getItem('attendance_employee_no') || ''
      const idNum = employeeIdNumber || localStorage.getItem('attendance_employee_id_number')
      if (!employeeNo && !idNum) throw new Error('Missing employee identity')

      await AttendanceService.punchIn({
        employee_no: employeeNo || undefined,
        id_number: idNum || undefined,
        punch_type: punchType,
        liveness_task_id: taskId,
        latitude,
        longitude,
      })

      setState('success')
      sessionStorage.setItem('punch_fail_count', '0')
    } catch (err: any) {
      const friendlyMsg = getFriendlyErrorMessage(err, 'Failed to punch in')
      showToast(friendlyMsg)
      setState('ready')
    }
  }

  const startCamera = async () => {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: 'user',
            frameRate: { ideal: 30, min: 24 },
          },
        })
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          setIsCameraActive(true)
        }
      } catch (err: any) {
        console.error('Camera access denied', err)
        setIsCameraActive(false)

        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          showToast(t.attendance.toast_camera_denied || 'Camera access is blocked. Please tap the lock icon in the address bar to allow camera access.')
        } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
          showToast(t.attendance.toast_no_camera || 'No camera found. A front-facing camera is required.')
        } else {
          showToast((t.attendance.toast_camera_failed || 'Failed to access camera: ') + err.message)
        }
      }
    } else {
      setIsCameraActive(false)
      showToast(t.attendance.toast_camera_unsupported || 'Your browser does not support camera access. Please use a modern browser like Safari or Chrome.')
    }
  }

  const getEffectiveMode = () => {
    if (!punchConfig) return 'photo'
    if (punchConfig.require_location && locationStatus === 'denied') {
      return 'photo'
    }
    return punchConfig.punch_mode || 'photo'
  }

  const handlePunch = async (startHeadlessLiveness: () => Promise<boolean>) => {
    const mode = getEffectiveMode()

    if (punchConfig?.require_location && locationStatus === 'denied') {
      showToast(t.attendance.toast_location_denied || 'Location access is required. Please enable it in your browser settings.')
      return
    }

    if (mode === 'liveness_active' || mode === 'photo') {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: 'user',
            frameRate: { ideal: 30, min: 24 },
          },
        })
        stream.getTracks().forEach((track) => track.stop())
      } catch (err: any) {
        console.error('Camera access denied before starting punch', err)
        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          showToast(t.attendance.toast_camera_denied || 'Camera access is blocked. Please tap the lock icon in the address bar to allow camera access.')
        } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
          showToast(t.attendance.toast_no_camera || 'No camera found. A front-facing camera is required.')
        } else {
          showToast((t.attendance.toast_camera_failed || 'Failed to access camera: ') + err.message)
        }
        return
      }
    }

    setState('liveness')

    if (mode === 'liveness_active') {
      const token = sessionStorage.getItem('attendance_token') || new URLSearchParams(window.location.search).get('token')
      if (!token) {
        showToast('Missing authentication token')
        return
      }
      await startHeadlessLiveness()
    } else {
      setTimeout(startCamera, 100)
    }
  }

  const captureAndSubmitLiveness = () => {
    if (videoRef.current && canvasRef.current) {
      setLoadingText('Verifying location...')
      setState('loading')

      const context = canvasRef.current.getContext('2d')
      canvasRef.current.width = videoRef.current.videoWidth
      canvasRef.current.height = videoRef.current.videoHeight
      context?.drawImage(videoRef.current, 0, 0)

      const base64Image = canvasRef.current.toDataURL('image/jpeg')
      setCapturedImage(base64Image)
      stopCamera()

      canvasRef.current.toBlob((blob) => {
        if (!blob) return

        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            (position) => {
              setLoadingText('Analyzing facial features & submitting...')
              executePunchIn(position.coords.latitude, position.coords.longitude, blob)
            },
            (error) => {
              console.warn('Geolocation failed:', error.message)
              setLoadingText('Analyzing facial features & submitting (No GPS)...')
              executePunchIn(0, 0, blob)
            },
            { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
          )
        } else {
          setLoadingText('Analyzing facial features & submitting (No GPS)...')
          executePunchIn(0, 0, blob)
        }
      }, 'image/jpeg')
    }
  }

  const handleFallbackPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setLoadingText('Processing photo...')
    setCapturedImage(null)
    setState('loading')

    const reader = new FileReader()
    reader.onloadend = async () => {
      const base64Image = reader.result as string
      setCapturedImage(base64Image)

      try {
        const res = await fetch(base64Image)
        const blob = await res.blob()

        setLoadingText('Analyzing facial features...')
        const detectRes = await AttendanceService.checkFaceQuality(blob) as any

        if (!detectRes || !detectRes.has_face) {
          throw new Error(t.attendance.toast_face_not_found || 'No face detected. Please ensure your face is clearly visible.')
        }
        if (detectRes.face_count > 1) {
          throw new Error(t.attendance.toast_multiple_faces || 'Multiple faces detected. Please ensure only one face is in the frame.')
        }

        setLoadingText('Submitting punch record...')
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            (position) => executePunchIn(position.coords.latitude, position.coords.longitude, null, base64Image),
            () => executePunchIn(0, 0, null, base64Image),
            { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
          )
        } else {
          executePunchIn(0, 0, null, base64Image)
        }
      } catch (err: any) {
        console.error('Face quality check failed', err)
        const friendlyMsg = getFriendlyErrorMessage(err, 'Face check failed. Please ensure good lighting and try again.')
        showToast(friendlyMsg)
        setState('fallback')
      }
    }
    reader.readAsDataURL(file)
  }

  return {
    stopCamera,
    startCamera,
    getEffectiveMode,
    handlePunch,
    executePunchInWithTask,
    captureAndSubmitLiveness,
    handleFallbackPhoto,
  }
}
