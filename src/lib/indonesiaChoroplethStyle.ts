import Style from 'ol/style/Style'
import Fill from 'ol/style/Fill'
import Stroke from 'ol/style/Stroke'
import Text from 'ol/style/Text'
import type OlFeature from 'ol/Feature'
import type OlGeometry from 'ol/geom/Geometry'
import Polygon from 'ol/geom/Polygon'
import MultiPolygon from 'ol/geom/MultiPolygon'
import type Point from 'ol/geom/Point'
import type { EnrichedGeoProps } from './indonesiaGeoLoader'
import type { GeoMapLevel } from './indonesiaGeoData'

/** Biru transparan (selaras tema HRIS), bukan merah solid. */
export const MAPCHART_COLORS = {
  baseFill: 'rgba(229, 231, 235, 0.55)',
  baseStroke: '#94a3b8',
  dimFill: 'rgba(248, 250, 252, 0.45)',
  dimStroke: '#cbd5e1',
  dataLow: 'rgba(29, 111, 214, 0.22)',
  dataMid: 'rgba(29, 111, 214, 0.38)',
  dataHigh: 'rgba(29, 111, 214, 0.52)',
  selected: 'rgba(29, 111, 214, 0.48)',
  selectedStroke: '#1d4ed8',
  labelFill: '#0f2744',
  labelStroke: 'rgba(255, 255, 255, 0.92)',
} as const

/** Legenda swatch (opaque) agar terbaca di panel putih. */
export const MAPCHART_LEGEND_SWATCH = {
  base: '#e5e7eb',
  data: 'rgba(29, 111, 214, 0.45)',
  selected: 'rgba(29, 111, 214, 0.55)',
} as const

function interiorPointForGeometry(geom: OlGeometry): Point | undefined {
  const type = geom.getType()
  if (type === 'Polygon') return (geom as Polygon).getInteriorPoint()
  if (type === 'MultiPolygon') {
    const polys = (geom as MultiPolygon).getPolygons()
    let largest: Polygon | undefined
    let maxArea = 0
    for (const p of polys) {
      const area = p.getArea()
      if (area > maxArea) {
        maxArea = area
        largest = p
      }
    }
    return largest?.getInteriorPoint()
  }
  return undefined
}

function shortenMapLabel(text: string, maxLen: number) {
  if (text.length <= maxLen) return text
  const words = text.split(/\s+/)
  if (words.length > 1 && words[0]!.length <= maxLen) return words[0]!
  return `${text.slice(0, maxLen - 1)}…`
}

export function mapLabelForWilayah(props: EnrichedGeoProps, level: GeoMapLevel) {
  if (level === 'kota') return props.filterKota ?? props.label
  if (level === 'pulau') return props.pulau
  return props.label
}

function labelStyleParams(level: GeoMapLevel, zoom: number, emphasized: boolean) {
  if (level === 'kota') {
    if (!emphasized && zoom < 6) return null
    return {
      font: emphasized ? '11px' : zoom >= 7 ? '9px' : '8px',
      maxLen: emphasized ? 18 : zoom >= 7 ? 14 : 10,
    }
  }
  if (level === 'provinsi' || level === 'pulau') {
    return {
      font: emphasized ? '13px' : zoom >= 6 ? '11px' : '10px',
      maxLen: emphasized ? 28 : 22,
    }
  }
  return { font: emphasized ? '12px' : '10px', maxLen: emphasized ? 24 : 18 }
}

export function choroplethStyle(
  props: EnrichedGeoProps,
  count: number,
  maxCount: number,
  opts: {
    selected: boolean
    dimmed: boolean
    hasActiveGeoFilter: boolean
  },
  feature?: OlFeature<OlGeometry>,
  labelOpts?: { level: GeoMapLevel; zoom: number; emphasized?: boolean },
  showMapLabel = false,
): Style | Style[] {
  const { selected, dimmed, hasActiveGeoFilter } = opts
  let fill: string = MAPCHART_COLORS.baseFill
  let stroke: string = MAPCHART_COLORS.baseStroke
  let strokeWidth = 0.6

  if (dimmed && hasActiveGeoFilter) {
    fill = MAPCHART_COLORS.dimFill
    stroke = MAPCHART_COLORS.dimStroke
    strokeWidth = 0.4
  } else if (selected) {
    fill = MAPCHART_COLORS.selected
    stroke = MAPCHART_COLORS.selectedStroke
    strokeWidth = 1.4
  } else if (count > 0 && maxCount > 0) {
    const t = Math.min(1, count / maxCount)
    if (t > 0.66) fill = MAPCHART_COLORS.dataHigh
    else if (t > 0.33) fill = MAPCHART_COLORS.dataMid
    else fill = MAPCHART_COLORS.dataLow
    stroke = MAPCHART_COLORS.selectedStroke
    strokeWidth = 0.75
  }

  const polygonStyle = new Style({
    fill: new Fill({ color: fill }),
    stroke: new Stroke({ color: stroke, width: strokeWidth }),
    zIndex: selected ? 3 : count > 0 ? 2 : 1,
  })

  if (!feature || !labelOpts || !showMapLabel) return polygonStyle

  const emphasized = Boolean(labelOpts.emphasized)
  const lp = labelStyleParams(labelOpts.level, labelOpts.zoom, emphasized)
  if (!lp) return polygonStyle

  const geom = feature.getGeometry()
  if (!geom) return polygonStyle

  const interior = interiorPointForGeometry(geom)
  if (!interior) return polygonStyle

  const raw = mapLabelForWilayah(props, labelOpts.level)
  const text = shortenMapLabel(raw, lp.maxLen)

  const labelStyle = new Style({
    geometry: interior,
    text: new Text({
      text,
      font: `${emphasized ? '700' : '600'} ${lp.font} "Segoe UI", system-ui, sans-serif`,
      fill: new Fill({ color: MAPCHART_COLORS.labelFill }),
      stroke: new Stroke({ color: MAPCHART_COLORS.labelStroke, width: 3 }),
      overflow: false,
      textAlign: 'center',
      textBaseline: 'middle',
    }),
    zIndex: selected ? 5 : 4,
  })

  return [polygonStyle, labelStyle]
}
