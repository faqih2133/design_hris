import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Download, ChevronDown } from 'lucide-react'
import MapComponent from '@terrestris/react-geo/dist/Map/MapComponent/MapComponent'
import OlMap from 'ol/Map'
import OlView from 'ol/View'
import OlLayerVector from 'ol/layer/Vector'
import OlSourceVector from 'ol/source/Vector'
import GeoJSON from 'ol/format/GeoJSON'
import { transformExtent } from 'ol/proj'
import type OlFeature from 'ol/Feature'
import type OlGeometry from 'ol/geom/Geometry'
import type { FeatureLike } from 'ol/Feature'
import type { EventsKey } from 'ol/events'
import { unByKey } from 'ol/Observable'
import {
  employeeMatchesKab,
  employeeMatchesProv,
  loadKabupatenGeoJson,
  loadProvincesGeoJson,
  loadWilayahCatalog,
  type EnrichedGeoProps,
  type WilayahCatalog,
} from '../../../lib/indonesiaGeoLoader'
import { choroplethStyle, mapLabelForWilayah, MAPCHART_LEGEND_SWATCH } from '../../../lib/indonesiaChoroplethStyle'
import {
  exportMapForExtent,
  exportMapForFeatureFilter,
  exportOpenLayersMapPng,
  extentForFeatures,
  sanitizeFilename,
} from '../../../lib/indonesiaMapExport'
import { INDONESIA_LON_LAT_EXTENT, type GeoMapLevel } from '../../../lib/indonesiaGeoData'
import 'ol/ol.css'

export type IndonesiaGeoMapProps = {
  employees: { pulau: string; provinsi: string; kota: string }[]
  islandPicks: Set<string>
  provPicks: Set<string>
  cityPicks: Set<string>
  level: GeoMapLevel
  onLevelChange: (level: GeoMapLevel) => void
  onToggleIsland: (pulau: string) => void
  onToggleProvince: (provinsi: string) => void
  onToggleCity: (kota: string) => void
  onClearGeoFilters: () => void
}

const LEVELS: { id: GeoMapLevel; label: string; hint: string }[] = [
  { id: 'pulau', label: 'Pulau', hint: 'Agregat per pulau (34 provinsi dari sumber)' },
  { id: 'provinsi', label: 'Provinsi', hint: '34 provinsi — nama & batas dari sumber ghapsara' },
  { id: 'kota', label: 'Kab/Kota', hint: '392 kab/kota — NAME_1, NAME_2, TYPE_2 dari sumber' },
]

const INDONESIA_EXTENT_3857 = transformExtent(INDONESIA_LON_LAT_EXTENT, 'EPSG:4326', 'EPSG:3857')
const geoJsonFormat = new GeoJSON()

function getEnriched(feature: OlFeature<OlGeometry>): EnrichedGeoProps {
  const p = feature.getProperties()
  return {
    geoId: p.geoId as string,
    level: p.level as 'kab' | 'prov',
    label: p.label as string,
    subtitle: p.subtitle as string,
    sourceName1: p.sourceName1 as string,
    sourceName2: (p.sourceName2 as string | null) ?? null,
    sourceType2: (p.sourceType2 as string | null) ?? null,
    sourceEngType2: (p.sourceEngType2 as string | null) ?? null,
    sourceHasc: (p.sourceHasc as string | null) ?? null,
    sourceId2: (p.sourceId2 as number | null) ?? null,
    canonicalProvinsi: p.canonicalProvinsi as string,
    hrisProvinsi: p.hrisProvinsi as string,
    filterKota: (p.filterKota as string | null) ?? null,
    pulau: p.pulau as string,
    hasDemoHub: Boolean(p.hasDemoHub),
  }
}

