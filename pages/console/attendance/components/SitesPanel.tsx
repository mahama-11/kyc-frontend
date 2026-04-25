import React from 'react'
import { CenterPointPickerMap } from '../../../../components/attendance/CenterPointPickerMap'
import { DEFAULT_CENTER_POINT, offsetPointByMeters } from '../../../../components/attendance/centerPointUtils'
import { AttendanceSite } from '../types'
import { AttendanceStatusBadge, useAttendanceAdminText } from '../attendanceAdminUi'

interface SitesPanelProps {
  sites: AttendanceSite[]
  onUpdate: (
    id: string,
    payload: Pick<
      AttendanceSite,
      | 'site_code'
      | 'name'
      | 'description'
      | 'address_line_1'
      | 'address_line_2'
      | 'city'
      | 'state'
      | 'country_code'
      | 'postal_code'
      | 'latitude'
      | 'longitude'
      | 'radius_meters'
      | 'timezone'
      | 'status'
    >,
  ) => Promise<boolean>
  onCreate: (
    payload: Pick<
      AttendanceSite,
      | 'site_code'
      | 'name'
      | 'description'
      | 'address_line_1'
      | 'address_line_2'
      | 'city'
      | 'state'
      | 'country_code'
      | 'postal_code'
      | 'latitude'
      | 'longitude'
      | 'radius_meters'
      | 'timezone'
      | 'status'
    >,
  ) => Promise<boolean>
  onGenerateCalibrationLink: (siteId: string) => Promise<{ url: string } | null>
}

