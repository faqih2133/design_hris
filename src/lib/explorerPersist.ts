/**
 * Penyimpanan filter "Cari berdasarkan kebutuhan" di peramban (localStorage).
 * Format impor/ekspor: JSON dan PDF (lihat explorerPdf.ts).
 */

export const LS_EXPLORER_AUTOSAVE = 'hris:explorer:autosave:v1'
export const LS_EXPLORER_FAVORITES = 'hris:explorer:favorites:v1'

const DIM_ID_SET = new Set([
  'gender',
  'employeeType',
  'city',
  'religion',
  'province',
  'grade',
  'island',
  'rankLevel',
  'education',
  'generation',
  'ageRange',
  'birthPlace',
  'birthYear',
  'pangkatDetail',
  'jabatanTier',
  'jobTitle',
  'jabatanType',
  'serviceStatus',
  'tenure',
  'retireYear',
  'orgType',
  'personnelNote',
  'eduLast',
  'eduBand',
  'major',
  'studyProgram',
  'school',
  'gradYear',
  'studyLoc',
  'jpmBand',
  'performanceGrade',
  'ckpBand',
  'nkpBand',
  'ppkpCriteria',
  'npCriteria',
  'acYear',
])

export type ExplorerSnapshotV1 = {
  v: 1
  activeDims: string[]
  focusedDim: string | null
  showDimSidebar: boolean
  genderPicked: 'laki' | 'perempuan' | 'both' | null
  jenisPegawaiPicks: string[]
  cityPicks: string[]
  religionPicks: string[]
  provPicks: string[]
  gradePicks: string[]
  islandPicks: string[]
  rankPicks: string[]
  educationPicks: string[]
  educationStatusPicks: string[]
  generationPicks: string[]
  compositionPickGender: 'Laki-laki' | 'Perempuan' | null
  compositionPickRole: 'struktural' | 'fungsional' | 'pelaksana' | null
  compositionPickRank: string | null
  /** Drill-down jabatan struktural (hanya relevan bila `compositionPickRank` Eselon I–IV). */
  compositionPickJabatan?: string | null
  /** Dimensi 2 & 3 pada chart gabungan (maks. 2 id). */
  combinedChartDims?: string[]
  /** Grafik garis tren aktif. */
  showChartTrend?: boolean
  /** Filter nilai per dimensi pada chart (subset nilai yang ditampilkan). */
  chartValueFilters?: Record<string, string[]>
}

export type ExplorerFavoriteV1 = {
  id: string
  name: string
  createdAt: string
  snapshot: ExplorerSnapshotV1
}

function isStrArray(x: unknown): x is string[] {
  return Array.isArray(x) && x.every((i) => typeof i === 'string')
}

function asDimList(arr: string[]): string[] {
  return arr.filter((d) => DIM_ID_SET.has(d))
}

export function parseExplorerSnapshotJson(text: string): ExplorerSnapshotV1 | null {
  let raw: unknown
  try {
    raw = JSON.parse(text) as unknown
  } catch {
    return null
  }
  if (!raw || typeof raw !== 'object') return null
  const o = raw as Record<string, unknown>
  if (o.v !== 1) return null
  if (!isStrArray(o.activeDims)) return null
  const activeDims = asDimList(o.activeDims)
  const focusedDim =
    o.focusedDim === null
      ? null
      : typeof o.focusedDim === 'string' && DIM_ID_SET.has(o.focusedDim)
        ? o.focusedDim
        : null
  if (typeof o.showDimSidebar !== 'boolean') return null
  const g = o.genderPicked
  const genderPicked =
    g === null || g === 'laki' || g === 'perempuan' || g === 'both' ? g : null
  if (!isStrArray(o.jenisPegawaiPicks)) return null
  if (!isStrArray(o.cityPicks)) return null
  if (!isStrArray(o.religionPicks)) return null
  if (!isStrArray(o.provPicks)) return null
  if (!isStrArray(o.gradePicks)) return null
  if (!isStrArray(o.islandPicks)) return null
  if (!isStrArray(o.rankPicks)) return null
  if (!isStrArray(o.educationPicks)) return null
  if (!isStrArray(o.educationStatusPicks)) return null
  if (!isStrArray(o.generationPicks)) return null
  const cg = o.compositionPickGender
  const compositionPickGender =
    cg === null || cg === 'Laki-laki' || cg === 'Perempuan' ? cg : null
  const cr = o.compositionPickRole
  const compositionPickRole =
    cr === null || cr === 'struktural' || cr === 'fungsional' || cr === 'pelaksana' ? cr : null
  const compositionPickRank = typeof o.compositionPickRank === 'string' ? o.compositionPickRank : null
  const cj = o.compositionPickJabatan
  const compositionPickJabatan =
    cj === null || cj === undefined ? null : typeof cj === 'string' ? cj : null

  let combinedChartDims: string[] | undefined
  if (o.combinedChartDims !== undefined) {
    if (!isStrArray(o.combinedChartDims)) return null
    combinedChartDims = asDimList(o.combinedChartDims).slice(0, 2)
  }

  let showChartTrend: boolean | undefined
  if (o.showChartTrend !== undefined) {
    if (typeof o.showChartTrend !== 'boolean') return null
    showChartTrend = o.showChartTrend
  }

  let chartValueFilters: Record<string, string[]> | undefined
  if (o.chartValueFilters !== undefined) {
    if (!o.chartValueFilters || typeof o.chartValueFilters !== 'object') return null
    const out: Record<string, string[]> = {}
    for (const [key, val] of Object.entries(o.chartValueFilters as Record<string, unknown>)) {
      if (!DIM_ID_SET.has(key) || !isStrArray(val)) return null
      out[key] = val
    }
    chartValueFilters = out
  }

  return {
    v: 1,
    activeDims,
    focusedDim,
    showDimSidebar: o.showDimSidebar,
    genderPicked,
    jenisPegawaiPicks: o.jenisPegawaiPicks,
    cityPicks: o.cityPicks,
    religionPicks: o.religionPicks,
    provPicks: o.provPicks,
    gradePicks: o.gradePicks,
    islandPicks: o.islandPicks,
    rankPicks: o.rankPicks,
    educationPicks: o.educationPicks,
    educationStatusPicks: o.educationStatusPicks,
    generationPicks: o.generationPicks,
    compositionPickGender,
    compositionPickRole,
    compositionPickRank,
    compositionPickJabatan,
    combinedChartDims,
    showChartTrend,
    chartValueFilters,
  }
}