function isFeatureSelected(
  props: EnrichedGeoProps,
  level: GeoMapLevel,
  islandPicks: Set<string>,
  provPicks: Set<string>,
  cityPicks: Set<string>,
) {
  if (level === 'pulau') return islandPicks.has(props.pulau)
  if (level === 'provinsi') return provPicks.has(props.hrisProvinsi)
  if (level === 'kota' && props.filterKota) return cityPicks.has(props.filterKota)
  return false
}

function isFeatureDimmed(
  props: EnrichedGeoProps,
  level: GeoMapLevel,
  islandPicks: Set<string>,
  provPicks: Set<string>,
  cityPicks: Set<string>,
) {
  if (islandPicks.size > 0 && !islandPicks.has(props.pulau)) return true
  if (provPicks.size > 0 && !provPicks.has(props.hrisProvinsi)) return true
  if (level === 'kota' && cityPicks.size > 0 && props.filterKota && !cityPicks.has(props.filterKota)) {
    return true
  }
  return false
}

function fitMapToFeature(map: OlMap, feature: OlFeature<OlGeometry>, level: GeoMapLevel) {
  const geom = feature.getGeometry()
  if (!geom) return
  map.getView().fit(geom.getExtent(), {
    padding: [56, 56, 56, 56],
    duration: 450,
    maxZoom: level === 'kota' ? 9 : level === 'provinsi' ? 8 : 7,
  })
}

function fitMapToIndonesia(map: OlMap, level: GeoMapLevel) {
  map.getView().fit(INDONESIA_EXTENT_3857, {
    padding: [24, 24, 24, 24],
    duration: 300,
    maxZoom: level === 'kota' ? 6.5 : 5.5,
  })
}

