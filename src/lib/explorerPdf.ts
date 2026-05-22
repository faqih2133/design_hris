/**
 * Impor preset filter dari PDF; ekspor/cetak laporan PDF dengan chart — lihat explorerChartPdf.ts.
 */
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist'
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import type { ExplorerSnapshotV1 } from './explorerPersist'
import {
  extractExplorerJsonText,
  parseExplorerSnapshotJson,
} from './explorerPersist'
import {
  downloadExplorerReportPdf,
  type ExplorerPdfChartSlide,
} from './explorerChartPdf'

export type { ExplorerPdfChartSlide } from './explorerChartPdf'

GlobalWorkerOptions.workerSrc = pdfWorkerUrl

export async function extractTextFromPdfFile(file: File): Promise<string> {
  const buffer = await file.arrayBuffer()
  const doc = await getDocument({ data: buffer }).promise
  const parts: string[] = []
  for (let p = 1; p <= doc.numPages; p++) {
    const page = await doc.getPage(p)
    const content = await page.getTextContent()
    const pageText = content.items
      .map((item) => ('str' in item ? String(item.str) : ''))
      .join(' ')
    parts.push(pageText)
  }
  return parts.join('\n\n')
}

export async function importExplorerSnapshotFromPdf(
  file: File,
): Promise<{ ok: true; json: string } | { ok: false; message: string }> {
  const isPdf =
    file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
  if (!isPdf) {
    return { ok: false, message: 'Pilih berkas PDF (.pdf).' }
  }
  if (file.size > 12 * 1024 * 1024) {
    return { ok: false, message: 'Berkas PDF terlalu besar (maks. 12 MB).' }
  }

  let text: string
  try {
    text = await extractTextFromPdfFile(file)
  } catch {
    return {
      ok: false,
      message: 'Gagal membaca PDF. Pastikan berkas tidak terenkripsi atau rusak.',
    }
  }

  const jsonText = extractExplorerJsonText(text)
  if (!jsonText) {
    return {
      ok: false,
      message:
        'Tidak ditemukan data filter valid di PDF. Gunakan PDF hasil Cetak PDF dari aplikasi ini, atau PDF yang memuat JSON preset (v1).',
    }
  }

  if (!parseExplorerSnapshotJson(jsonText)) {
    return {
      ok: false,
      message: 'Data filter di PDF tidak valid. Ekspor ulang preset lalu impor kembali.',
    }
  }

  return { ok: true, json: jsonText }
}

/** Cetak & unduh PDF berisi chart per dimensi + data filter (buka dialog cetak). */
export async function downloadExplorerSnapshotPdf(
  filename: string,
  snapshot: ExplorerSnapshotV1,
  slides: ExplorerPdfChartSlide[] = [],
) {
  return downloadExplorerReportPdf(filename, snapshot, slides, { openPrint: true })
}