/** Perbaiki JSON dari PDF yang terpecah baris oleh ekstraksi teks. */
export function repairPdfBrokenJson(json: string): string {
  return json
    .replace(/\u00ad/g, '')
    .replace(/[\u200b-\u200d\ufeff]/g, '')
    .replace(/[\r\n\t]+/g, '')
    .trim()
}

function tryParseSnapshotText(chunk: string): string | null {
  const trimmed = chunk.trim()
  if (!trimmed) return null
  if (parseExplorerSnapshotJson(trimmed)) return trimmed
  const repaired = repairPdfBrokenJson(trimmed)
  if (repaired !== trimmed && parseExplorerSnapshotJson(repaired)) return repaired
  return null
}

export function loadAutosaveSnapshot(): ExplorerSnapshotV1 | null {
  if (typeof localStorage === 'undefined') return null
  try {
    const raw = localStorage.getItem(LS_EXPLORER_AUTOSAVE)
    if (!raw) return null
    return parseExplorerSnapshotJson(raw)
  } catch {
    return null
  }
}

export function saveAutosaveSnapshot(s: ExplorerSnapshotV1) {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(LS_EXPLORER_AUTOSAVE, JSON.stringify(s))
  } catch {
    /* kuota penuh / modus pribadi */
  }
}

export function loadFavorites(): ExplorerFavoriteV1[] {
  if (typeof localStorage === 'undefined') return []
  try {
    const raw = localStorage.getItem(LS_EXPLORER_FAVORITES)
    if (!raw) return []
    const j = JSON.parse(raw) as unknown
    if (!Array.isArray(j)) return []
    const out: ExplorerFavoriteV1[] = []
    for (const it of j) {
      if (!it || typeof it !== 'object') continue
      const e = it as Record<string, unknown>
      if (typeof e.id !== 'string' || typeof e.name !== 'string' || typeof e.createdAt !== 'string') continue
      const snap = parseExplorerSnapshotJson(JSON.stringify(e.snapshot))
      if (!snap) continue
      out.push({ id: e.id, name: e.name, createdAt: e.createdAt, snapshot: snap })
    }
    return out
  } catch {
    return []
  }
}

export function saveFavorites(list: ExplorerFavoriteV1[]) {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(LS_EXPLORER_FAVORITES, JSON.stringify(list))
  } catch {
    /* ignore */
  }
}

export const HRIS_FILTER_JSON_START = '<<<HRIS_FILTER_JSON>>>'
export const HRIS_FILTER_JSON_END = '<<<END_HRIS_FILTER_JSON>>>'

/** Mencari teks JSON snapshot v1 di dalam string (mis. hasil ekstrak PDF). */
export function extractExplorerJsonText(raw: string): string | null {
  const normalized = raw
    .replace(/\u00ad/g, '')
    .replace(/[\u200b-\u200d\ufeff]/g, '')
    .replace(/\r\n/g, '\n')

  const markedStart = normalized.indexOf(HRIS_FILTER_JSON_START)
  if (markedStart >= 0) {
    const after = normalized.slice(markedStart + HRIS_FILTER_JSON_START.length)
    const endIdx = after.indexOf(HRIS_FILTER_JSON_END)
    const chunk = (endIdx >= 0 ? after.slice(0, endIdx) : after).trim()
    const parsed = tryParseSnapshotText(chunk)
    if (parsed) return parsed
  }

  const trimmed = normalized.trim()
  if (trimmed.startsWith('{')) {
    const parsed = tryParseSnapshotText(trimmed)
    if (parsed) return parsed
  }

  for (const candidate of findBalancedJsonObjects(normalized)) {
    const parsed = tryParseSnapshotText(candidate)
    if (parsed) return parsed
  }

  return null
}

function findBalancedJsonObjects(text: string): string[] {
  const results: string[] = []
  let i = 0
  while (i < text.length) {
    if (text[i] !== '{') {
      i++
      continue
    }
    const start = i
    let depth = 0
    let inString = false
    let escape = false
    let closed = false
    for (let j = i; j < text.length; j++) {
      const ch = text[j]!
      if (inString) {
        if (escape) escape = false
        else if (ch === '\\') escape = true
        else if (ch === '"') inString = false
        continue
      }
      if (ch === '"') {
        inString = true
        continue
      }
      if (ch === '{') depth++
      else if (ch === '}') {
        depth--
        if (depth === 0) {
          results.push(text.slice(start, j + 1))
          i = j + 1
          closed = true
          break
        }
      }
    }
    if (!closed) i++
  }
  return results
}

export function downloadBlob(filename: string, bytes: Uint8Array, mime: string) {
  const blob = new Blob([bytes as BlobPart], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export function downloadJson(filename: string, text: string) {
  const blob = new Blob([text], { type: 'application/json;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