export const SitesPanel: React.FC<SitesPanelProps> = ({ sites, onUpdate, onCreate, onGenerateCalibrationLink }) => {
  const { text } = useAttendanceAdminText()
  const [editingId, setEditingId] = React.useState('')
  const [siteCode, setSiteCode] = React.useState('')
  const [name, setName] = React.useState('')
  const [city, setCity] = React.useState('')
  const [radiusMeters, setRadiusMeters] = React.useState('120')
  const [latitude, setLatitude] = React.useState(DEFAULT_CENTER_POINT.latitude)
  const [longitude, setLongitude] = React.useState(DEFAULT_CENTER_POINT.longitude)
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [linkLoadingId, setLinkLoadingId] = React.useState('')
  const [generatedLinks, setGeneratedLinks] = React.useState<Record<string, string>>({})

  const reset = () => {
    setEditingId('')
    setSiteCode('')
    setName('')
    setCity('')
    setRadiusMeters('120')
    setLatitude(DEFAULT_CENTER_POINT.latitude)
    setLongitude(DEFAULT_CENTER_POINT.longitude)
  }

  return (
    <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/50 dark:border-slate-700 dark:bg-slate-900 dark:shadow-black/20">
      <div>
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{text('sites_title')}</h3>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{text('sites_desc')}</p>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
        <input
          value={siteCode}
          onChange={(e) => setSiteCode(e.target.value)}
          placeholder={text('placeholder_site_code')}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20"
        />
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={text('placeholder_site_name')}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20"
        />
        <input
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder={text('placeholder_city')}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20"
        />
        <input
          value={radiusMeters}
          onChange={(e) => setRadiusMeters(e.target.value)}
          placeholder={text('placeholder_radius_meters', 'Radius (m)')}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20"
        />
      </div>

      <CenterPointPickerMap
        center={{ latitude, longitude }}
        radiusMeters={Number(radiusMeters) || 120}
        onChange={(point) => {
          setLatitude(point.latitude)
          setLongitude(point.longitude)
        }}
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          { label: text('btn_adjust_north', 'North +5m'), north: 5, east: 0 },
          { label: text('btn_adjust_south', 'South +5m'), north: -5, east: 0 },
          { label: text('btn_adjust_west', 'West +5m'), north: 0, east: -5 },
          { label: text('btn_adjust_east', 'East +5m'), north: 0, east: 5 },
        ].map((item) => (
          <button
            key={item.label}
            type="button"
            disabled={isSubmitting}
            onClick={() => {
              const adjusted = offsetPointByMeters({ latitude, longitude }, item.north, item.east)
              setLatitude(adjusted.latitude)
              setLongitude(adjusted.longitude)
            }}
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800/60"
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300">
          {text('label_latitude', 'Latitude')}: {latitude.toFixed(6)}
        </div>
        <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300">
          {text('label_longitude', 'Longitude')}: {longitude.toFixed(6)}
        </div>
        <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300">
          {text('label_radius')}: {Number(radiusMeters) || 120}
          {text('metric_radius_suffix')}
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          disabled={isSubmitting}
          onClick={async () => {
            setIsSubmitting(true)
            try {
              const payload = {
                site_code: siteCode,
                name,
                city,
                description: '',
                address_line_1: '',
                address_line_2: '',
                state: '',
                country_code: 'TH',
                postal_code: '',
                latitude,
                longitude,
                radius_meters: Number(radiusMeters) || 120,
                timezone: 'Asia/Bangkok',
                status: 'active' as const,
              }
              const ok = editingId ? await onUpdate(editingId, payload) : await onCreate(payload)
              if (ok) reset()
            } finally {
              setIsSubmitting(false)
            }
          }}
          className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-500/20 transition-all hover:bg-blue-700 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center min-w-[120px] dark:bg-blue-600 dark:hover:bg-blue-500"
        >
          {editingId ? text('btn_save_site') : text('btn_create_site')}
        </button>

        {editingId && (
          <button onClick={reset} className="rounded-xl border border-slate-200 bg-white px-6 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition-all hover:bg-slate-50 active:scale-[0.98] dark:border-slate-700 dark:text-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800">
            {text('btn_cancel')}
          </button>
        )}
      </div>

      <div className="space-y-2">
        {sites.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 px-4 py-6 text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
            {text('empty_sites_hint', 'No sites yet. Create the first punch site above.')}
          </div>
        ) : (
          sites.map((site) => (
            <button
              key={site.id}
              onClick={() => {
                setEditingId(site.id)
                setSiteCode(site.site_code)
                setName(site.name)
                setCity(site.city || '')
                setRadiusMeters(String(site.radius_meters || 120))
                setLatitude(site.latitude || DEFAULT_CENTER_POINT.latitude)
                setLongitude(site.longitude || DEFAULT_CENTER_POINT.longitude)
              }}
              className="w-full rounded-2xl border border-slate-200 bg-white px-5 py-4 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md dark:border-slate-700 dark:bg-slate-900/50 dark:hover:border-slate-600"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="font-medium text-slate-800 dark:text-slate-100">{site.name}</div>
                <AttendanceStatusBadge status={site.status} />
              </div>
              <div className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {site.site_code} · {site.city || text('value_not_available')} · {text('label_radius')} {site.radius_meters}
                {text('metric_radius_suffix')}
              </div>
              <div className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                {site.latitude.toFixed(6)}, {site.longitude.toFixed(6)}
              </div>
              <div className="mt-3 flex flex-wrap gap-3">
                <button
                  type="button"
                  disabled={linkLoadingId === site.id}
                  onClick={async (event) => {
                    event.stopPropagation()
                    setLinkLoadingId(site.id)
                    try {
                      const link = await onGenerateCalibrationLink(site.id)
                      if (link?.url) {
                        setGeneratedLinks((current) => ({
                          ...current,
                          [site.id]: link.url,
                        }))
                      }
                    } finally {
                      setLinkLoadingId('')
                    }
                  }}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800/60"
                >
                  {linkLoadingId === site.id ? text('loading') : text('btn_generate_site_calibration_link', 'Generate calibration H5 link')}
                </button>
                {generatedLinks[site.id] && (
                  <a
                    href={generatedLinks[site.id]}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(event) => event.stopPropagation()}
                    className="truncate text-xs font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                  >
                    {generatedLinks[site.id]}
                  </a>
                )}
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  )
}
