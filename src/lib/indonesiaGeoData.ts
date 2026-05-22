/** Data geo ilustrasi — selaras MapChart Indonesia (provinsi/kota) & filter HRIS. */
export type ProvinceHub = {
  provinsi: string
  kota: string
  pulau: string
  lon: number
  lat: number
}

export const PROVINCE_HUBS: readonly ProvinceHub[] = [
  { provinsi: 'DKI Jakarta', kota: 'Jakarta', pulau: 'Jawa', lon: 106.8456, lat: -6.2088 },
  { provinsi: 'Jawa Barat', kota: 'Bandung', pulau: 'Jawa', lon: 107.6191, lat: -6.9175 },
  { provinsi: 'Jawa Tengah', kota: 'Semarang', pulau: 'Jawa', lon: 110.4203, lat: -6.9932 },
  { provinsi: 'Jawa Timur', kota: 'Surabaya', pulau: 'Jawa', lon: 112.7521, lat: -7.2575 },
  { provinsi: 'Sumatera Utara', kota: 'Medan', pulau: 'Sumatera', lon: 98.6722, lat: 3.5952 },
  { provinsi: 'Sulawesi Selatan', kota: 'Makassar', pulau: 'Sulawesi', lon: 119.4327, lat: -5.1477 },
  { provinsi: 'Kalimantan Timur', kota: 'Balikpapan', pulau: 'Kalimantan', lon: 116.8529, lat: -1.2379 },
  { provinsi: 'Bali', kota: 'Denpasar', pulau: 'Bali & Nusa Tenggara', lon: 115.2126, lat: -8.6705 },
  { provinsi: 'Maluku', kota: 'Ambon', pulau: 'Maluku', lon: 128.181, lat: -3.6954 },
  { provinsi: 'Papua', kota: 'Jayapura', pulau: 'Papua', lon: 140.7181, lat: -2.5916 },
] as const

export const INDONESIA_ISLANDS = [...new Set(PROVINCE_HUBS.map((h) => h.pulau))].sort((a, b) =>
  a.localeCompare(b, 'id'),
)

/** Batas Indonesia (EPSG:4326) — fokus nasional seperti MapChart. */
export const INDONESIA_LON_LAT_EXTENT: [number, number, number, number] = [94.8, -11.2, 141.2, 6.2]

export type GeoMapLevel = 'pulau' | 'provinsi' | 'kota'

export type GeoMapMarker = {
  id: string
  label: string
  level: GeoMapLevel
  pulau: string
  provinsi?: string
  kota?: string
  lon: number
  lat: number
  count: number
}

function avgCoord(hubs: readonly ProvinceHub[]) {
  const n = hubs.length
  return {
    lon: hubs.reduce((s, h) => s + h.lon, 0) / n,
    lat: hubs.reduce((s, h) => s + h.lat, 0) / n,
  }
}

/** Agregasi marker per tingkat (mirip zoom level MapChart: pulau → provinsi → kota). */
export function buildGeoMarkers(
  level: GeoMapLevel,
  countByHub: (hub: ProvinceHub) => number,
): GeoMapMarker[] {
  if (level === 'kota' || level === 'provinsi') {
    return PROVINCE_HUBS.map((h) => ({
      id: level === 'kota' ? `kota:${h.kota}` : `prov:${h.provinsi}`,
      label: level === 'kota' ? h.kota : h.provinsi,
      level,
      pulau: h.pulau,
      provinsi: h.provinsi,
      kota: h.kota,
      lon: h.lon,
      lat: h.lat,
      count: countByHub(h),
    }))
  }

  const byIsland = new Map<string, ProvinceHub[]>()
  for (const h of PROVINCE_HUBS) {
    const list = byIsland.get(h.pulau) ?? []
    list.push(h)
    byIsland.set(h.pulau, list)
  }

  return [...byIsland.entries()].map(([pulau, hubs]) => {
    const { lon, lat } = avgCoord(hubs)
    return {
      id: `pulau:${pulau}`,
      label: pulau,
      level: 'pulau' as const,
      pulau,
      lon,
      lat,
      count: hubs.reduce((s, h) => s + countByHub(h), 0),
    }
  })
}

export function countColor(count: number, max: number, selected: boolean, dimmed: boolean) {
  if (dimmed) return { fill: 'rgba(148, 163, 184, 0.35)', stroke: '#94a3b8', strokeWidth: 1 }
  if (selected) return { fill: 'rgba(29, 111, 214, 0.88)', stroke: '#0c2d6b', strokeWidth: 2.5 }
  if (count <= 0 || max <= 0) return { fill: 'rgba(226, 232, 240, 0.85)', stroke: '#94a3b8', strokeWidth: 1 }
  const t = Math.min(1, count / max)
  const r = Math.round(186 + (3 - 186) * t)
  const g = Math.round(230 + (105 - 230) * t)
  const b = Math.round(253 + (214 - 253) * t)
  return {
    fill: `rgba(${r},${g},${b},${0.55 + t * 0.4})`,
    stroke: t > 0.6 ? '#0c4a6e' : '#0369a1',
    strokeWidth: 1.5,
  }
}

export function markerRadius(count: number, max: number, level: GeoMapLevel) {
  const base = level === 'pulau' ? 14 : level === 'provinsi' ? 11 : 9
  if (max <= 0 || count <= 0) return base * 0.75
  return base + Math.sqrt(count / max) * (level === 'pulau' ? 16 : 12)
}
