import { useEffect, useRef, useState } from 'react'
import { AttendanceService } from '../../../../services/attendance/api'

type LivenessInnerState = 'idle' | 'starting' | 'recording' | 'uploading' | 'verifying' | 'success' | 'error'

interface UseHeadlessLivenessOptions {
  videoRef: React.RefObject<HTMLVideoElement | null>
  punchConfig: any
  t: any
  showToast: (msg: string, isError?: boolean) => void
  getFriendlyErrorMessage: (err: any, fallbackMsg: string) => string
  stopCamera: () => void
  onLivenessPunch: (taskId: string) => void
  onLivenessFail: () => void
}

export const useHeadlessLiveness = ({
  videoRef,
  punchConfig,
  t,
  showToast,
  getFriendlyErrorMessage,
  stopCamera,
  onLivenessPunch,
  onLivenessFail,
}: UseHeadlessLivenessOptions) => {
  const [livenessState, setLivenessState] = useState<LivenessInnerState>('idle')
  const [livenessActions, setLivenessActions] = useState<string[]>([])
  const [currentActionIndex, setCurrentActionIndex] = useState(0)
  const [countdown, setCountdown] = useState(3)
  const [smoothProgress, setSmoothProgress] = useState(0)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const recordedChunksRef = useRef<Blob[]>([])
  const actionTimerRef = useRef<NodeJS.Timeout | null>(null)
  const countdownTimerRef = useRef<NodeJS.Timeout | null>(null)

  const handleLivenessFail = () => {
    stopCamera()
    const currentFail = parseInt(sessionStorage.getItem('punch_fail_count') || '0')
    sessionStorage.setItem('punch_fail_count', (currentFail + 1).toString())
    onLivenessFail()
  }

  const uploadLivenessVideo = async (blob: Blob, sid: string) => {
    setLivenessState('uploading')
    try {
      await AttendanceService.uploadActionLivenessVideo(sid, blob)
      setLivenessState('verifying')

      let attempts = 0
      const maxAttempts = 30

      const poll = async (): Promise<boolean> => {
        try {
          const res = await AttendanceService.verifyActionLiveness(sid)
          if (res && (res.status === 'succeeded' || res.status === 'failed')) {
            return res.details?.action_verify?.passed === true
          }
        } catch (e) {
          console.warn('Polling error (will retry):', e)
        }

        attempts++
        if (attempts >= maxAttempts) {
          throw new Error('Verification timeout')
        }

        await new Promise((r) => setTimeout(r, 1000))
        return poll()
      }

      const isSuccess = await poll()
      stopCamera()

      if (isSuccess) {
        setLivenessState('success')
        onLivenessPunch(sid)
      } else {
        throw new Error(t.attendance.toast_liveness_failed || 'Liveness check failed')
      }
    } catch (err: any) {
      console.error(err)
      const friendlyMsg = getFriendlyErrorMessage(err, t.attendance.toast_upload_failed || 'Upload failed')
      showToast(`${t.attendance.toast_upload_failed || 'Upload failed: '}${friendlyMsg}`)
      handleLivenessFail()
    }
  }

  const startRecording = (stream: MediaStream, sid: string, actionsCount: number) => {
    try {
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm'
      const recorder = new MediaRecorder(stream, { mimeType })
      mediaRecorderRef.current = recorder

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) recordedChunksRef.current.push(e.data)
      }

      recorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: mimeType })
        uploadLivenessVideo(blob, sid)
      }

      recorder.start(200)

      let durationSec = 2
      if (punchConfig?.liveness_action_duration) {
        durationSec = punchConfig.liveness_action_duration
      } else {
        try {
          const savedConfig = localStorage.getItem('attendance_punch_config')
          if (savedConfig) {
            const parsed = JSON.parse(savedConfig)
            if (parsed.liveness_action_duration) durationSec = parsed.liveness_action_duration
          }
        } catch {
        }
      }

      const durationMs = durationSec * 1000
      const totalDuration = actionsCount * durationMs
      let elapsedTime = 0

      setSmoothProgress(0)
      setCurrentActionIndex(0)

      actionTimerRef.current = setInterval(() => {
        elapsedTime += 100
        const progressPercent = Math.min((elapsedTime / totalDuration) * 100, 100)
        setSmoothProgress(progressPercent)

        const newIdx = Math.floor(elapsedTime / durationMs)
        if (newIdx < actionsCount) {
          setCurrentActionIndex(newIdx)
        }

        if (elapsedTime >= totalDuration) {
          if (actionTimerRef.current) clearInterval(actionTimerRef.current)
          if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
            setSmoothProgress(100)
            mediaRecorderRef.current.stop()
          }
        }
      }, 100)
    } catch (e) {
      console.error(e)
      showToast(t.attendance.toast_start_recording_failed || 'Failed to start recording')
      handleLivenessFail()
    }
  }

  const startHeadlessLiveness = async () => {
    setLivenessState('starting')
    setLivenessActions([])
    setCurrentActionIndex(0)
    setCountdown(3)
    recordedChunksRef.current = []

    let stream: MediaStream
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          frameRate: { ideal: 30, min: 24 },
        },
      })
      if (videoRef.current) {
        videoRef.current.srcObject = stream
      }
    } catch (err: any) {
      console.error('Camera access failed to initialize', err)
      showToast(t.attendance.toast_camera_denied || 'Camera access is blocked.')
      return false
    }

    try {
      const response = await AttendanceService.createActionLivenessSession()
      if (!response?.session_id) throw new Error('Failed to start session')

      setLivenessActions(response.actions || [])
      setLivenessState('recording')
      let currentCount = 3
      countdownTimerRef.current = setInterval(() => {
        currentCount -= 1
        setCountdown(currentCount)
        if (currentCount <= 0) {
          if (countdownTimerRef.current) clearInterval(countdownTimerRef.current)
          startRecording(stream, response.session_id, response.actions?.length || 0)
        }
      }, 1000)

      return true
    } catch (err: any) {
      console.error(err)
      const friendlyMsg = getFriendlyErrorMessage(err, t.attendance.toast_liveness_error || 'Liveness error')
      showToast(`${t.attendance.toast_liveness_error || 'Liveness error: '}${friendlyMsg}`)
      setLivenessState('error')
      handleLivenessFail()
      return false
    }
  }

  useEffect(() => {
    return () => {
      if (countdownTimerRef.current) clearInterval(countdownTimerRef.current)
      if (actionTimerRef.current) clearInterval(actionTimerRef.current)
    }
  }, [])

  return {
    livenessState,
    livenessActions,
    currentActionIndex,
    countdown,
    smoothProgress,
    startHeadlessLiveness,
  }
}