export function IndonesiaGeoMap(props: IndonesiaGeoMapProps) {
  const {
    employees,
    islandPicks,
    provPicks,
    cityPicks,
    level,
    onLevelChange,
    onToggleIsland,
    onToggleProvince,
    onToggleCity,
    onClearGeoFilters,
  } = props

  const vectorSourceRef = useRef(new OlSourceVector())
  const hoveredGeoIdRef = useRef<string | null>(null)
  const focusedGeoIdRef = useRef<string | null>(null)
  const downloadMenuRef = useRef<HTMLDivElement>(null)
  const [mapReady, setMapReady] = useState(false)
  const [geoLoading, setGeoLoading] = useState(true)
  const [geoError, setGeoError] = useState<string | null>(null)
  const [hoverDetail, setHoverDetail] = useState<EnrichedGeoProps | null>(null)
  const [focusedDetail, setFocusedDetail] = useState<EnrichedGeoProps | null>(null)
  const [catalog, setCatalog] = useState<WilayahCatalog | null>(null)
  const [mapZoom, setMapZoom] = useState(5)
  const [styleTick, setStyleTick] = useState(0)
  const [downloadOpen, setDownloadOpen] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [exportError, setExportError] = useState<string | null>(null)

  const bumpStyles = useCallback(() => {
    vectorSourceRef.current.changed()
    setStyleTick((n) => n + 1)
  }, [])

  const hasActiveGeoFilter =
    islandPicks.size > 0 || provPicks.size > 0 || cityPicks.size > 0

  const countForProps = useCallback(
    (props: EnrichedGeoProps) => {
      if (level === 'pulau') return employees.filter((e) => e.pulau === props.pulau).length
      if (level === 'provinsi') return employees.filter((e) => employeeMatchesProv(e, props)).length
      return employees.filter((e) => employeeMatchesKab(e, props)).length
    },
    [employees, level],
  )

  useEffect(() => {
    loadWilayahCatalog()
      .then(setCatalog)
      .catch(() => setCatalog(null))
  }, [])

  const map = useMemo(() => {
    const vectorLayer = new OlLayerVector({
      source: vectorSourceRef.current,
      zIndex: 1,
      renderBuffer: 100,
    })
    return new OlMap({
      layers: [vectorLayer],
      view: new OlView({
        center: [13100000, -200000],
        zoom: 5,
        minZoom: 4,
        maxZoom: 10,
        constrainResolution: true,
      }),
      controls: [],
    })
  }, [])

  useEffect(() => {
    setMapReady(true)
    const view = map.getView()
    const syncZoom = () => {
      const z = view.getZoom()
      if (z != null) setMapZoom(z)
    }
    syncZoom()
    const key = view.on('change:resolution', syncZoom)
    return () => {
      unByKey(key)
      map.setTarget(undefined)
    }
  }, [map])

  useEffect(() => {
    hoveredGeoIdRef.current = null
    focusedGeoIdRef.current = null
    setFocusedDetail(null)
    setHoverDetail(null)
  }, [level])

  useEffect(() => {
    if (!downloadOpen) return
    const onDocClick = (e: MouseEvent) => {
      if (downloadMenuRef.current && !downloadMenuRef.current.contains(e.target as Node)) {
        setDownloadOpen(false)
      }
    }
    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [downloadOpen])

  useEffect(() => {
    let cancelled = false
    setGeoLoading(true)
    setGeoError(null)
    const load = level === 'kota' ? loadKabupatenGeoJson : loadProvincesGeoJson
    load()
      .then((collection) => {
        if (cancelled) return
        const features = geoJsonFormat.readFeatures(collection, {
          dataProjection: 'EPSG:4326',
          featureProjection: 'EPSG:3857',
        }) as OlFeature<OlGeometry>[]
        vectorSourceRef.current.clear()
        vectorSourceRef.current.addFeatures(features)
        setFeatureRevision((n) => n + 1)
        setGeoLoading(false)
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setGeoError(err instanceof Error ? err.message : 'Gagal memuat peta')
          setGeoLoading(false)
        }
      })
    return () => {
      cancelled = true
    }
  }, [level])

  const [featureRevision, setFeatureRevision] = useState(0)

  const featureStats = useMemo(() => {
    if (geoLoading) return { maxCount: 1, counts: new Map<string, number>() }
    const feats = vectorSourceRef.current.getFeatures()
    let maxCount = 1
    const counts = new Map<string, number>()
    for (const f of feats) {
      const p = getEnriched(f)
      const c = countForProps(p)
      counts.set(p.geoId, c)
      if (c > maxCount) maxCount = c
    }
    return { maxCount, counts }
  }, [geoLoading, featureRevision, countForProps])

  useEffect(() => {
    if (geoLoading) return
    const layer = map.getLayers().item(0) as OlLayerVector<OlSourceVector>
    const source = vectorSourceRef.current
    const styleFn = (f: FeatureLike) => {
      if (f.getGeometry() === undefined) return undefined
      const feat = f as OlFeature<OlGeometry>
      const p = getEnriched(feat)
      const count = featureStats.counts.get(p.geoId) ?? 0
      const selected = isFeatureSelected(p, level, islandPicks, provPicks, cityPicks)
      const showMapLabel =
        p.geoId === hoveredGeoIdRef.current || p.geoId === focusedGeoIdRef.current
      const emphasized = p.geoId === focusedGeoIdRef.current
      return choroplethStyle(
        p,
        count,
        featureStats.maxCount,
        {
          selected,
          dimmed: isFeatureDimmed(p, level, islandPicks, provPicks, cityPicks),
          hasActiveGeoFilter,
        },
        feat,
        showMapLabel ? { level, zoom: mapZoom, emphasized } : undefined,
        showMapLabel,
      )
    }
    layer.setStyle(styleFn)
    source.changed()
  }, [
    map,
    geoLoading,
    level,
    islandPicks,
    provPicks,
    cityPicks,
    featureStats,
    hasActiveGeoFilter,
    mapZoom,
    styleTick,
  ])

  useEffect(() => {
    if (!mapReady || geoLoading) return
    fitMapToIndonesia(map, level)
  }, [map, mapReady, geoLoading, level])

  useEffect(() => {
    const clickKey: EventsKey = map.on('click', (evt) => {
      const feature = map.forEachFeatureAtPixel(evt.pixel, (f) => f) as OlFeature<OlGeometry> | undefined
      if (!feature) {
        focusedGeoIdRef.current = null
        setFocusedDetail(null)
        bumpStyles()
        return
      }
      const p = getEnriched(feature)
      focusedGeoIdRef.current = p.geoId
      setFocusedDetail(p)
      fitMapToFeature(map, feature, level)
      bumpStyles()
      if (level === 'pulau') onToggleIsland(p.pulau)
      else if (level === 'provinsi') onToggleProvince(p.hrisProvinsi)
      else if (p.filterKota) onToggleCity(p.filterKota)
    })
    const moveKey: EventsKey = map.on('pointermove', (evt) => {
      const feature = map.forEachFeatureAtPixel(evt.pixel, (f) => f) as OlFeature<OlGeometry> | undefined
      const target = map.getTargetElement()
      if (target) target.style.cursor = feature ? 'pointer' : 'default'
      const nextId = feature ? getEnriched(feature).geoId : null
      if (nextId !== hoveredGeoIdRef.current) {
        hoveredGeoIdRef.current = nextId
        bumpStyles()
      }
      if (feature) {
        const p = getEnriched(feature)
        setHoverDetail(p)
      } else {
        setHoverDetail(null)
      }
    })
    return () => {
      unByKey(clickKey)
      unByKey(moveKey)
    }
  }, [
    map,
    level,
    onToggleIsland,
    onToggleProvince,
    onToggleCity,
    bumpStyles,
  ])

  const runExport = useCallback(
    async (task: () => Promise<void>) => {
      setExporting(true)
      setExportError(null)
      setDownloadOpen(false)
      try {
        await task()
      } catch (err) {
        setExportError(err instanceof Error ? err.message : 'Gagal mengunduh peta')
      } finally {
        setExporting(false)
      }
    },
    [],
  )

  const downloadOptions = useMemo(() => {
    const opts: { id: string; label: string; hint?: string; run: () => Promise<void> }[] = [
      {
        id: 'viewport',
        label: 'Tampilan saat ini',
        hint: 'Area yang sedang terlihat di layar',
        run: () => exportOpenLayersMapPng(map, 'peta-indonesia-tampilan'),
      },
      {
        id: 'full',
        label: 'Seluruh Indonesia',
        hint: 'Semua wilayah pada layer aktif',
        run: async () => {
          fitMapToIndonesia(map, level)
          await new Promise((r) => setTimeout(r, 400))
          await exportOpenLayersMapPng(map, `peta-indonesia-${level}`)
        },
      },
    ]
    if (focusedDetail) {
      const name = mapLabelForWilayah(focusedDetail, level)
      opts.unshift({
        id: 'focused',
        label: `Wilayah terfokus: ${name}`,
        hint: 'Hasil klik terakhir — di-zoom ke wilayah ini',
        run: async () => {
          const feat = vectorSourceRef.current
            .getFeatures()
            .find((f) => getEnriched(f).geoId === focusedDetail.geoId)
          if (!feat) throw new Error('Wilayah tidak ditemukan')
          const extent = feat.getGeometry()?.getExtent()
          if (!extent) throw new Error('Geometri tidak tersedia')
          await exportMapForExtent(map, extent, `peta-${sanitizeFilename(name)}`, level === 'kota' ? 9 : 8)
        },
      })
    }
    for (const pulau of [...islandPicks].sort((a, b) => a.localeCompare(b, 'id'))) {
      opts.push({
        id: `pulau-${pulau}`,
        label: `Pulau: ${pulau}`,
        run: () =>
          exportMapForFeatureFilter(
            map,
            vectorSourceRef.current,
            (p) => p.pulau === pulau,
            `peta-pulau-${sanitizeFilename(pulau)}`,
            7,
          ),
      })
    }
    for (const prov of [...provPicks].sort((a, b) => a.localeCompare(b, 'id'))) {
      opts.push({
        id: `prov-${prov}`,
        label: `Provinsi: ${prov}`,
        run: () =>
          exportMapForFeatureFilter(
            map,
            vectorSourceRef.current,
            (p) => p.hrisProvinsi === prov,
            `peta-provinsi-${sanitizeFilename(prov)}`,
            8,
          ),
      })
    }
    for (const kota of [...cityPicks].sort((a, b) => a.localeCompare(b, 'id'))) {
      opts.push({
        id: `kota-${kota}`,
        label: `Kota/Kab: ${kota}`,
        run: () =>
          exportMapForFeatureFilter(
            map,
            vectorSourceRef.current,
            (p) => p.filterKota === kota,
            `peta-kota-${sanitizeFilename(kota)}`,
            9,
          ),
      })
    }
    if (islandPicks.size > 1) {
      opts.push({
        id: 'pulau-multi',
        label: `Gabungan ${islandPicks.size} pulau terpilih`,
        run: async () => {
          const feats = vectorSourceRef.current.getFeatures().filter((f) =>
            islandPicks.has(getEnriched(f).pulau),
          )
          await exportMapForExtent(
            map,
            extentForFeatures(feats),
            'peta-pulau-terpilih',
            7,
          )
        },
      })
    }
    if (provPicks.size > 1) {
      opts.push({
        id: 'prov-multi',
        label: `Gabungan ${provPicks.size} provinsi terpilih`,
        run: async () => {
          const feats = vectorSourceRef.current.getFeatures().filter((f) =>
            provPicks.has(getEnriched(f).hrisProvinsi),
          )
          await exportMapForExtent(map, extentForFeatures(feats), 'peta-provinsi-terpilih', 8)
        },
      })
    }
    return opts
  }, [map, level, focusedDetail, islandPicks, provPicks, cityPicks])

  const panelDetail = focusedDetail ?? hoverDetail
  const panelCount = panelDetail ? (featureStats.counts.get(panelDetail.geoId) ?? 0) : 0

  const totalOnMap = useMemo(
    () => employees.length,
    [employees],
  )

  const activeFilterSummary = useMemo(() => {
    const parts: string[] = []
    if (islandPicks.size) parts.push(`${islandPicks.size} pulau`)
    if (provPicks.size) parts.push(`${provPicks.size} provinsi`)
    if (cityPicks.size) parts.push(`${cityPicks.size} kota`)
    return parts.length ? parts.join(' · ') : null
  }, [islandPicks.size, provPicks.size, cityPicks.size])

  return (
    <section
      className="rounded-xl border border-slate-200/90 bg-white p-3 shadow-sm ring-1 ring-slate-900/[0.04] sm:p-4"
      aria-label="Peta choropleth Indonesia"
    >
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-200/80 pb-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500 sm:text-sm">
            Geo chart Indonesia
          </p>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-600">
            Choropleth seperti{' '}
            <a
              href="https://www.mapchart.net/indonesia.html"
              target="_blank"
              rel="noreferrer"
              className="font-medium text-[#1d6fd6] underline decoration-[#1d6fd6]/30 underline-offset-2"
            >
              MapChart
            </a>
            : arahkan kursor untuk nama wilayah, klik untuk zoom + filter. Keterangan dari TopoJSON (
            {catalog
              ? `${catalog.kota.length} kab/kota · ${catalog.provinsi.length} provinsi`
              : 'memuat…'}
            ).
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <div ref={downloadMenuRef} className="relative">
            <button
              type="button"
              disabled={geoLoading || exporting || !mapReady}
              onClick={() => setDownloadOpen((o) => !o)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#1d6fd6]/40 bg-[#1d6fd6]/10 px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wide text-navy-900 hover:bg-[#1d6fd6]/15 disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" aria-hidden />
              Unduh
              <ChevronDown className="h-3 w-3 opacity-70" aria-hidden />
            </button>
            {downloadOpen ? (
              <div
                role="menu"
                className="absolute right-0 z-30 mt-1 min-w-[14rem] max-w-[18rem] rounded-lg border border-slate-200 bg-white py-1 shadow-lg ring-1 ring-slate-900/10"
              >
                <p className="border-b border-slate-100 px-3 py-2 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                  Pilih area unduhan (PNG)
                </p>
                <ul className="max-h-64 overflow-y-auto py-1">
                  {downloadOptions.map((opt) => (
                    <li key={opt.id}>
                      <button
                        type="button"
                        role="menuitem"
                        className="w-full px-3 py-2 text-left text-xs text-navy-900 hover:bg-slate-50"
                        onClick={() => void runExport(opt.run)}
                      >
                        <span className="font-semibold">{opt.label}</span>
                        {opt.hint ? (
                          <span className="mt-0.5 block text-[10px] font-normal text-slate-500">{opt.hint}</span>
                        ) : null}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
          {hasActiveGeoFilter ? (
            <button
              type="button"
              onClick={onClearGeoFilters}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-700 hover:bg-white"
            >
              Reset filter
            </button>
          ) : null}
        </div>
      </div>
      {exportError ? (
        <p className="mt-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
          {exportError}
        </p>
      ) : null}
      {exporting ? (
        <p className="mt-2 text-xs text-slate-600">Menyiapkan unduhan peta…</p>
      ) : null}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {LEVELS.map((lv) => (
          <button
            key={lv.id}
            type="button"
            title={lv.hint}
            onClick={() => onLevelChange(lv.id)}
            className={[
              'rounded-lg border px-3 py-1.5 text-xs font-semibold transition',
              level === lv.id
                ? 'border-[#1d6fd6]/50 bg-[#1d6fd6]/10 text-navy-900 ring-1 ring-[#1d6fd6]/25'
                : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50',
            ].join(' ')}
          >
            {lv.label}
          </button>
        ))}
        <span className="ml-auto text-xs tabular-nums text-slate-600">
          <span className="font-semibold text-navy-900">{totalOnMap.toLocaleString('id-ID')}</span> pegawai
          {activeFilterSummary ? (
            <>
              <span className="mx-1 text-slate-400">·</span>
              Filter: {activeFilterSummary}
            </>
          ) : null}
        </span>
      </div>

      <div className="relative mt-3 overflow-hidden rounded-lg border border-slate-300 bg-white">
        <MapComponent
          map={map}
          className="h-[min(24rem,52vh)] w-full min-h-[18rem] sm:h-[min(28rem,56vh)]"
          style={{ background: '#ffffff' }}
        />
        {geoLoading ? (
          <div className="absolute inset-0 flex items-center justify-center bg-white/90 text-sm text-slate-600">
            Memuat batas wilayah…
          </div>
        ) : null}
        {geoError ? (
          <div className="absolute inset-0 flex items-center justify-center bg-white/95 px-4 text-center text-sm text-rose-700">
            {geoError}
          </div>
        ) : null}
        {mapReady && !geoLoading ? (
          <div className="pointer-events-none absolute right-2 top-2 flex flex-col gap-1">
            <div className="pointer-events-auto flex flex-col overflow-hidden rounded-md border border-slate-300 bg-white shadow-md">
              <button
                type="button"
                aria-label="Perbesar"
                className="px-2.5 py-1.5 text-sm font-semibold text-navy-900 hover:bg-slate-50"
                onClick={() => {
                  const view = map.getView()
                  const z = view.getZoom()
                  if (z != null) view.animate({ zoom: z + 1, duration: 200 })
                }}
              >
                +
              </button>
              <button
                type="button"
                aria-label="Perkecil"
                className="border-t border-slate-200 px-2.5 py-1.5 text-sm font-semibold text-navy-900 hover:bg-slate-50"
                onClick={() => {
                  const view = map.getView()
                  const z = view.getZoom()
                  if (z != null) view.animate({ zoom: z - 1, duration: 200 })
                }}
              >
                −
              </button>
            </div>
            <button
              type="button"
              className="pointer-events-auto rounded-md border border-slate-300 bg-white px-2 py-1.5 text-[10px] font-semibold uppercase tracking-wide text-navy-900 shadow-md hover:bg-slate-50"
              onClick={() => {
                focusedGeoIdRef.current = null
                setFocusedDetail(null)
                hoveredGeoIdRef.current = null
                setHoverDetail(null)
                fitMapToIndonesia(map, level)
                bumpStyles()
              }}
            >
              Indonesia
            </button>
          </div>
        ) : null}
        {panelDetail ? (
          <div
            className={[
              'pointer-events-none absolute left-2 top-2 max-w-[17rem] rounded-md border px-2.5 py-2 text-[11px] leading-snug shadow-md',
              focusedDetail
                ? 'border-[#1d6fd6]/40 bg-[#1d6fd6]/5 text-navy-900 ring-1 ring-[#1d6fd6]/20'
                : 'border-slate-200 bg-white/95 text-navy-900',
            ].join(' ')}
          >
            <p className="font-bold">{panelDetail.label}</p>
            <p className="text-slate-600">{panelDetail.subtitle}</p>
            <p className="mt-1 tabular-nums text-slate-700">
              <span className="font-semibold text-navy-900">{panelCount.toLocaleString('id-ID')}</span> pegawai
            </p>
            {focusedDetail ? (
              <p className="mt-1 text-[10px] font-medium text-[#1d6fd6]">Terpilih · label tetap tampil</p>
            ) : (
              <p className="mt-1 text-[10px] text-slate-500">Arahkan kursor · klik untuk fokus</p>
            )}
          </div>
        ) : null}
        <div className="absolute bottom-2 left-2 rounded-md border border-slate-300 bg-white/95 px-2.5 py-2 text-[10px] text-slate-700 shadow-sm">
          <span className="font-semibold text-navy-900">Legenda</span>
          <div className="mt-1.5 flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span
                className="h-3 w-5 shrink-0 rounded-sm border border-slate-400"
                style={{ background: MAPCHART_LEGEND_SWATCH.base }}
              />
              <span>Tanpa data / dasar</span>
            </div>
            <div className="flex items-center gap-2">
              <span
                className="h-3 w-5 shrink-0 rounded-sm border border-[#1d6fd6]/40"
                style={{ background: MAPCHART_LEGEND_SWATCH.data }}
              />
              <span>Ada pegawai</span>
            </div>
            <div className="flex items-center gap-2">
              <span
                className="h-3 w-5 shrink-0 rounded-sm border border-[#1d4ed8]"
                style={{ background: MAPCHART_LEGEND_SWATCH.selected }}
              />
              <span>Terpilih (filter aktif)</span>
            </div>
            <p className="mt-1 border-t border-slate-200 pt-1 text-[9px] leading-snug text-slate-500">
              Label wilayah muncul saat kursor atau setelah klik.
            </p>
          </div>
        </div>
      </div>

      <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
        Setiap polygon memakai <strong className="font-medium">NAME_1</strong> (provinsi),{' '}
        <strong className="font-medium">NAME_2</strong> (kab/kota), dan <strong className="font-medium">TYPE_2</strong>{' '}
        dari sumber. Label hanya saat kursor/klik; biru transparan = terpilih atau ada pegawai. Unduh PNG lewat menu{' '}
        <strong className="font-medium">Unduh</strong>. Data demo HRIS
        hanya mengisi 10 kota hub — wilayah lain tetap bisa diklik dan akan muncul di filter jika nanti ada datanya.
      </p>
    </section>
  )
}
