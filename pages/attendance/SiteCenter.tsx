import React from 'react'
import { useI18n } from '../../I18nContext'
import { CenterPointPickerMap } from '../../components/attendance/CenterPointPickerMap'
import { computeSuggestedCenter, DEFAULT_CENTER_POINT, offsetPointByMeters } from '../../components/attendance/centerPointUtils'
import { attendanceManagerService } from '../../services/attendance/manager'
import { AttendanceSiteCalibrationContext } from '../console/attendance/types'

export const AttendanceSiteCenter: React.FC = () => {
  const { t } = useI18n()
  const [context, setContext] = React.useState<AttendanceSiteCalibrationContext | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState('')
  const [submitting, setSubmitting] = React.useState(false)
  const [samples, setSamples] = React.useState<Array<{ latitude: number; longitude: number; accuracy_meters?: number; captured_at?: string }>>([])
  const [operatorName, setOperatorName] = React.useState('')
  const [suggestedRadius, setSuggestedRadius] = React.useState('120')
  const [centerPoint, setCenterPoint] = React.useState(DEFAULT_CENTER_POINT)
  const [successMessage, setSuccessMessage] = React.useState('')

  React.useEffect(() => {
    const token = new URLSearchParams(window.location.search).get('token')
    if (token) {
      sessionStorage.setItem('attendance_site_center_token', token)
    }
  }, [])

  React.useEffect(() => {
    let active = true
    const load = async () => {
      setLoading(true)
      setError('')
      try {
        const nextContext = await attendanceManagerService.getSiteContext()
        if (!active) {
          return
        }
        setContext(nextContext)
        setSuggestedRadius(String(nextContext.site.radius_meters || 120))
        if (nextContext.site.latitude || nextContext.site.longitude) {
          setCenterPoint({
            latitude: nextContext.site.latitude || DEFAULT_CENTER_POINT.latitude,
            longitude: nextContext.site.longitude || DEFAULT_CENTER_POINT.longitude,
          })
        }
      } catch (loadError) {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : 'Failed to load site calibration context')
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }
    void load()
    return () => {
      active = false
    }
  }, [])

  const collectCurrentLocation = React.useCallback(() => {
    setError('')
    setSuccessMessage('')
    if (!navigator.geolocation) {
      setError(t.attendance.toast_geolocation_unsupported || 'Geolocation is not supported on this device.')
      return
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const nextSample = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy_meters: position.coords.accuracy,
          captured_at: new Date().toISOString(),
        }
        setSamples((current) => {
          const nextSamples = [...current, nextSample]
          const suggested = computeSuggestedCenter(nextSamples)
          if (suggested) {
            setCenterPoint(suggested)
          } else {
            setCenterPoint({
              latitude: nextSample.latitude,
              longitude: nextSample.longitude,
            })
          }
          return nextSamples
        })
      },
      (geoError) => {
        setError(geoError.message || 'Failed to collect current location')
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 },
    )
  }, [t.attendance.toast_geolocation_unsupported])

  const averageAccuracy = React.useMemo(() => {
    if (samples.length === 0) {
      return 0
    }
    return samples.reduce((sum, sample) => sum + (sample.accuracy_meters || 0), 0) / samples.length
  }, [samples])

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center px-6 text-sm text-slate-500">{t.attendance.loading_processing || 'Loading...'}</div>
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8">
      <div className="mx-auto max-w-md space-y-6">
        <div className="rounded-3xl bg-slate-900 px-6 py-7 text-white shadow-xl">
          <div className="text-xs font-semibold uppercase tracking-[0.24em] text-blue-300">{t.attendance.site_center_kicker || 'Site calibration'}</div>
          <h1 className="mt-3 text-2xl font-bold">{t.attendance.site_center_title || 'Capture the punch center point'}</h1>
          <p className="mt-2 text-sm text-slate-300">{t.attendance.site_center_desc || 'Use map selection and onsite GPS sampling to submit a more accurate punch center for manager review.'}</p>
        </div>

        {error && <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">{error}</div>}
        {successMessage && <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-600">{successMessage}</div>}

        {context && (
          <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <div>
              <div className="text-lg font-semibold text-slate-900 dark:text-slate-100">{context.site.name}</div>
              <div className="mt-1 text-sm text-slate-500 dark:text-slate-400">{context.site.site_code}</div>
            </div>

            <input
              value={operatorName}
              onChange={(event) => setOperatorName(event.target.value)}
              placeholder={t.attendance.site_center_operator_placeholder || 'Your name or store role'}
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-300 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20"
            />

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={collectCurrentLocation}
                className="rounded-2xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
              >
                {t.attendance.site_center_collect_button || 'Collect current location'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSamples([])
                  setCenterPoint({
                    latitude: context.site.latitude || DEFAULT_CENTER_POINT.latitude,
                    longitude: context.site.longitude || DEFAULT_CENTER_POINT.longitude,
                  })
                }}
                className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800/60"
              >
                {t.attendance.site_center_reset_samples || 'Reset samples'}
              </button>
            </div>

            <CenterPointPickerMap
              center={centerPoint}
              radiusMeters={Number(suggestedRadius) || context.site.radius_meters || 120}
              onChange={setCenterPoint}
              heightClassName="h-72"
            />

            <div className="grid grid-cols-2 gap-3">
              {[
                { label: t.attendance.site_center_adjust_north || 'North +5m', north: 5, east: 0 },
                { label: t.attendance.site_center_adjust_south || 'South +5m', north: -5, east: 0 },
                { label: t.attendance.site_center_adjust_west || 'West +5m', north: 0, east: -5 },
                { label: t.attendance.site_center_adjust_east || 'East +5m', north: 0, east: 5 },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setCenterPoint((current) => offsetPointByMeters(current, item.north, item.east))}
                  className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800/60"
                >
                  {item.label}
                </button>
              ))}
            </div>

            <input
              value={suggestedRadius}
              onChange={(event) => setSuggestedRadius(event.target.value)}
              placeholder={t.attendance.site_center_radius_placeholder || 'Suggested radius in meters'}
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-300 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20"
            />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-600 dark:bg-slate-950 dark:text-slate-300">
                {t.attendance.site_center_latitude || 'Latitude'}: {centerPoint.latitude.toFixed(6)}
              </div>
              <div className="rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-600 dark:bg-slate-950 dark:text-slate-300">
                {t.attendance.site_center_longitude || 'Longitude'}: {centerPoint.longitude.toFixed(6)}
              </div>
              <div className="rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-600 dark:bg-slate-950 dark:text-slate-300">
                {t.attendance.site_center_accuracy || 'Avg accuracy'}: {Math.round(averageAccuracy || 0)}m
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-600 dark:border-slate-700 dark:text-slate-300">
              {(t.attendance.site_center_samples || 'Collected samples')}: {samples.length}
            </div>

            <button
              type="button"
              disabled={submitting}
              onClick={async () => {
                setSubmitting(true)
                setError('')
                setSuccessMessage('')
                try {
                  await attendanceManagerService.createCenterPointSubmission({
                    candidate_latitude: centerPoint.latitude,
                    candidate_longitude: centerPoint.longitude,
                    accuracy_meters: averageAccuracy || 0,
                    suggested_radius_meters: Number(suggestedRadius) || context.site.radius_meters || 120,
                    sample_count: samples.length || 1,
                    submitted_by_label: operatorName.trim(),
                    samples,
                  })
                  setSuccessMessage(t.attendance.site_center_submit_success || 'Calibration submitted for approval.')
                } catch (submitError) {
                  setError(submitError instanceof Error ? submitError.message : 'Failed to submit calibration')
                } finally {
                  setSubmitting(false)
                }
              }}
              className="w-full rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? t.attendance.loading_processing || 'Submitting...' : t.attendance.site_center_submit_button || 'Submit for approval'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
