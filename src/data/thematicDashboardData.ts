/** Data ilustrasi dashboard tematik — konteks Kementerian Keuangan RI (bukan data resmi). */

export const KEMENKEU_UNITS = [
  'Seluruh Kemenkeu',
  'Sekretariat Jenderal',
  'Direktorat Jenderal Pajak',
  'Direktorat Jenderal Bea dan Cukai',
  'Badan Kebijakan Fiskal',
  'Direktorat Jenderal Perbendaharaan',
  'Direktorat Jenderal Anggaran',
  'Direktorat Jenderal Stabilitas Jasa Keuangan',
] as const

export type ThematicUnitId = (typeof KEMENKEU_UNITS)[number]

export const THEMATIC_YEARS = [2022, 2023, 2024, 2025] as const
export type ThematicYear = (typeof THEMATIC_YEARS)[number]

const UNIT_SHORT: Record<ThematicUnitId, string> = {
  'Seluruh Kemenkeu': 'Agregat',
  'Sekretariat Jenderal': 'Sekjen',
  'Direktorat Jenderal Pajak': 'DJP',
  'Direktorat Jenderal Bea dan Cukai': 'DJBC',
  'Badan Kebijakan Fiskal': 'BKF',
  'Direktorat Jenderal Perbendaharaan': 'DJKN',
  'Direktorat Jenderal Anggaran': 'DJA',
  'Direktorat Jenderal Stabilitas Jasa Keuangan': 'DJK',
}

export function unitShortLabel(unit: ThematicUnitId): string {
  return UNIT_SHORT[unit] ?? unit
}

/** Headcount per unit (basis 2024, skala ilustrasi). */
const HEADCOUNT_BASE: Record<ThematicUnitId, number> = {
  'Seluruh Kemenkeu': 84200,
  'Sekretariat Jenderal': 4200,
  'Direktorat Jenderal Pajak': 38500,
  'Direktorat Jenderal Bea dan Cukai': 24800,
  'Badan Kebijakan Fiskal': 2100,
  'Direktorat Jenderal Perbendaharaan': 6200,
  'Direktorat Jenderal Anggaran': 4800,
  'Direktorat Jenderal Stabilitas Jasa Keuangan': 3600,
}

const YEAR_GROWTH: Record<ThematicYear, number> = {
  2022: 0.94,
  2023: 0.97,
  2024: 1,
  2025: 1.02,
}

export function headcountForUnitYear(unit: ThematicUnitId, year: ThematicYear): number {
  const base = HEADCOUNT_BASE[unit] ?? 0
  return Math.round(base * YEAR_GROWTH[year])
}

export function headcountTrend(unit: ThematicUnitId) {
  return THEMATIC_YEARS.map((y) => ({
    tahun: String(y),
    jumlah: headcountForUnitYear(unit, y),
  }))
}

export function headcountByUnit(year: ThematicYear) {
  return KEMENKEU_UNITS.filter((u) => u !== 'Seluruh Kemenkeu').map((u) => ({
    unit: unitShortLabel(u),
    unitFull: u,
    jumlah: headcountForUnitYear(u, year),
  }))
}

export type JenisPegawaiSlice = { name: string; value: number; color: string }

export function jenisPegawaiComposition(unit: ThematicUnitId, year: ThematicYear): JenisPegawaiSlice[] {
  const total = headcountForUnitYear(unit, year)
  const ratios =
    unit === 'Direktorat Jenderal Pajak'
      ? { PNS: 0.72, PPPK: 0.18, CPNS: 0.06, Kontrak: 0.04 }
      : unit === 'Direktorat Jenderal Bea dan Cukai'
        ? { PNS: 0.68, PPPK: 0.22, CPNS: 0.05, Kontrak: 0.05 }
        : { PNS: 0.65, PPPK: 0.24, CPNS: 0.07, Kontrak: 0.04 }
  return [
    { name: 'PNS', value: Math.round(total * ratios.PNS), color: '#1d6fd6' },
    { name: 'PPPK', value: Math.round(total * ratios.PPPK), color: '#0d9488' },
    { name: 'CPNS', value: Math.round(total * ratios.CPNS), color: '#7c3aed' },
    { name: 'Kontrak', value: Math.round(total * ratios.Kontrak), color: '#d97706' },
  ]
}

export function genderComposition(unit: ThematicUnitId, year: ThematicYear) {
  const total = headcountForUnitYear(unit, year)
  const malePct = unit === 'Direktorat Jenderal Bea dan Cukai' ? 0.58 : 0.54
  return [
    { name: 'Laki-laki', value: Math.round(total * malePct), color: '#2563eb' },
    { name: 'Perempuan', value: Math.round(total * (1 - malePct)), color: '#ec4899' },
  ]
}

export function eselonDistribution(unit: ThematicUnitId, year: ThematicYear) {
  const total = headcountForUnitYear(unit, year)
  const structural = unit === 'Seluruh Kemenkeu' ? 0.12 : 0.15
  const levels = [
    { name: 'Eselon I–II', pct: 0.02 },
    { name: 'Eselon III', pct: 0.05 },
    { name: 'Eselon IV', pct: 0.05 },
    { name: 'Fungsional', pct: 0.48 },
    { name: 'Pelaksana', pct: 0.4 - structural * 0.3 },
  ]
  const scale = total * structural / 0.12
  return levels.map((l, i) => ({
    name: l.name,
    jumlah: Math.round(scale * l.pct * (1 + (year - 2024) * 0.01)),
    fill: ['#1e3a5f', '#1d6fd6', '#38bdf8', '#059669', '#d97706'][i],
  }))
}

