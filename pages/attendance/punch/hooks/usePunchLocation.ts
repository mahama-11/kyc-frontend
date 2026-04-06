import { useEffect, useState } from 'react'

type LocationStatus = 'checking' | 'ready' | 'denied' | 'unavailable' | 'timeout' | 'error' | 'unsupported' | 'not_required'

export const usePunchLocation = (t: any, showToast: (msg: string, isError?: boolean) => void) => {
  const [locationState, setLocationState] = useState<{
    status: LocationStatus
    address?: string
    lat?: number
    lng?: number
  }>({ status: 'checking' })

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const lat = position.coords.latitude
          const lng = position.coords.longitude

          try {
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`)
            if (res.ok) {
              const data = await res.json()
              const readableAddress = data.address?.road || data.address?.suburb || data.address?.neighbourhood || data.display_name?.split(',')[0]
              if (readableAddress) {
                setLocationState({ status: 'ready', address: readableAddress, lat, lng })
              } else {
                setLocationState({ status: 'ready', lat, lng })
              }
            } else {
              setLocationState({ status: 'ready', lat, lng })
            }
          } catch {
            setLocationState({ status: 'ready', lat, lng })
          }
        },
        (error) => {
          if (error.code === error.PERMISSION_DENIED) {
            setLocationState({ status: 'denied' })
            showToast(t.attendance.toast_location_denied || 'Location access is required for precise punch-in. Please tap the lock icon in your browser address bar to enable it, then refresh.')
          } else if (error.code === error.POSITION_UNAVAILABLE) {
            setLocationState({ status: 'unavailable' })
            showToast(t.attendance.toast_location_unavailable || 'Your device could not determine its location.')
          } else if (error.code === error.TIMEOUT) {
            setLocationState({ status: 'timeout' })
            showToast(t.attendance.toast_location_timeout || 'Location request timed out. We will try again when you punch in.')
          } else {
            setLocationState({ status: 'error' })
          }
        },
        { enableHighAccuracy: true, timeout: 5000 }
      )
    } else {
      setLocationState({ status: 'unsupported' })
      showToast(t.attendance.toast_geolocation_unsupported || 'Your browser does not support geolocation.')
    }
  }, [showToast, t])

  const getDisplayLocationText = () => {
    switch (locationState.status) {
      case 'checking':
        return t.attendance.status_checking_location || 'Checking location...'
      case 'ready':
        if (locationState.address) return locationState.address
        return `Lat: ${locationState.lat?.toFixed(4)}, Lng: ${locationState.lng?.toFixed(4)}`
      case 'denied':
        return t.attendance.status_location_denied || 'Location access denied'
      case 'unavailable':
        return t.attendance.status_location_unavailable || 'Location unavailable'
      case 'timeout':
        return t.attendance.status_location_timeout || 'Location request timed out'
      case 'error':
        return t.attendance.status_location_error || 'Location error'
      case 'unsupported':
        return t.attendance.status_geolocation_unsupported || 'Geolocation not supported'
      default:
        return 'Unknown location status'
    }
  }

  return {
    locationState,
    isLocationReady: locationState.status !== 'checking',
    getDisplayLocationText,
  }
}
