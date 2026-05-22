import { createEmpty, extend as extendExtent, isEmpty } from 'ol/extent'
import { unByKey } from 'ol/Observable'
import type OlMap from 'ol/Map'
import type OlSourceVector from 'ol/source/Vector'
import type OlFeature from 'ol/Feature'
import type OlGeometry from 'ol/geom/Geometry'
import type { EnrichedGeoProps } from './indonesiaGeoLoader'

function triggerDownload(dataUrl: string, filename: string) {
  const link = document.createElement('a')
  link.download = filename
  link.href = dataUrl
  link.click()
}

function sanitizeFilename(name: string) {
  return name.replace(/[^\w\s-]/g, '').replace(/\s+/g, '-').slice(0, 80) || 'peta'
}

/** Ekspor canvas OpenLayers ke PNG. */
export function exportOpenLayersMapPng(map: OlMap, filename: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const onComplete = () => {
      try {
        const size = map.getSize()
        if (!size || size[0] === 0 || size[1] === 0) {
          reject(new Error('Ukuran peta tidak valid'))
          return
        }
        const mapCanvas = document.createElement('canvas')
        mapCanvas.width = size[0]
        mapCanvas.height = size[1]
        const ctx = mapCanvas.getContext('2d')
        if (!ctx) {
          reject(new Error('Canvas tidak tersedia'))
          return
        }
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(0, 0, size[0], size[1])

        const canvases = map.getViewport().querySelectorAll<HTMLCanvasElement>('.ol-layer canvas')
        canvases.forEach((canvas) => {
          if (canvas.width === 0) return
          const parent = canvas.parentElement
          const opacity = parent?.style.opacity
          ctx.globalAlpha = opacity === '' || opacity == null ? 1 : Number(opacity)
          ctx.drawImage(canvas, 0, 0)
        })
        ctx.globalAlpha = 1
        triggerDownload(mapCanvas.toDataURL('image/png'), filename.endsWith('.png') ? filename : `${filename}.png`)
        resolve()
      } catch (err) {
        reject(err)
      }
    }
    map.once('rendercomplete', onComplete)
    map.renderSync()
  })
}

function waitForViewMoveEnd(map: OlMap): Promise<void> {
  return new Promise((resolve) => {
    const key = map.on('moveend', () => {
      unByKey(key)
      resolve()
    })
    map.renderSync()
  })
}

export function extentForFeatures(features: OlFeature<OlGeometry>[]) {
  const extent = createEmpty()
  for (const f of features) {
    const g = f.getGeometry()
    if (g) extendExtent(extent, g.getExtent())
  }
  return extent
}

/** Sesuaikan viewport lalu unduh PNG. */
export async function exportMapForExtent(
  map: OlMap,
  extent: number[],
  baseName: string,
  maxZoom = 8,
) {
  if (isEmpty(extent)) throw new Error('Wilayah tidak memiliki geometri')
  const view = map.getView()
  view.fit(extent, { padding: [56, 56, 56, 56], duration: 0, maxZoom })
  await waitForViewMoveEnd(map)
  await exportOpenLayersMapPng(map, sanitizeFilename(baseName))
}

export async function exportMapForFeatureFilter(
  map: OlMap,
  source: OlSourceVector,
  predicate: (props: EnrichedGeoProps) => boolean,
  baseName: string,
  maxZoom = 8,
) {
  const feats = source.getFeatures().filter((f) => {
    const p = f.getProperties() as EnrichedGeoProps & { geoId?: string }
    return p.geoId && predicate(p)
  }) as OlFeature<OlGeometry>[]
  if (feats.length === 0) throw new Error('Tidak ada wilayah yang cocok untuk diunduh')
  const extent = extentForFeatures(feats)
  await exportMapForExtent(map, extent, baseName, maxZoom)
}

export { sanitizeFilename }