export function penugasanByType(unit: ThematicUnitId, year: ThematicYear) {
  const base = Math.round(headcountForUnitYear(unit, year) * 0.08)
  return [
    { jenis: 'Penugasan LN', jumlah: Math.round(base * 0.12) },
    { jenis: 'Perwakilan', jumlah: Math.round(base * 0.28) },
    { jenis: 'Tim Percepatan', jumlah: Math.round(base * 0.35) },
    { jenis: 'Satker Lain', jumlah: Math.round(base * 0.25) },
  ]
}

export function tugasBelajarStatus(unit: ThematicUnitId, year: ThematicYear) {
  const n = Math.max(40, Math.round(headcountForUnitYear(unit, year) * 0.015))
  return [
    { status: 'Sedang studi', jumlah: Math.round(n * 0.42), color: '#1d6fd6' },
    { status: 'Selesai (linear)', jumlah: Math.round(n * 0.38), color: '#059669' },
    { status: 'Alih bidang', jumlah: Math.round(n * 0.12), color: '#d97706' },
    { status: 'Pembatalan', jumlah: Math.round(n * 0.08), color: '#94a3b8' },
  ]
}

export function kinerjaPerilaku(unit: ThematicUnitId, year: ThematicYear) {
  const pool = Math.round(headcountForUnitYear(unit, year) * 0.95)
  return [
    { kelas: 'Sangat baik', jumlah: Math.round(pool * 0.22), color: '#059669' },
    { kelas: 'Baik', jumlah: Math.round(pool * 0.48), color: '#1d6fd6' },
    { kelas: 'Cukup', jumlah: Math.round(pool * 0.24), color: '#d97706' },
    { kelas: 'Perlu peningkatan', jumlah: Math.round(pool * 0.06), color: '#dc2626' },
  ]
}

const UNIT_DISCIPLINE_FACTOR: Partial<Record<ThematicUnitId, number>> = {
  'Direktorat Jenderal Pajak': 0.28,
  'Direktorat Jenderal Bea dan Cukai': 0.24,
  'Sekretariat Jenderal': 0.12,
}

export function disiplinTrend(unit: ThematicUnitId) {
  const factor = unit === 'Seluruh Kemenkeu' ? 1 : (UNIT_DISCIPLINE_FACTOR[unit] ?? 0.16)
  return THEMATIC_YEARS.map((y, i) => ({
    tahun: String(y),
    ringan: Math.round(120 * factor * (1 - i * 0.08)),
    sedang: Math.round(45 * factor * (1 - i * 0.1)),
    berat: Math.round(12 * factor * (1 - i * 0.12)),
  }))
}

export function pendidikanTerakhir(unit: ThematicUnitId, year: ThematicYear) {
  const t = headcountForUnitYear(unit, year)
  return [
    { tingkat: 'S3', jumlah: Math.round(t * 0.04) },
    { tingkat: 'S2', jumlah: Math.round(t * 0.18) },
    { tingkat: 'S1/D-IV', jumlah: Math.round(t * 0.52) },
    { tingkat: 'D-III ke bawah', jumlah: Math.round(t * 0.26) },
  ]
}

export function generasiPegawai(unit: ThematicUnitId, year: ThematicYear) {
  const t = headcountForUnitYear(unit, year)
  return [
    { generasi: 'Gen Z', jumlah: Math.round(t * 0.14) },
    { generasi: 'Milenial', jumlah: Math.round(t * 0.42) },
    { generasi: 'Gen X', jumlah: Math.round(t * 0.32) },
    { generasi: 'Baby Boomer', jumlah: Math.round(t * 0.12) },
  ]
}

export function suksesiReadiness(unit: ThematicUnitId) {
  const structural = Math.round(headcountForUnitYear(unit, 2024) * 0.12)
  return [
    { status: 'Siap now', jumlah: Math.round(structural * 0.35), color: '#059669' },
    { status: 'Siap 1–2 th', jumlah: Math.round(structural * 0.4), color: '#1d6fd6' },
    { status: 'Perlu pengembangan', jumlah: Math.round(structural * 0.25), color: '#d97706' },
  ]
}

export const EXECUTIVE_HIGHLIGHTS = [
  'Pertumbuhan headcount 2024–2025 terkendali (+2% YoY) dengan prioritas penempatan di DJP dan DJBC.',
  'Rasio PPPK tertinggi di unit pendapatan negara; Sekjen dan BKF didominasi PNS struktural.',
  'Program suksesi eselon: 75% posisi kunci memiliki minimal satu kandidat siap pakai.',
  'Penugasan lintas unit meningkat 8% untuk proyek transformasi digital perpajakan.',
] as const

export function filterNote(unit: ThematicUnitId, year: ThematicYear): string {
  return `${unit === 'Seluruh Kemenkeu' ? 'Agregat Kemenkeu' : unitShortLabel(unit)} · Tahun ${year}`
}
