export const THEMATIC_SECTIONS = [
  { id: 'executive-summary', label: 'Executive Summary' },
  { id: 'statistik-umum', label: 'Statistik Umum' },
  { id: 'statistik-talenta-jabatan', label: 'Statistik Talenta dan Jabatan' },
  { id: 'statistik-pegawai-penugasan', label: 'Statistik Pegawai Penugasan' },
  { id: 'statistik-tugas-belajar', label: 'Statistik Tugas Belajar' },
  { id: 'statistik-karakter-disiplin', label: 'Statistik Karakter dan Disiplin' },
] as const

export type ThematicSectionId = (typeof THEMATIC_SECTIONS)[number]['id']
export type DashboardKind = 'demografi' | 'tematik'

export function thematicSectionLabel(id: ThematicSectionId): string {
  return THEMATIC_SECTIONS.find((s) => s.id === id)?.label ?? id
}
