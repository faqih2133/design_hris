/**
 * Laporan PDF dengan gambar chart (ApexCharts) per dimensi + blok JSON impor ulang.
 */
import ApexCharts from 'apexcharts'
import type { ApexOptions } from 'apexcharts'
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib'
import type { ExplorerSnapshotV1 } from './explorerPersist'
import {
  downloadBlob,
  HRIS_FILTER_JSON_END,
  HRIS_FILTER_JSON_START,
} from './explorerPersist'
import type { CombinedBarLayout } from '../components/dashboard/charts/CombinedApexChart'

const PAGE_W = 595
const PAGE_H = 842
const MARGIN = 40
const LINE_H = 12
const CHART_RENDER_W = 720
const CHART_RENDER_H = 340

export type ExplorerPdfChartSlide = {
  title: string
  role: string
  chartData: (string | number)[][]
  mode: 'trend' | 'grouped'
  layout?: CombinedBarLayout
  colors?: string[]
  maxValue?: number
  empty?: boolean
  geoNote?: string
}

function parseChartMatrix(chartData: (string | number)[][]) {
  const header = chartData[0] ?? []
  const seriesNames = header.slice(1).map(String)
  const categories: string[] = []
  const series = seriesNames.map((name) => ({ name, data: [] as number[] }))
  for (let i = 1; i < chartData.length; i++) {
    const row = chartData[i]!
    categories.push(String(row[0] ?? ''))
    for (let j = 0; j < seriesNames.length; j++) {
      const n = Number(row[j + 1] ?? 0)
      series[j]!.data.push(Number.isFinite(n) ? n : 0)
    }
  }
  return { categories, series }
}

function dataUriToBytes(dataUri: string): Uint8Array {
  const base64 = dataUri.includes(',') ? dataUri.split(',')[1]! : dataUri
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes
}

function buildApexOptions(slide: ExplorerPdfChartSlide): ApexOptions {
  const { categories, series } = parseChartMatrix(slide.chartData)
  const palette = slide.colors?.length ? slide.colors : ['#1d6fd6', '#0d9488', '#7c3aed', '#d97706']
  const stacked = slide.layout === 'stacked'
  const trendMax = Math.ceil(Math.max(1, slide.maxValue ?? 1) * 1.12)

  if (slide.mode === 'trend') {
    return {
      chart: { type: 'line', toolbar: { show: false }, animations: { enabled: false }, background: '#ffffff' },
      stroke: { curve: 'smooth', width: 3 },
      markers: { size: 5 },
      colors: palette,
      xaxis: { categories, labels: { style: { fontSize: '11px' } } },
      yaxis: { min: 0, max: trendMax, labels: { formatter: (v) => Math.round(v).toLocaleString('id-ID') } },
      dataLabels: { enabled: false },
      legend: { show: series.length > 1, position: 'bottom' },
      series,
    }
  }

  return {
    chart: {
      type: 'bar',
      stacked,
      toolbar: { show: false },
      animations: { enabled: false },
      background: '#ffffff',
    },
    plotOptions: {
      bar: { horizontal: false, columnWidth: stacked ? '56%' : '62%', borderRadius: 4 },
    },
    colors: palette,
    xaxis: { categories, labels: { rotate: categories.length > 4 ? -25 : 0, style: { fontSize: '10px' } } },
    yaxis: {
      min: 0,
      max: stacked ? 100 : trendMax,
      labels: {
        formatter: (v) => (stacked ? `${Math.round(v)}%` : Math.round(v).toLocaleString('id-ID')),
      },
    },
    dataLabels: { enabled: false },
    legend: { show: series.length > 1, position: 'bottom' },
    series,
  }
}

async function renderChartToPng(slide: ExplorerPdfChartSlide): Promise<Uint8Array | null> {
  if (slide.empty || slide.geoNote) return null

  const host = document.createElement('div')
  host.style.cssText = `position:fixed;left:-9999px;top:0;width:${CHART_RENDER_W}px;height:${CHART_RENDER_H}px;background:#fff;`
  document.body.appendChild(host)

  try {
    const chart = new ApexCharts(host, buildApexOptions(slide))
    await chart.render()
    await new Promise((r) => window.setTimeout(r, 350))
    const result = await chart.dataURI({ scale: 2, width: CHART_RENDER_W })
    await chart.destroy()
    if (typeof result === 'string') return dataUriToBytes(result)
    if ('imgURI' in result && result.imgURI) return dataUriToBytes(result.imgURI)
    if ('blob' in result && result.blob) {
      const buf = await result.blob.arrayBuffer()
      return new Uint8Array(buf)
    }
    return null
  } catch {
    return null
  } finally {
    host.remove()
  }
}

