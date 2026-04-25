import React from 'react'
import L, { Circle as LeafletCircle, Map as LeafletMap, Marker as LeafletMarker } from 'leaflet'
import 'leaflet/dist/leaflet.css'
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'
import { DEFAULT_CENTER_POINT, GeoPoint } from './centerPointUtils'

L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
})

interface CenterPointPickerMapProps {
  center?: GeoPoint | null
  radiusMeters: number
  editable?: boolean
  heightClassName?: string
  onChange?: (point: GeoPoint) => void
}

export const CenterPointPickerMap: React.FC<CenterPointPickerMapProps> = ({
  center,
  radiusMeters,
  editable = true,
  heightClassName = 'h-80',
  onChange,
}) => {
  const containerRef = React.useRef<HTMLDivElement | null>(null)
  const mapRef = React.useRef<LeafletMap | null>(null)
  const markerRef = React.useRef<LeafletMarker | null>(null)
  const circleRef = React.useRef<LeafletCircle | null>(null)
  const onChangeRef = React.useRef(onChange)
  const [searchQuery, setSearchQuery] = React.useState('')
  const [searchError, setSearchError] = React.useState('')
  const [searching, setSearching] = React.useState(false)
  const effectiveCenter = center || DEFAULT_CENTER_POINT

  React.useEffect(() => {
    onChangeRef.current = onChange
  }, [onChange])

  React.useEffect(() => {
    if (!containerRef.current || mapRef.current) {
      return
    }
    const map = L.map(containerRef.current).setView([effectiveCenter.latitude, effectiveCenter.longitude], 16)
    mapRef.current = map

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map)

    const marker = L.marker([effectiveCenter.latitude, effectiveCenter.longitude], {
      draggable: editable,
    }).addTo(map)
    markerRef.current = marker

    const circle = L.circle([effectiveCenter.latitude, effectiveCenter.longitude], {
      radius: Math.max(radiusMeters || 100, 10),
      color: '#2563eb',
      fillOpacity: 0.12,
    }).addTo(map)
    circleRef.current = circle

    if (editable) {
      map.on('click', (event: L.LeafletMouseEvent) => {
        onChangeRef.current?.({
          latitude: event.latlng.lat,
          longitude: event.latlng.lng,
        })
      })

      marker.on('dragend', () => {
        const latLng = marker.getLatLng()
        onChangeRef.current?.({
          latitude: latLng.lat,
          longitude: latLng.lng,
        })
      })
    }

    return () => {
      map.remove()
      mapRef.current = null
      markerRef.current = null
      circleRef.current = null
    }
  }, [editable])

  React.useEffect(() => {
    const map = mapRef.current
    const marker = markerRef.current
    const circle = circleRef.current
    if (!map || !marker || !circle) {
      return
    }
    const nextLatLng: L.LatLngExpression = [effectiveCenter.latitude, effectiveCenter.longitude]
    map.setView(nextLatLng, map.getZoom())
    marker.setLatLng(nextLatLng)
    circle.setLatLng(nextLatLng)
    circle.setRadius(Math.max(radiusMeters || 100, 10))
  }, [effectiveCenter, radiusMeters])

  const handleSearch = React.useCallback(async () => {
    const query = searchQuery.trim()
    if (!query) {
      return
    }
    setSearching(true)
    setSearchError('')
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`, {
        headers: {
          Accept: 'application/json',
        },
      })
      if (!response.ok) {
        throw new Error('search_failed')
      }
      const results = (await response.json()) as Array<{ lat: string; lon: string }>
      if (!results[0]) {
        throw new Error('empty_result')
      }
      onChange?.({
        latitude: Number(results[0].lat),
        longitude: Number(results[0].lon),
      })
    } catch (error) {
      setSearchError(error instanceof Error && error.message === 'empty_result' ? 'No matching location found' : 'Map search failed')
    } finally {
      setSearching(false)
    }
  }, [onChange, searchQuery])

  return (
    <div className="space-y-3">
      {editable && (
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search address or landmark"
            className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-blue-300 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20"
          />
          <button
            type="button"
            onClick={() => {
              void handleSearch()
            }}
            disabled={searching}
            className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
          >
            {searching ? 'Searching...' : 'Search map'}
          </button>
        </div>
      )}
      {searchError && <div className="text-xs text-rose-500">{searchError}</div>}
      <div ref={containerRef} className={`overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700 ${heightClassName}`} />
    </div>
  )
}
