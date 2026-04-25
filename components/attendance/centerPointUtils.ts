export interface GeoPoint {
  latitude: number
  longitude: number
}

export interface GeoSample extends GeoPoint {
  accuracy_meters?: number
}

export const DEFAULT_CENTER_POINT: GeoPoint = {
  latitude: 13.7563,
  longitude: 100.5018,
}

export const offsetPointByMeters = (point: GeoPoint, northMeters = 0, eastMeters = 0): GeoPoint => {
  const latitude = point.latitude + northMeters / 111320
  const longitude =
    point.longitude + eastMeters / (111320 * Math.max(Math.cos((point.latitude * Math.PI) / 180), 0.000001))

  return {
    latitude,
    longitude,
  }
}

export const computeSuggestedCenter = (samples: GeoSample[]): GeoPoint | null => {
  if (samples.length === 0) {
    return null
  }

  const weighted = samples.reduce<{ latitude: number; longitude: number; weight: number }>(
    (acc, sample) => {
      const weight = sample.accuracy_meters && sample.accuracy_meters > 0 ? 1 / sample.accuracy_meters : 1
      acc.latitude += sample.latitude * weight
      acc.longitude += sample.longitude * weight
      acc.weight += weight
      return acc
    },
    { latitude: 0, longitude: 0, weight: 0 },
  )

  if (weighted.weight === 0) {
    return null
  }

  return {
    latitude: weighted.latitude / weighted.weight,
    longitude: weighted.longitude / weighted.weight,
  }
}
