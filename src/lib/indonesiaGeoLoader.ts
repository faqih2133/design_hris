import { feature as topoFeature } from 'topojson-client'
import type { FeatureCollection, Geometry } from 'geojson'
import type { Topology } from 'topojson-specification'
import { PROVINCE_HUBS } from './indonesiaGeoData'

/** Properti asli layer kab/kota (GADM / Indonesia-topojson). */
export type KabTopoProps = {
  ID_0: number
  ISO: string
  NAME_0: string
  ID_1: number
  NAME_1: string
  ID_2: number
  NAME_2: string
  VARNAME_2: string | null
  NL_NAME_2: string | null
  HASC_2: string | null
  CC_2: string | null
  TYPE_2: string
  ENGTYPE_2: string
  VALIDFR_2: string
  VALIDTO_2: string
  REMARKS_2: string | null
}

export type ProvTopoProps = {
  provinsi: string
}

/** Metadata wilayah setelah diselaraskan dengan sumber + filter HRIS. */
export type EnrichedGeoProps = {
  geoId: string
  level: 'kab' | 'prov'
  /** Nama utama (NAME_2 atau provinsi). */
  label: string
  /** Baris kedua: jenis administrasi · provinsi sumber. */
  subtitle: string
  sourceName1: string
  sourceName2: string | null
  sourceType2: string | null
  sourceEngType2: string | null
  sourceHasc: string | null
  sourceId2: number | null
  /** Nama provinsi kanonik (selaras topo provinsi ghapsara). */
  canonicalProvinsi: string
  /** Nama provinsi untuk filter HRIS (mis. DKI Jakarta). */
  hrisProvinsi: string
  /** Label kota/kab untuk cityPicks. */
  filterKota: string | null
  pulau: string
  /** Ada hub data demo HRIS (10 kota). */
  hasDemoHub: boolean
}

export type WilayahCatalog = {
  pulau: string[]
  provinsi: { label: string; hris: string; source: string; pulau: string }[]
  kota: { label: string; provinsi: string; pulau: string; sourceName2: string; adminType: string }[]
}

/** NAME_1 di layer kab kadang berbeda ejaan dari topo provinsi. */
const KAB_NAME1_TO_CANONICAL_PROV: Record<string, string> = {
  'Jakarta Raya': 'Jakarta',
  'Bangka-Belitung': 'Kepulauan Bangka Belitung',
  'Irian Jaya Barat': 'Papua Barat',
}

/** Provinsi kanonik (topo) → pulau HRIS. */
const PROVINCE_TO_ISLAND: Record<string, string> = {
  Aceh: 'Sumatera',
  'Sumatera Utara': 'Sumatera',
  'Sumatera Barat': 'Sumatera',
  Riau: 'Sumatera',
  'Kepulauan Riau': 'Sumatera',
  Jambi: 'Sumatera',
  'Sumatera Selatan': 'Sumatera',
  Bengkulu: 'Sumatera',
  'Kepulauan Bangka Belitung': 'Sumatera',
  Lampung: 'Sumatera',
  Jakarta: 'Jawa',
  'Jawa Barat': 'Jawa',
  'Jawa Tengah': 'Jawa',
  Yogyakarta: 'Jawa',
  'Jawa Timur': 'Jawa',
  Banten: 'Jawa',
  'Kalimantan Barat': 'Kalimantan',
  'Kalimantan Tengah': 'Kalimantan',
  'Kalimantan Selatan': 'Kalimantan',
  'Kalimantan Timur': 'Kalimantan',
  'Kalimantan Utara': 'Kalimantan',
  Bali: 'Bali & Nusa Tenggara',
  'Nusa Tenggara Barat': 'Bali & Nusa Tenggara',
  'Nusa Tenggara Timur': 'Bali & Nusa Tenggara',
  'Sulawesi Utara': 'Sulawesi',
  'Sulawesi Tengah': 'Sulawesi',
  'Sulawesi Selatan': 'Sulawesi',
  'Sulawesi Tenggara': 'Sulawesi',
  Gorontalo: 'Sulawesi',
  'Sulawesi Barat': 'Sulawesi',
  Maluku: 'Maluku',
  'Maluku Utara': 'Maluku',
  Papua: 'Papua',
  'Papua Barat': 'Papua',
}

/** Provinsi HRIS demo → kanonik topo. */
const HRIS_TO_CANONICAL_PROV: Record<string, string> = {
  'DKI Jakarta': 'Jakarta',
}

const DEMO_HUB_KEYS = new Set(PROVINCE_HUBS.map((h) => `${h.provinsi}|${h.kota}`))

