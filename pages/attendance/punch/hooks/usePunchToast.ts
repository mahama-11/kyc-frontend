import { useCallback, useEffect, useRef, useState } from 'react'

export const usePunchToast = () => {
  const [toastState, setToastState] = useState({ text: '', isError: true })
  const toastTimerRef = useRef<NodeJS.Timeout | null>(null)

  const showToast = useCallback((msg: string, isError: boolean = true) => {
    setToastState({ text: msg, isError })
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current)
    }
    toastTimerRef.current = setTimeout(() => {
      setToastState({ text: '', isError: false })
    }, 5000)
  }, [])

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current)
      }
    }
  }, [])

  return { toastState, showToast }
}