function wrapLines(text: string, maxChars: number): string[] {
  const lines: string[] = []
  for (const raw of text.split('\n')) {
    let s = raw
    while (s.length > maxChars) {
      lines.push(s.slice(0, maxChars))
      s = s.slice(maxChars)
    }
    lines.push(s)
  }
  return lines
}

export async function buildExplorerReportPdfBytes(
  snapshot: ExplorerSnapshotV1,
  slides: ExplorerPdfChartSlide[],
): Promise<Uint8Array> {
  const doc = await PDFDocument.create()
  const font = await doc.embedFont(StandardFonts.Helvetica)
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold)

  let page = doc.addPage([PAGE_W, PAGE_H])
  let y = PAGE_H - MARGIN

  const drawLine = (line: string, bold = false, size = 10) => {
    if (y < MARGIN + LINE_H) {
      page = doc.addPage([PAGE_W, PAGE_H])
      y = PAGE_H - MARGIN
    }
    page.drawText(line, {
      x: MARGIN,
      y,
      size,
      font: bold ? fontBold : font,
      color: rgb(0.12, 0.16, 0.22),
    })
    y -= LINE_H + 2
  }

  drawLine('HRIS — Laporan chart Cari berdasarkan kebutuhan', true, 14)
  drawLine(`Diekspor: ${new Date().toLocaleString('id-ID')}`, false, 10)
  const d1 = snapshot.activeDims[0] ?? '—'
  const d23 = snapshot.activeDims.slice(1, 3).join(', ') || (snapshot.combinedChartDims ?? []).join(', ') || '—'
  drawLine(`Chart D1–D3 (urutan ruang pilihan): ${d1} · ${d23}`, false, 9)
  y -= 8

  for (const slide of slides) {
    page = doc.addPage([PAGE_W, PAGE_H])
    y = PAGE_H - MARGIN
    drawLine(slide.role, true, 11)
    drawLine(slide.title, true, 13)
    y -= 6

    if (slide.geoNote) {
      drawLine(slide.geoNote, false, 10)
      continue
    }

    if (slide.empty) {
      drawLine('Tidak ada data chart untuk filter saat ini.', false, 10)
      continue
    }

    const png = await renderChartToPng(slide)
    if (!png) {
      drawLine('Gagal merender chart ke gambar.', false, 10)
      continue
    }

    const img = await doc.embedPng(png)
    const maxW = PAGE_W - MARGIN * 2
    const scale = maxW / img.width
    const imgH = img.height * scale
    const imgY = Math.max(MARGIN, y - imgH)
    page.drawImage(img, { x: MARGIN, y: imgY, width: maxW, height: imgH })
  }

  page = doc.addPage([PAGE_W, PAGE_H])
  y = PAGE_H - MARGIN
  drawLine('— Data filter (JSON v1, impor ulang) —', true, 11)
  const jsonCompact = JSON.stringify(snapshot)
  const payload = [HRIS_FILTER_JSON_START, jsonCompact, HRIS_FILTER_JSON_END].join('\n')
  for (const line of wrapLines(payload, 88)) {
    drawLine(line, false, 7)
  }

  return doc.save()
}

export async function downloadExplorerReportPdf(
  filename: string,
  snapshot: ExplorerSnapshotV1,
  slides: ExplorerPdfChartSlide[],
  options?: { openPrint?: boolean },
) {
  const bytes = await buildExplorerReportPdfBytes(snapshot, slides)
  downloadBlob(filename, bytes, 'application/pdf')

  if (options?.openPrint !== false) {
    const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: 'application/pdf' }))
    const win = window.open(url, '_blank', 'noopener,noreferrer')
    if (win) {
      const tryPrint = () => {
        try {
          win.focus()
          win.print()
        } catch {
          /* popup blocked or print unavailable */
        }
      }
      win.addEventListener('load', tryPrint)
      window.setTimeout(tryPrint, 800)
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
    }
  }
}