export function normWilayah(s: string) {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/^(kota|kabupaten|kab\.?|kotamadya)\s+/i, '')
    .replace(/\s+/g, ' ')
    .trim()
}

export function canonicalProvFromKabName1(name1: string): string {
  return KAB_NAME1_TO_CANONICAL_PROV[name1] ?? name1
}

export function toHrisProvince(canonical: string): string {
  for (const [hris, canon] of Object.entries(HRIS_TO_CANONICAL_PROV)) {
    if (canon === canonical) return hris
  }
  if (canonical === 'Jakarta') return 'DKI Jakarta'
  return canonical
}

export function pulauForProvince(canonicalProvinsi: string) {
  return PROVINCE_TO_ISLAND[canonicalProvinsi] ?? 'Lainnya'
}

/** Label kota untuk filter: utamakan nama singkat dari NAME_2. */
export function kotaFilterLabel(name2: string, type2: string): string {
  let label = name2.trim()
  if (/kotamadya|kota/i.test(type2) || /^kota\s+/i.test(label)) {
    label = label.replace(/^Kota\s+/i, '').trim()
  }
  return label
}

function adminLabel(type2: string, engType2: string) {
  if (/kotamadya/i.test(type2)) return 'Kota'
  if (/kabupaten/i.test(type2)) return 'Kabupaten'
  return engType2 || type2
}

export function enrichKabFeature(props: KabTopoProps, id: string): EnrichedGeoProps {
  const canonicalProvinsi = canonicalProvFromKabName1(props.NAME_1)
  const hrisProvinsi = toHrisProvince(canonicalProvinsi)
  const filterKota = kotaFilterLabel(props.NAME_2, props.TYPE_2)
  const pulau = pulauForProvince(canonicalProvinsi)
  const hasDemoHub = DEMO_HUB_KEYS.has(`${hrisProvinsi}|${filterKota}`)
  const jenis = adminLabel(props.TYPE_2, props.ENGTYPE_2)

  return {
    geoId: id,
    level: 'kab',
    label: props.NAME_2,
    subtitle: `${jenis} · ${props.NAME_1}`,
    sourceName1: props.NAME_1,
    sourceName2: props.NAME_2,
    sourceType2: props.TYPE_2,
    sourceEngType2: props.ENGTYPE_2,
    sourceHasc: props.HASC_2,
    sourceId2: props.ID_2,
    canonicalProvinsi,
    hrisProvinsi,
    filterKota,
    pulau,
    hasDemoHub,
  }
}

export function enrichProvFeature(props: ProvTopoProps, id: string): EnrichedGeoProps {
  const canonicalProvinsi = props.provinsi
  const hrisProvinsi = toHrisProvince(canonicalProvinsi)
  const pulau = pulauForProvince(canonicalProvinsi)
  const hub = PROVINCE_HUBS.find((h) => h.provinsi === hrisProvinsi)

  return {
    geoId: id,
    level: 'prov',
    label: props.provinsi,
    subtitle: `Provinsi · ${pulau}`,
    sourceName1: props.provinsi,
    sourceName2: null,
    sourceType2: 'Provinsi',
    sourceEngType2: 'Province',
    sourceHasc: null,
    sourceId2: null,
    canonicalProvinsi,
    hrisProvinsi,
    filterKota: hub?.kota ?? null,
    pulau,
    hasDemoHub: !!hub,
  }
}

/** Cocokkan pegawai ke wilayah kab/kota menurut nama sumber. */
export function employeeMatchesKab(
  emp: { provinsi: string; kota: string; pulau: string },
  geo: EnrichedGeoProps,
) {
  const provMatch =
    emp.provinsi === geo.hrisProvinsi ||
    emp.provinsi === geo.canonicalProvinsi ||
    normWilayah(emp.provinsi) === normWilayah(geo.hrisProvinsi)
  if (!provMatch && geo.filterKota) {
    const ek = normWilayah(emp.kota)
    const fk = normWilayah(geo.filterKota)
    const sn = normWilayah(geo.sourceName2 ?? '')
    if (ek === fk || sn.includes(ek) || ek.includes(fk)) {
      return emp.pulau === geo.pulau
    }
    return false
  }
  if (!geo.filterKota) return provMatch
  const ek = normWilayah(emp.kota)
  const fk = normWilayah(geo.filterKota)
  const sn = normWilayah(geo.sourceName2 ?? '')
  return provMatch && (ek === fk || sn === ek || sn.includes(ek) || ek.includes(fk))
}

export function employeeMatchesProv(
  emp: { provinsi: string; pulau: string },
  geo: EnrichedGeoProps,
) {
  return (
    emp.provinsi === geo.hrisProvinsi ||
    emp.provinsi === geo.canonicalProvinsi ||
    normWilayah(emp.provinsi) === normWilayah(geo.hrisProvinsi)
  )
}

let kabCache: FeatureCollection<Geometry> | null = null
let provCache: FeatureCollection<Geometry> | null = null
let catalogCache: WilayahCatalog | null = null

function buildCatalog(kab: FeatureCollection<Geometry>, prov: FeatureCollection<Geometry>): WilayahCatalog {
  const pulauSet = new Set<string>()
  const provMap = new Map<string, WilayahCatalog['provinsi'][0]>()
  const kotaList: WilayahCatalog['kota'] = []

  for (const f of prov.features) {
    const p = f.properties as EnrichedGeoProps
    pulauSet.add(p.pulau)
    provMap.set(p.hrisProvinsi, {
      label: p.canonicalProvinsi,
      hris: p.hrisProvinsi,
      source: p.sourceName1,
      pulau: p.pulau,
    })
  }

  for (const f of kab.features) {
    const p = f.properties as EnrichedGeoProps
    pulauSet.add(p.pulau)
    if (!provMap.has(p.hrisProvinsi)) {
      provMap.set(p.hrisProvinsi, {
        label: p.canonicalProvinsi,
        hris: p.hrisProvinsi,
        source: p.sourceName1,
        pulau: p.pulau,
      })
    }
    kotaList.push({
      label: p.filterKota ?? p.label,
      provinsi: p.hrisProvinsi,
      pulau: p.pulau,
      sourceName2: p.sourceName2 ?? p.label,
      adminType: adminLabel(p.sourceType2 ?? '', p.sourceEngType2 ?? ''),
    })
  }

  kotaList.sort((a, b) => a.label.localeCompare(b.label, 'id'))
  const provinsi = [...provMap.values()].sort((a, b) => a.label.localeCompare(b.label, 'id'))

  return {
    pulau: [...pulauSet].sort((a, b) => a.localeCompare(b, 'id')),
    provinsi,
    kota: kotaList,
  }
}

export async function loadKabupatenGeoJson(): Promise<FeatureCollection<Geometry>> {
  if (kabCache) return kabCache
  const res = await fetch('/geo/indonesia-kabupaten.topo.json')
  if (!res.ok) throw new Error('Gagal memuat peta kabupaten/kota')
  const topology = (await res.json()) as Topology
  const objectKey = Object.keys(topology.objects)[0]!
  const collection = topoFeature(topology, topology.objects[objectKey]!) as FeatureCollection<Geometry>
  kabCache = {
    type: 'FeatureCollection',
    features: collection.features.map((f, i) => {
      const raw = f.properties as KabTopoProps
      return { ...f, properties: enrichKabFeature(raw, `kab-${raw.ID_2 ?? i}`) }
    }),
  }
  return kabCache
}

export async function loadProvincesGeoJson(): Promise<FeatureCollection<Geometry>> {
  if (provCache) return provCache
  const res = await fetch('/geo/indonesia-provinces.topo.json')
  if (!res.ok) throw new Error('Gagal memuat peta provinsi')
  const topology = (await res.json()) as Topology
  const collection = topoFeature(topology, topology.objects.provinces!) as FeatureCollection<Geometry>
  provCache = {
    type: 'FeatureCollection',
    features: collection.features.map((f, i) => {
      const raw = f.properties as ProvTopoProps
      return { ...f, properties: enrichProvFeature(raw, `prov-${i}`) }
    }),
  }
  return provCache
}

/** Katalog lengkap wilayah dari sumber (392 kab/kota + 34 provinsi). */
export async function loadWilayahCatalog(): Promise<WilayahCatalog> {
  if (catalogCache) return catalogCache
  const [kab, prov] = await Promise.all([loadKabupatenGeoJson(), loadProvincesGeoJson()])
  catalogCache = buildCatalog(kab, prov)
  return catalogCache
}

/** Ringkasan teks dari sumber untuk tooltip / panel detail. */
export function formatWilayahDetail(geo: EnrichedGeoProps, count: number) {
  const lines = [
    geo.label,
    geo.subtitle,
    geo.sourceHasc ? `Kode HASC: ${geo.sourceHasc}` : null,
    geo.sourceId2 != null ? `ID administratif: ${geo.sourceId2}` : null,
    `${count.toLocaleString('id-ID')} pegawai (filter saat ini)`,
    geo.hasDemoHub ? 'Termasuk hub data demo HRIS' : 'Wilayah dari sumber peta (belum ada hub demo)',
  ].filter(Boolean)
  return lines.join('\n')
}
