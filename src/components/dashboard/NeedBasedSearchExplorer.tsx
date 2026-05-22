import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type DragEvent,
  type WheelEvent,
} from 'react'
import {
  Activity,
  BadgeCheck,
  BarChart2,
  BookMarked,
  BookOpen,
  BriefcaseBusiness,
  Building2,
  Cake,
  Eye,
  EyeOff,
  CalendarCheck,
  CalendarClock,
  ClipboardCheck,
  Filter,
  GitBranch,
  Globe2,
  GraduationCap,
  History,
  Home,
  Hourglass,
  Landmark,
  Layers,
  Library,
  Map as MapIcon,
  MapPin,
  Medal,
  NotebookPen,
  Plane,
  Scale,
  ScanSearch,
  School,
  ScrollText,
  StickyNote,
  Star,
  Target,
  Trophy,
  TrendingUp,
  Users,
  X,
} from 'lucide-react'
import {
  AC_YEARS,
  AGE_RANGE_BUCKETS,
  BIRTH_CITIES,
  BIRTH_YEARS,
  CKP_BANDS,
  EDUCATION_INSTITUTIONS,
  EDUCATION_PROGRAM_BANDS,
  GRADUATION_YEARS,
  GRADING_CLASSES,
  JABATAN_TIER_KEMENKEU,
  JENIS_JABATAN_TYPES,
  JPM_RANGE_BANDS,
  JOB_TITLE_SAMPLES,
  LAST_EDUCATION_LEVELS,
  MAJOR_FIELDS,
  NKP_BANDS,
  NP_CRITERIA,
  ORG_UNIT_TYPES,
  PANGKAT_SAMPLES,
  PERSONNEL_TAGS,
  PPKP_CRITERIA,
  RETIREMENT_YEARS,
  STATUS_PEGAWAI_OPTIONS,
  STUDY_LOCATIONS,
  STUDY_PROGRAMS,
  TENURE_BUCKETS,
} from './explorerDemoConstants'
import {
  downloadExplorerSnapshotPdf,
  importExplorerSnapshotFromPdf,
} from '../../lib/explorerPdf'
import type { ExplorerPdfChartSlide } from '../../lib/explorerChartPdf'
import {
  downloadJson,
  loadAutosaveSnapshot,
  loadFavorites,
  parseExplorerSnapshotJson,
  saveAutosaveSnapshot,
  saveFavorites,
  type ExplorerFavoriteV1,
  type ExplorerSnapshotV1,
} from '../../lib/explorerPersist'
import { ExplorerPersistenceBar } from './ExplorerPersistenceBar'
import { IndonesiaGeoMap } from './geo/IndonesiaGeoMap'
import { PROVINCE_HUBS } from '../../lib/indonesiaGeoData'
import type { GeoMapLevel } from '../../lib/indonesiaGeoData'
import { CombinedApexChart } from './charts/CombinedApexChart'

export type DimId =
  | 'gender'
  | 'employeeType'
  | 'city'
  | 'religion'
  | 'province'
  | 'grade'
  | 'island'
  | 'rankLevel'
  | 'education'
  | 'generation'
  | 'ageRange'
  | 'birthPlace'
  | 'birthYear'
  | 'pangkatDetail'
  | 'jabatanTier'
  | 'jobTitle'
  | 'jabatanType'
  | 'serviceStatus'
  | 'tenure'
  | 'retireYear'
  | 'orgType'
  | 'personnelNote'
  | 'eduLast'
  | 'eduBand'
  | 'major'
  | 'studyProgram'
  | 'school'
  | 'gradYear'
  | 'studyLoc'
  | 'jpmBand'
  | 'performanceGrade'
  | 'ckpBand'
  | 'nkpBand'
  | 'ppkpCriteria'
  | 'npCriteria'
  | 'acYear'
export type EmployeeProfile = {
  name: string
  nip: string
  gender: 'Laki-laki' | 'Perempuan'
  unit: string
  jabatan: string
  eselon: string
  pangkatGol: string
  statusPegawai: string
  agama: string
  tempatTanggalLahir: string
  alamatDomisili: string
  emailDinas: string
  teleponDinas: string
  tmtCpns: string
  tmtJabatan: string
  pendidikanTerakhir: string
  riwayat: string[]
}

export type EmployeeRow = {
  key: string
  name: string
  unit: string
  gender: 'Laki-laki' | 'Perempuan'
  jenisPegawai: JenisPegawai
  golongan: 'II' | 'III' | 'IV'
  pulau: string
  jenjangPegawai: string
  lokasiKerja: 'Kantor pusat' | 'Kantor vertikal/cabang'
  pendidikan: string
  kondisiLulusan: string
  generasi: string
  /** Kota penempatan (mock, selaras panel Kota) */
  kota: string
  agama: string
  provinsi: string
  /** Jabatan struktural ilustrasi (Kemenkeu); kosong jika bukan eselon I–IV. */
  jabatanStruktural: string
  usiaRentang: string
  tempatLahir: string
  tahunLahir: string
  pangkatDetail: string
  jabatanTier: string
  jabatanNama: string
  jenisJabatan: string
  statusPegawai: string
  masaKerjaRentang: string
  tahunPensiun: string
  unitEselon1Tipe: string
  keteranganPegawai: string
  pendidikanTerakhir: string
  jenjangPendidikanKelompok: string
  jurusan: string
  programStudi: string
  lembagaPendidikan: string
  tahunLulus: string
  lokasiPendidikan: string
  jpmRange: string
  kelasJabatan: string
  ckpBucket: string
  nkpBucket: string
  kriteriaPpkp: string
  kriteriaNp: string
  tahunAc: string
}

export type DynamicEmployeesPayload = {
  title: string
  summary: string
  filtersLabel: string
  rows: EmployeeRow[]
}

/** Ikon bilah dimensi — satu jenis per dimensi, tidak boleh duplikat. */
export type DimGlyphIcon =
  | 'gender'
  | 'employeeType'
  | 'mapPin'
  | 'book'
  | 'land'
  | 'grade'
  | 'medal'
  | 'globe2'
  | 'home'
  | 'cake'
  | 'users'
  | 'history'
  | 'layers'
  | 'landmark'
  | 'badgeCheck'
  | 'gitBranch'
  | 'activity'
  | 'hourglass'
  | 'calendarClock'
  | 'building2'
  | 'stickyNote'
  | 'notebookPen'
  | 'school'
  | 'library'
  | 'bookMarked'
  | 'scrollText'
  | 'graduationCap'
  | 'calendarCheck'
  | 'plane'
  | 'target'
  | 'scale'
  | 'clipboardCheck'
  | 'barChart2'
  | 'star'
  | 'trophy'
  | 'scanSearch'

/** Katalog dimensi (selaras dengan bilah di Beranda — boleh diimpor halaman lain) */
export const DIMENSIONS: {
  id: DimId
  label: string
  hint: string
  icon: DimGlyphIcon
}[] = [
  { id: 'gender', label: 'Jenis kelamin', hint: 'Laki & perempuan (nasional)', icon: 'gender' },
  { id: 'employeeType', label: 'Jenis pegawai', hint: 'PNS, PPPK, CPNS, kontrak', icon: 'employeeType' },
  { id: 'grade', label: 'Golongan', hint: 'Golongan II, III, IV (ringkas)', icon: 'grade' },
  { id: 'pangkatDetail', label: 'Golongan / pangkat', hint: 'Pangkat rinci (contoh)', icon: 'medal' },
  { id: 'island', label: 'Pulau', hint: 'Persebaran pegawai per pulau', icon: 'globe2' },
  { id: 'province', label: 'Provinsi', hint: 'Wilayah kerja (mempengaruhi pilihan kota)', icon: 'land' },
  { id: 'city', label: 'Kota', hint: 'Kota penempatan dalam provinsi terpilih', icon: 'mapPin' },
  { id: 'birthPlace', label: 'Tempat lahir', hint: 'Kota/kabupaten kelahiran', icon: 'home' },
  { id: 'birthYear', label: 'Tahun lahir', hint: 'Distribusi tahun lahir (ilustrasi)', icon: 'cake' },
  { id: 'ageRange', label: 'Usia (rentang)', hint: 'Kelompok usia pegawai', icon: 'users' },
  { id: 'generation', label: 'Generasi', hint: 'Boomers – Gen Z (rentang lahir)', icon: 'history' },
  { id: 'religion', label: 'Agama', hint: 'Islam, Kristen Protestan, Katolik, dll.', icon: 'book' },
  { id: 'rankLevel', label: 'Jenjang pegawai', hint: 'Eselon, fungsional, pelaksana', icon: 'layers' },
  { id: 'jabatanTier', label: 'Jenjang jabatan (Kemenkeu)', hint: 'JPT, eselon, fungsional, pelaksana', icon: 'landmark' },
  { id: 'jobTitle', label: 'Jabatan (nama)', hint: 'Nama jabatan spesifik', icon: 'badgeCheck' },
  { id: 'jabatanType', label: 'Jenis jabatan', hint: 'Struktural, fungsional, pelaksana', icon: 'gitBranch' },
  { id: 'serviceStatus', label: 'Status pegawai', hint: 'Aktif, CLTN, tugas belajar, pensiun', icon: 'activity' },
  { id: 'tenure', label: 'Masa kerja', hint: 'Rentang tahun masa kerja', icon: 'hourglass' },
  { id: 'retireYear', label: 'Tahun pensiun', hint: 'Estimasi tahun pensiun', icon: 'calendarClock' },
  { id: 'orgType', label: 'Unit / organisasi', hint: 'Tipe unit Eselon I Kemenkeu (ilustrasi)', icon: 'building2' },
  { id: 'personnelNote', label: 'Keterangan tambahan', hint: 'Titipan, perbantuan, tugas belajar', icon: 'stickyNote' },
  { id: 'education', label: 'Jenjang pendidikan (detail)', hint: 'Lulusan dan kondisi pendidikan', icon: 'notebookPen' },
  { id: 'eduLast', label: 'Pendidikan terakhir', hint: 'SMA/SMK – S3', icon: 'school' },
  { id: 'eduBand', label: 'Kelompok jenjang pendidikan', hint: 'Diploma, sarjana, magister, doktor', icon: 'library' },
  { id: 'major', label: 'Jurusan', hint: 'Bidang studi', icon: 'bookMarked' },
  { id: 'studyProgram', label: 'Program studi', hint: 'Nama prodi', icon: 'scrollText' },
  { id: 'school', label: 'Lembaga pendidikan', hint: 'Universitas / sekolah tinggi', icon: 'graduationCap' },
  { id: 'gradYear', label: 'Tahun lulus', hint: 'Tahun kelulusan terakhir', icon: 'calendarCheck' },
  { id: 'studyLoc', label: 'Lokasi pendidikan', hint: 'Dalam / luar negeri', icon: 'plane' },
  { id: 'jpmBand', label: 'Range JPM', hint: 'Kompetensi (asesmen)', icon: 'target' },
  { id: 'performanceGrade', label: 'Grading (kelas jabatan)', hint: 'Kelas tunjangan ilustrasi', icon: 'scale' },
  { id: 'ckpBand', label: 'CKP', hint: 'Capaian kinerja (kelompok nilai)', icon: 'clipboardCheck' },
  { id: 'nkpBand', label: 'NKP', hint: 'Nilai kinerja pegawai', icon: 'barChart2' },
  { id: 'npCriteria', label: 'Kriteria NP', hint: 'Performa individu', icon: 'star' },
  { id: 'ppkpCriteria', label: 'Kriteria PPKP', hint: 'Prestasi kerja (rentang skor)', icon: 'trophy' },
  { id: 'acYear', label: 'Tahun AC', hint: 'Assessment Center terakhir', icon: 'scanSearch' },
]

const MOCK_ESELON_UNITS = [
  {
    unit: 'Sekretariat Jenderal',
    male: ['Andi Pratama', 'Rizal Hidayat', 'Fajar Nugroho', 'Bima Saputra', 'Yoga Sapri', 'Iqbal Huda'],
    female: ['Siti Nurhaliza', 'Rina Wijaya', 'Dewi Lestari'],
  },
  {
    unit: 'Direktorat Jenderal Pajak',
    male: ['Agus Setiawan', 'Teguh Prakoso', 'Rafli Maulana', 'Doni Kurniawan', 'Naufal Akbar'],
    female: ['Nadia Puspita', 'Putri Maharani', 'Anisa Rahma', 'Lia Anggraini'],
  },
  {
    unit: 'Direktorat Jenderal Bea dan Cukai',
    male: ['Yusuf Pranata', 'Ilham Prasetyo', 'Arif Wicaksono', 'Rian Firmansyah'],
    female: ['Shinta Melati', 'Ayu Lestari'],
  },
  {
    unit: 'Direktorat Jenderal Perbendaharaan',
    male: ['Gilang Ramadhan', 'Bagus Sapto', 'Bayu Pradana'],
    female: ['Intan Permata', 'Salsa Putri', 'Novi Luthfia'],
  },
] as const

/** Jumlah nama dari unit di atas (dipakai untuk mengindeks nama tambahan). */
const MOCK_ROSTER_SEED_COUNT = MOCK_ESELON_UNITS.reduce((n, u) => n + u.male.length + u.female.length, 0)

/** 12 × 8 = 96 nama lengkap ilustrasi (bukan orang tertentu), menggantikan label “ASN ilustrasi N”. */
const SYNTHETIC_NAME_GIVEN = [
  'Ahmad',
  'Siti',
  'Budi',
  'Dewi',
  'Rina',
  'Agus',
  'Maya',
  'Rudi',
  'Lina',
  'Eko',
  'Indah',
  'Joko',
] as const
const SYNTHETIC_NAME_FAMILY = [
  'Wijaya',
  'Santoso',
  'Kusuma',
  'Permana',
  'Gunawan',
  'Pratama',
  'Nugroho',
  'Saputra',
] as const
const DUMMY_ADDITIONAL_FULL_NAMES: readonly string[] = SYNTHETIC_NAME_GIVEN.flatMap((depan) =>
  SYNTHETIC_NAME_FAMILY.map((belakang) => `${depan} ${belakang}`),
)

const MOCK_RELIGION: { name: string; pct: number }[] = [
  { name: 'Islam', pct: 86 },
  { name: 'Kristen Protestan', pct: 5 },
  { name: 'Katolik', pct: 4 },
  { name: 'Hindu', pct: 2 },
  { name: 'Buddha', pct: 2 },
  { name: 'Konghucu', pct: 1 },
] as const

const GOLONGAN_OPTIONS = ['IV', 'III', 'II'] as const
const RANK_LEVEL_OPTIONS = [
  'Eselon I',
  'Eselon II',
  'Eselon III',
  'Eselon IV',
  'Fungsional',
  'Pelaksana',
] as const

type CompositionBreakdownItem = { name: string; value: number; color?: string }

type CombinedBarLayout = 'grouped' | 'stacked'

function groupedColumnLabelCaption(
  xCount: number,
  seriesCount: number,
  layout: CombinedBarLayout,
) {
  if (layout === 'stacked') {
    return 'Kolom bertumpuk = 100% per kategori dimensi 1; label di puncak tumpukan. Detail angka di rincian bawah & tooltip.'
  }
  if (xCount <= 1) return 'Label batang: jumlah dan % dari total grafik.'
  if (seriesCount > 4) return 'Label batang: % per kelompok (grafik padat — angka penuh di rincian data).'
  return 'Label batang: jumlah dan % dalam kelompok kolom (dimensi 1).'
}

function combinedChartMinWidthPx(xCount: number, seriesCount: number, layout: CombinedBarLayout) {
  if (layout === 'stacked') return undefined
  if (seriesCount <= 4) return undefined
  return Math.max(320, xCount * seriesCount * 36)
}

function CompositionBreakdownList({
  items,
  unit = 'pegawai',
}: {
  items: CompositionBreakdownItem[]
  unit?: string
}) {
  const total = items.reduce((s, x) => s + x.value, 0)
  if (items.length === 0 || total === 0) return null
  return (
    <div className="mt-3 border-t border-slate-200/90 pt-3" role="list" aria-label="Rincian komposisi">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-600 sm:text-sm">Rincian data</p>
      <ul className="grid gap-2 sm:grid-cols-2 sm:gap-2.5">
        {items.map((row) => {
          const pct = (row.value / total) * 100
          const pctStr =
            row.value > 0 && pct < 0.05
              ? '<0,1%'
              : `${pct.toLocaleString('id-ID', { maximumFractionDigits: 1, minimumFractionDigits: 1 })}%`
          return (
            <li
              key={row.name}
              className="flex items-start gap-2.5 rounded-lg bg-slate-50/90 px-2.5 py-2 text-sm leading-snug text-slate-800"
            >
              <span
                className="mt-1 h-3 w-3 shrink-0 rounded-full ring-1 ring-slate-900/10"
                style={{ backgroundColor: row.color ?? '#94a3b8' }}
                aria-hidden
              />
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-navy-900">{row.name}</div>
                <div className="mt-0.5 tabular-nums text-slate-600">
                  <span className="font-medium text-navy-800">{row.value.toLocaleString('id-ID')}</span> {unit}
                  <span className="mx-1 text-slate-400">·</span>
                  <span className="font-semibold text-[#1d6fd6]">{pctStr}</span>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
      <p className="mt-2.5 text-xs tabular-nums text-slate-600 sm:text-sm">
        Total kategori di grafik: <span className="font-semibold text-navy-900">{total.toLocaleString('id-ID')}</span> {unit}
      </p>
    </div>
  )
}

const ESELON_RANKS = ['Eselon I', 'Eselon II', 'Eselon III', 'Eselon IV'] as const

/** Contoh jabatan per tingkat eselon (ilustrasi lingkup Kementerian Keuangan). */
const JABATAN_STRUKTURAL: Record<(typeof ESELON_RANKS)[number], readonly string[]> = {
  'Eselon I': [
    'Sekretaris Jenderal',
    'Inspektur Jenderal',
    'Direktur Jenderal Pajak',
    'Direktur Jenderal Bea dan Cukai',
    'Kepala Badan Kebijakan Fiskal',
    'Deputi Sekretaris Jenderal',
  ],
  'Eselon II': [
    'Sekretaris Direktorat Jenderal',
    'Direktur Penindakan dan Penyidikan',
    'Kepala Biro Umum',
    'Kepala Biro Kepegawaian',
    'Inspektur Wilayah',
    'Kepala Pusat Data dan Informasi',
  ],
  'Eselon III': [
    'Kepala Subdirektorat',
    'Kepala Bagian Tata Usaha',
    'Kepala Seksi Evaluasi',
    'Perencana Ahli Madya',
    'Analis Kebijakan Ahli Madya',
    'Kepala Kantor Wilayah',
  ],
  'Eselon IV': [
    'Kepala Subbagian',
    'Analis Kepegawaian Ahli Muda',
    'Penelaah Teknis Kebijakan',
    'Statistik Ahli Muda',
    'Operator Strategi Keuangan',
    'Koordinator Lapangan',
  ],
}
/** Selaras label slide “jenjang pendidikan” (ilustrasi). */
const EDUCATION_OPTIONS = ['s.d. SMA', 'D-I', 'D-II', 'D-III', 'D-IV/S1', 'S2', 'S3'] as const
const EDUCATION_STATUS_OPTIONS = ['Linear', 'Sedang studi lanjut', 'Alih bidang'] as const
const GENERATION_OPTIONS = [
  'Baby Boomers (lahir 1946–1964)',
  'Gen X (lahir 1965–1980)',
  'Milenial / Gen Y (lahir 1981–1996)',
  'Gen Z (lahir 1997–2012)',
] as const

const JENIS_PEGAWAI = ['PNS', 'PPPK', 'Kontrak', 'CPNS'] as const
type JenisPegawai = (typeof JENIS_PEGAWAI)[number]

function hashIndex(value: string, mod: number) {
  let h = 0
  for (let i = 0; i < value.length; i += 1) h = (h * 31 + value.charCodeAt(i)) % 100000
  return h % mod
}

type DemoProfile = Pick<
  EmployeeRow,
  | 'jenisPegawai'
  | 'golongan'
  | 'pulau'
  | 'jenjangPegawai'
  | 'pendidikan'
  | 'kondisiLulusan'
  | 'generasi'
  | 'kota'
  | 'agama'
  | 'provinsi'
  | 'usiaRentang'
  | 'tempatLahir'
  | 'tahunLahir'
  | 'pangkatDetail'
  | 'jabatanTier'
  | 'jabatanNama'
  | 'jenisJabatan'
  | 'statusPegawai'
  | 'masaKerjaRentang'
  | 'tahunPensiun'
  | 'unitEselon1Tipe'
  | 'keteranganPegawai'
  | 'pendidikanTerakhir'
  | 'jenjangPendidikanKelompok'
  | 'jurusan'
  | 'programStudi'
  | 'lembagaPendidikan'
  | 'tahunLulus'
  | 'lokasiPendidikan'
  | 'jpmRange'
  | 'kelasJabatan'
  | 'ckpBucket'
  | 'nkpBucket'
  | 'kriteriaPpkp'
  | 'kriteriaNp'
  | 'tahunAc'
>

function mapUnitToOrgEselon1(unit: string): string {
  if (unit.includes('Sekretariat')) return ORG_UNIT_TYPES[0]
  if (unit.includes('Pajak')) return ORG_UNIT_TYPES[2]
  if (unit.includes('Bea dan Cukai')) return ORG_UNIT_TYPES[3]
  if (unit.includes('Perbendaharaan')) return ORG_UNIT_TYPES[4]
  const i = hashIndex(unit, ORG_UNIT_TYPES.length)
  return ORG_UNIT_TYPES[i] ?? ORG_UNIT_TYPES[0]
}

/** Saat menyusun opsi filter chart untuk suatu dimensi, abaikan filter legacy dimensi itu sendiri. */
function legacyOmitForDim(
  dim: DimId,
): Partial<
  Record<
    'gender' | 'jenis' | 'grade' | 'island' | 'rank' | 'education' | 'educationStatus' | 'generation' | 'city' | 'religion' | 'province',
    true
  >
> {
  switch (dim) {
    case 'gender':
      return { gender: true }
    case 'employeeType':
      return { jenis: true }
    case 'grade':
      return { grade: true }
    case 'island':
      return { island: true }
    case 'rankLevel':
      return { rank: true }
    case 'education':
      return { education: true, educationStatus: true }
    case 'generation':
      return { generation: true }
    case 'city':
      return { city: true }
    case 'religion':
      return { religion: true }
    case 'province':
      return { province: true }
    default:
      return {}
  }
}

function getEmployeeFacetValue(emp: EmployeeRow, dim: DimId): string {
  switch (dim) {
    case 'ageRange':
      return emp.usiaRentang
    case 'birthPlace':
      return emp.tempatLahir
    case 'birthYear':
      return emp.tahunLahir
    case 'pangkatDetail':
      return emp.pangkatDetail
    case 'jabatanTier':
      return emp.jabatanTier
    case 'jobTitle':
      return emp.jabatanNama
    case 'jabatanType':
      return emp.jenisJabatan
    case 'serviceStatus':
      return emp.statusPegawai
    case 'tenure':
      return emp.masaKerjaRentang
    case 'retireYear':
      return emp.tahunPensiun
    case 'orgType':
      return emp.unitEselon1Tipe
    case 'personnelNote':
      return emp.keteranganPegawai
    case 'eduLast':
      return emp.pendidikanTerakhir
    case 'eduBand':
      return emp.jenjangPendidikanKelompok
    case 'major':
      return emp.jurusan
    case 'studyProgram':
      return emp.programStudi
    case 'school':
      return emp.lembagaPendidikan
    case 'gradYear':
      return emp.tahunLulus
    case 'studyLoc':
      return emp.lokasiPendidikan
    case 'jpmBand':
      return emp.jpmRange
    case 'performanceGrade':
      return emp.kelasJabatan
    case 'ckpBand':
      return emp.ckpBucket
    case 'nkpBand':
      return emp.nkpBucket
    case 'ppkpCriteria':
      return emp.kriteriaPpkp
    case 'npCriteria':
      return emp.kriteriaNp
    case 'acYear':
      return emp.tahunAc
    case 'gender':
      return emp.gender
    case 'employeeType':
      return emp.jenisPegawai
    case 'grade':
      // Selaraskan dengan label chart/filter: "Gol. IV", dst.
      return `Gol. ${emp.golongan}`
    case 'island':
      return emp.pulau
    case 'rankLevel':
      return emp.jenjangPegawai
    case 'education':
      return emp.pendidikan
    case 'generation':
      return emp.generasi
    case 'city':
      return emp.kota
    case 'religion':
      return emp.agama
    case 'province':
      return emp.provinsi
    default:
      return ''
  }
}

const COMBINED_CHART_MAX_CATS = 6
const COMBINED_CHART_MAX_EXTRA_DIMS = 2
const COMBINED_CHART_MAX_CATS_3WAY = 4
/** Maks. kombinasi dim2·dim3 — lebih sedikit agar kolom/stack tidak rapat. */
const COMBINED_CHART_MAX_SERIES = 6
const COMBINED_BAR_PALETTE = [
  '#0369a1',
  '#0d9488',
  '#7c3aed',
  '#d97706',
  '#db2777',
  '#059669',
  '#2563eb',
  '#64748b',
  '#0ea5e9',
  '#84cc16',
]

const TEMPORAL_CHART_DIMS = new Set<DimId>(['birthYear', 'retireYear', 'acYear', 'gradYear'])

/** Dimensi yang memakai geochart Indonesia (bukan chart batang/garis biasa). */
const GEO_CHART_DIMS = new Set<DimId>(['island', 'province', 'city'])

function isTemporalChartDim(dim: DimId) {
  return TEMPORAL_CHART_DIMS.has(dim)
}

function isGeoChartDim(dim: DimId) {
  return GEO_CHART_DIMS.has(dim)
}

function sortTemporalCategories(labels: string[]) {
  return [...labels].sort((a, b) => {
    const na = Number.parseInt(a.replace(/\D/g, ''), 10)
    const nb = Number.parseInt(b.replace(/\D/g, ''), 10)
    if (Number.isFinite(na) && Number.isFinite(nb)) return na - nb
    return a.localeCompare(b, 'id')
  })
}

function pickTopFacetCategories(
  rows: EmployeeRow[],
  dim: DimId,
  options: string[],
  limit: number,
): string[] {
  return options
    .map((name) => ({
      name,
      count: rows.filter((e) => getEmployeeFacetValue(e, dim) === name).length,
    }))
    .filter((x) => x.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, limit)
    .map((x) => x.name)
}

function buildDimOnlyChartData(
  dimId: DimId,
  employeeRows: EmployeeRow[],
  dimFilterOptions: Partial<Record<DimId, string[]>>,
  isChartValueVisible: (dim: DimId, value: string) => boolean,
  showChartTrend: boolean,
): Pick<ExplorerPdfChartSlide, 'empty' | 'chartData' | 'maxValue' | 'colors' | 'mode' | 'layout'> {
  if (isGeoChartDim(dimId)) {
    return { empty: true, chartData: [['Kategori', 'Jumlah']], mode: 'grouped' }
  }
  const allOpts = (dimFilterOptions[dimId] ?? []).filter((n) => isChartValueVisible(dimId, n))
  const opts = pickTopFacetCategories(employeeRows, dimId, allOpts, COMBINED_CHART_MAX_CATS)
  if (opts.length === 0) {
    return { empty: true, chartData: [['Kategori', 'Jumlah']], mode: 'grouped' }
  }
  if (showChartTrend && isTemporalChartDim(dimId)) {
    const optsT = sortTemporalCategories(opts)
    const counts = new Map<string, number>()
    for (const emp of employeeRows) {
      const t = getEmployeeFacetValue(emp, dimId)
      if (!optsT.includes(t)) continue
      counts.set(t, (counts.get(t) ?? 0) + 1)
    }
    const chartData: (string | number)[][] = [['Periode', 'Jumlah']]
    for (const t of optsT) chartData.push([t, counts.get(t) ?? 0])
    const flatVals = chartData.slice(1).map((r) => r[1] as number)
    return {
      empty: false,
      mode: 'trend',
      chartData,
      maxValue: Math.max(1, ...flatVals),
      colors: [COMBINED_BAR_PALETTE[0]!],
    }
  }
  const counts = new Map<string, number>()
  for (const emp of employeeRows) {
    const a = getEmployeeFacetValue(emp, dimId)
    if (!opts.includes(a)) continue
    counts.set(a, (counts.get(a) ?? 0) + 1)
  }
  const chartData: (string | number)[][] = [['Kategori', 'Jumlah']]
  for (const a of opts) chartData.push([a, counts.get(a) ?? 0])
  const flatVals = chartData.slice(1).map((r) => r[1] as number)
  return {
    empty: false,
    mode: 'grouped',
    chartData,
    maxValue: Math.max(1, ...flatVals),
    colors: [COMBINED_BAR_PALETTE[0]!],
  }
}

const PROVINCE_HUB_COUNT = PROVINCE_HUBS.length

/** 126 = kelipatan 7 (jenjang pendidikan) dan 6 (jenjang jabatan); habis dibagi jumlah provinsi hub. */
const DEMO_EMPLOYEE_COUNT = 126

/**
 * Satu profil per indeks dengan irisan antar-dimensi yang “baik” untuk filter AND.
 * Provinsi, kota, dan pulau selalu dari satu hub yang sama (tidak ada Jakarta + Jawa Barat pada orang yang sama).
 * Jenis pegawai mengikuti rasio ~10:11:9 (diskalakan ke 42 / 46 / 38).
 */
function buildMockDemoProfiles(): DemoProfile[] {
  const rows: DemoProfile[] = []
  for (let g = 0; g < DEMO_EMPLOYEE_COUNT; g += 1) {
    const jenis: JenisPegawai = g % 4 === 0 ? 'PNS' : g % 4 === 1 ? 'PPPK' : g % 4 === 2 ? 'Kontrak' : 'CPNS'
    const hub = PROVINCE_HUBS[g % PROVINCE_HUB_COUNT]
    rows.push({
      jenisPegawai: jenis,
      golongan: GOLONGAN_OPTIONS[g % 3],
      pulau: hub.pulau,
      jenjangPegawai: RANK_LEVEL_OPTIONS[g % 6],
      pendidikan: EDUCATION_OPTIONS[(g * 3) % 7],
      kondisiLulusan: EDUCATION_STATUS_OPTIONS[(g * 2 + 1) % 3],
      generasi: GENERATION_OPTIONS[g % 4],
      kota: hub.kota,
      agama: MOCK_RELIGION[g % MOCK_RELIGION.length].name,
      provinsi: hub.provinsi,
      usiaRentang: AGE_RANGE_BUCKETS[g % AGE_RANGE_BUCKETS.length],
      tempatLahir: BIRTH_CITIES[g % BIRTH_CITIES.length],
      tahunLahir: BIRTH_YEARS[g % BIRTH_YEARS.length],
      pangkatDetail: PANGKAT_SAMPLES[g % PANGKAT_SAMPLES.length],
      jabatanTier: JABATAN_TIER_KEMENKEU[g % JABATAN_TIER_KEMENKEU.length],
      jabatanNama: JOB_TITLE_SAMPLES[g % JOB_TITLE_SAMPLES.length],
      jenisJabatan: JENIS_JABATAN_TYPES[g % JENIS_JABATAN_TYPES.length],
      statusPegawai: STATUS_PEGAWAI_OPTIONS[g % STATUS_PEGAWAI_OPTIONS.length],
      masaKerjaRentang: TENURE_BUCKETS[g % TENURE_BUCKETS.length],
      tahunPensiun: RETIREMENT_YEARS[g % RETIREMENT_YEARS.length],
      unitEselon1Tipe: ORG_UNIT_TYPES[g % ORG_UNIT_TYPES.length],
      keteranganPegawai: PERSONNEL_TAGS[g % PERSONNEL_TAGS.length],
      pendidikanTerakhir: LAST_EDUCATION_LEVELS[g % LAST_EDUCATION_LEVELS.length],
      jenjangPendidikanKelompok: EDUCATION_PROGRAM_BANDS[g % EDUCATION_PROGRAM_BANDS.length],
      jurusan: MAJOR_FIELDS[g % MAJOR_FIELDS.length],
      programStudi: STUDY_PROGRAMS[g % STUDY_PROGRAMS.length],
      lembagaPendidikan: EDUCATION_INSTITUTIONS[g % EDUCATION_INSTITUTIONS.length],
      tahunLulus: GRADUATION_YEARS[g % GRADUATION_YEARS.length],
      lokasiPendidikan: STUDY_LOCATIONS[g % STUDY_LOCATIONS.length],
      jpmRange: JPM_RANGE_BANDS[g % JPM_RANGE_BANDS.length],
      kelasJabatan: GRADING_CLASSES[g % GRADING_CLASSES.length],
      ckpBucket: CKP_BANDS[g % CKP_BANDS.length],
      nkpBucket: NKP_BANDS[g % NKP_BANDS.length],
      kriteriaPpkp: PPKP_CRITERIA[g % PPKP_CRITERIA.length],
      kriteriaNp: NP_CRITERIA[g % NP_CRITERIA.length],
      tahunAc: AC_YEARS[g % AC_YEARS.length],
    })
  }
  return rows
}

function buildMockEmployeeRoster(): Array<{
  unit: string
  name: string
  gender: 'Laki-laki' | 'Perempuan'
}> {
  const out: Array<{ unit: string; name: string; gender: 'Laki-laki' | 'Perempuan' }> = []
  for (const u of MOCK_ESELON_UNITS) {
    for (const name of u.male) out.push({ unit: u.unit, name, gender: 'Laki-laki' })
    for (const name of u.female) out.push({ unit: u.unit, name, gender: 'Perempuan' })
  }
  while (out.length < DEMO_EMPLOYEE_COUNT) {
    const u = MOCK_ESELON_UNITS[out.length % MOCK_ESELON_UNITS.length]
    const idx = out.length - MOCK_ROSTER_SEED_COUNT
    const name =
      idx < DUMMY_ADDITIONAL_FULL_NAMES.length
        ? DUMMY_ADDITIONAL_FULL_NAMES[idx]
        : `Pegawai ${out.length + 1}`
    out.push({
      unit: u.unit,
      name,
      gender: out.length % 5 < 2 ? 'Perempuan' : 'Laki-laki',
    })
  }
  return out
}

const MOCK_EMPLOYEE_ROSTER = buildMockEmployeeRoster()
const MOCK_DEMO_PROFILES = buildMockDemoProfiles()
if (MOCK_EMPLOYEE_ROSTER.length !== MOCK_DEMO_PROFILES.length) {
  throw new Error('MOCK_EMPLOYEE_ROSTER dan MOCK_DEMO_PROFILES harus sama panjangnya')
}

/** Data pegawai frontend yang dipakai lintas halaman (dashboard, AI simulation, dsb). */
export function getFrontendEmployeeRows(): EmployeeRow[] {
  return MOCK_EMPLOYEE_ROSTER.map((row, i) => {
    const key = `${row.unit}::${row.name}`
    const lokasiKerja =
      hashIndex(`${key}-office`, 100) % 3 === 0 ? ('Kantor pusat' as const) : ('Kantor vertikal/cabang' as const)
    const p = MOCK_DEMO_PROFILES[i]
    if (!p) throw new Error('MOCK_DEMO_PROFILES tidak selaras MOCK_EMPLOYEE_ROSTER')
    const jr = p.jenjangPegawai
    let jabatanStruktural = ''
    if ((ESELON_RANKS as readonly string[]).includes(jr)) {
      const list = JABATAN_STRUKTURAL[jr as (typeof ESELON_RANKS)[number]]
      jabatanStruktural = list[i % list.length]
    }
    const orgTipe = mapUnitToOrgEselon1(row.unit)
    return {
      key,
      name: row.name,
      unit: row.unit,
      gender: row.gender,
      ...p,
      unitEselon1Tipe: orgTipe,
      lokasiKerja,
      jabatanStruktural,
    }
  })
}

type Props = {
  // no props
}

export function NeedBasedSearchExplorer(_: Props) {
  const sidebarScrollRef = useRef<HTMLElement | null>(null)
  const detailScrollRef = useRef<HTMLDivElement | null>(null)
  const [stagedDims, setStagedDims] = useState<DimId[]>(() => [])
  const activeDims = useMemo(() => new Set(stagedDims), [stagedDims])
  const [focusedDim, setFocusedDim] = useState<DimId | null>(null)
  const activeViewDim = useMemo(() => {
    if (focusedDim && stagedDims.includes(focusedDim)) return focusedDim
    return stagedDims[0] ?? null
  }, [focusedDim, stagedDims])
  const [showDimSidebar, setShowDimSidebar] = useState(true)
  const [showPilihanSidebar, setShowPilihanSidebar] = useState(true)
  /** Ringkas = tampil sebagian daftar dimensi (hemat ruang). */
  const [dimListExpanded, setDimListExpanded] = useState(true)
  /** Dimensi disembunyikan dari daftar (bukan dihapus dari ruang pilihan). */
  const [hiddenDimIds, setHiddenDimIds] = useState<Set<DimId>>(() => new Set())
  const [showHiddenDimsList, setShowHiddenDimsList] = useState(false)
  const [draggingDimId, setDraggingDimId] = useState<DimId | null>(null)
  const [dropZoneActive, setDropZoneActive] = useState(false)
  /** Filter isi dimensi untuk tampilan chart: dimensi -> nilai yang dicentang. */
  const [chartValueFilters, setChartValueFilters] = useState<Partial<Record<DimId, Set<string>>>>({})
  const [chartFilterPanelOpen, setChartFilterPanelOpen] = useState(false)
  /** Dimensi kedua pada chart gabungan (dimensi pertama = activeViewDim). */
  /** Maks. 2 dimensi chart (dimensi 2 & 3); dimensi 1 = kartu aktif di ruang pilihan. */
  const [combinedChartDims, setCombinedChartDims] = useState<DimId[]>([])
  const [showChartTrend, setShowChartTrend] = useState(false)
  const [combinedDimBSearch, setCombinedDimBSearch] = useState('')
  const [combinedDimBPanelOpen, setCombinedDimBPanelOpen] = useState(false)

  const toggleCombinedChartDim = useCallback((id: DimId) => {
    setCombinedChartDims((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id)
      if (prev.length >= COMBINED_CHART_MAX_EXTRA_DIMS) return prev
      return [...prev, id]
    })
  }, [])

  /** Dimensi yang dipakai chart gabungan (dimensi 1 + hingga 2 chart dimensi). */
  const chartFilterDims = useMemo(() => {
    const ids: DimId[] = []
    if (activeViewDim) ids.push(activeViewDim)
    for (const id of combinedChartDims) {
      if (id !== activeViewDim && !ids.includes(id)) ids.push(id)
    }
    return ids
  }, [activeViewDim, combinedChartDims])

  const [showFilteredEmployees, setShowFilteredEmployees] = useState(false)
  const [genderPicked, setGenderPicked] = useState<'laki' | 'perempuan' | 'both' | null>(null)
  const [jenisPegawaiPicks, setJenisPegawaiPicks] = useState<Set<JenisPegawai>>(() => new Set())
  const [cityPicks, setCityPicks] = useState<Set<string>>(() => new Set())
  const [religionPicks, setReligionPicks] = useState<Set<string>>(() => new Set())
  const [provPicks, setProvPicks] = useState<Set<string>>(() => new Set())
  const [gradePicks, setGradePicks] = useState<Set<string>>(() => new Set())
  const [islandPicks, setIslandPicks] = useState<Set<string>>(() => new Set())
  const [geoMapLevel, setGeoMapLevel] = useState<GeoMapLevel>('provinsi')
  const [rankPicks, setRankPicks] = useState<Set<string>>(() => new Set())
  const [educationPicks, setEducationPicks] = useState<Set<string>>(() => new Set())
  const [educationStatusPicks, setEducationStatusPicks] = useState<Set<string>>(() => new Set())
  const [generationPicks, setGenerationPicks] = useState<Set<string>>(() => new Set())

  /** Drill-down dari grafik komposisi (ketuk segmen); digabung dengan AND di atas subset filter sidebar. */
  const [compositionPickGender, setCompositionPickGender] = useState<'Laki-laki' | 'Perempuan' | null>(null)
  const [compositionPickRole, setCompositionPickRole] = useState<'struktural' | 'fungsional' | 'pelaksana' | null>(null)
  const [compositionPickRank, setCompositionPickRank] = useState<string | null>(null)
  /** Drill-down kedua: jabatan struktural dalam tingkat eselon yang dipilih pada grafik. */
  const [compositionPickJabatan, setCompositionPickJabatan] = useState<string | null>(null)

  /** Batang jenjang → donut peran: agar highlight kedua grafik selaras. */
  useEffect(() => {
    if (!compositionPickRank) return
    if (compositionPickRank === 'Fungsional') {
      setCompositionPickRole('fungsional')
    } else if (compositionPickRank === 'Pelaksana') {
      setCompositionPickRole('pelaksana')
    } else if ((ESELON_RANKS as readonly string[]).includes(compositionPickRank)) {
      setCompositionPickRole('struktural')
    }
  }, [compositionPickRank])

  /** Donut peran → batang jenjang: Fungsional/Pelaksana memilih batang yang sama; struktural mempertahankan eselon atau mengosongkan batang. */
  useEffect(() => {
    if (!compositionPickRole) return
    if (compositionPickRole === 'fungsional') {
      setCompositionPickRank('Fungsional')
    } else if (compositionPickRole === 'pelaksana') {
      setCompositionPickRank('Pelaksana')
    } else {
      setCompositionPickRank((r) =>
        r && (ESELON_RANKS as readonly string[]).includes(r) ? r : null,
      )
    }
  }, [compositionPickRole])

  /** Drill-down jabatan hanya untuk eselon; jika jenjang bukan eselon, reset. */
  useEffect(() => {
    if (!compositionPickRank || !(ESELON_RANKS as readonly string[]).includes(compositionPickRank)) {
      setCompositionPickJabatan(null)
    }
  }, [compositionPickRank])

  useEffect(() => {
    if (!activeDims.has('gender')) {
      setGenderPicked(null)
    }
    if (!activeDims.has('employeeType')) {
      setJenisPegawaiPicks(new Set())
    }
    if (!activeDims.has('city')) {
      setCityPicks(new Set())
    }
    if (!activeDims.has('religion')) setReligionPicks(new Set())
    if (!activeDims.has('province')) setProvPicks(new Set())
    if (!activeDims.has('grade')) setGradePicks(new Set())
    if (!activeDims.has('island')) setIslandPicks(new Set())
    if (!activeDims.has('rankLevel')) setRankPicks(new Set())
    if (!activeDims.has('education')) {
      setEducationPicks(new Set())
      setEducationStatusPicks(new Set())
    }
    if (!activeDims.has('generation')) setGenerationPicks(new Set())
  }, [activeDims])

  useEffect(() => {
    if (activeDims.has('gender') && genderPicked === null) {
      setGenderPicked('both')
    }
  }, [activeDims, genderPicked])

  const removeDim = useCallback((id: DimId) => {
    setStagedDims((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : prev))
  }, [])

  const addStagedDim = useCallback((id: DimId) => {
    setStagedDims((prev) => (prev.includes(id) ? prev : [...prev, id]))
  }, [])

  const activeDimsKey = [...stagedDims].sort().join(',')
  useEffect(() => {
    setFocusedDim((f) => {
      if (f && activeDims.has(f)) return f
      return DIMENSIONS.find((d) => activeDims.has(d.id))?.id ?? null
    })
  }, [activeDimsKey, activeDims])

  const clearCompositionChartPicks = useCallback(() => {
    setCompositionPickGender(null)
    setCompositionPickRole(null)
    setCompositionPickRank(null)
    setCompositionPickJabatan(null)
  }, [])

  const clearAllDims = useCallback(() => {
    setStagedDims([])
    setCombinedChartDims([])
    setShowChartTrend(false)
    setChartValueFilters({})
    setChartFilterPanelOpen(false)
    setShowFilteredEmployees(false)
    setFocusedDim(null)
    setGenderPicked(null)
    clearCompositionChartPicks()
    setJenisPegawaiPicks(new Set())
    setCityPicks(new Set())
    setReligionPicks(new Set())
    setProvPicks(new Set())
    setGradePicks(new Set())
    setIslandPicks(new Set())
    setRankPicks(new Set())
    setEducationPicks(new Set())
    setEducationStatusPicks(new Set())
    setGenerationPicks(new Set())
  }, [clearCompositionChartPicks])

  const explorerSnapshot: ExplorerSnapshotV1 = useMemo(() => {
    const chartValueFiltersOut: Record<string, string[]> = {}
    for (const dim of chartFilterDims) {
      const set = chartValueFilters[dim]
      if (set && set.size > 0) chartValueFiltersOut[dim] = [...set]
    }
    return {
      v: 1,
      activeDims: [...stagedDims],
      focusedDim,
      showDimSidebar,
      genderPicked,
      jenisPegawaiPicks: [...jenisPegawaiPicks],
      cityPicks: [...cityPicks],
      religionPicks: [...religionPicks],
      provPicks: [...provPicks],
      gradePicks: [...gradePicks],
      islandPicks: [...islandPicks],
      rankPicks: [...rankPicks],
      educationPicks: [...educationPicks],
      educationStatusPicks: [...educationStatusPicks],
      generationPicks: [...generationPicks],
      compositionPickGender,
      compositionPickRole,
      compositionPickRank,
      compositionPickJabatan,
      combinedChartDims: [...combinedChartDims],
      showChartTrend,
      chartValueFilters: chartValueFiltersOut,
    }
  }, [
    stagedDims,
    focusedDim,
    showDimSidebar,
    genderPicked,
    jenisPegawaiPicks,
    cityPicks,
    religionPicks,
    provPicks,
    gradePicks,
    islandPicks,
    rankPicks,
    educationPicks,
    educationStatusPicks,
    generationPicks,
    compositionPickGender,
    compositionPickRole,
    compositionPickRank,
    compositionPickJabatan,
    combinedChartDims,
    showChartTrend,
    chartValueFilters,
    chartFilterDims,
  ])

  const applySnapshot = useCallback((snap: ExplorerSnapshotV1) => {
    const dimOk = (d: string): d is DimId => DIMENSIONS.some((x) => x.id === d)
    const jp = new Set(
      snap.jenisPegawaiPicks.filter((x): x is JenisPegawai =>
        (JENIS_PEGAWAI as readonly string[]).includes(x),
      ),
    )
    const focus = snap.focusedDim && dimOk(snap.focusedDim) ? snap.focusedDim : null
    setStagedDims(snap.activeDims.filter(dimOk))
    setFocusedDim(focus)
    setShowDimSidebar(snap.showDimSidebar)
    setGenderPicked(snap.genderPicked)
    setJenisPegawaiPicks(jp)
    setCityPicks(new Set(snap.cityPicks))
    setReligionPicks(new Set(snap.religionPicks))
    setProvPicks(new Set(snap.provPicks))
    setGradePicks(new Set(snap.gradePicks))
    setIslandPicks(new Set(snap.islandPicks))
    setRankPicks(new Set(snap.rankPicks))
    setEducationPicks(new Set(snap.educationPicks))
    setEducationStatusPicks(new Set(snap.educationStatusPicks))
    setGenerationPicks(new Set(snap.generationPicks))
    setCompositionPickGender(snap.compositionPickGender)
    setCompositionPickRole(snap.compositionPickRole)
    setCompositionPickRank(snap.compositionPickRank)
    setCompositionPickJabatan(snap.compositionPickJabatan ?? null)

    let chartDims: DimId[] = []
    if (snap.combinedChartDims?.length) {
      chartDims = snap.combinedChartDims.filter(dimOk).slice(0, COMBINED_CHART_MAX_EXTRA_DIMS)
    } else {
      const fromActive = snap.activeDims
        .filter(dimOk)
        .filter((id) => id !== focus)
        .filter((id) => (focus && isGeoChartDim(focus) ? true : !isGeoChartDim(id)))
      chartDims = fromActive.slice(0, COMBINED_CHART_MAX_EXTRA_DIMS) as DimId[]
    }
    const chartDimsFinal = chartDims.filter((id) => id !== focus)
    setCombinedChartDims(chartDimsFinal)

    setShowChartTrend(Boolean(snap.showChartTrend))

    const chartDimsForFilter = new Set<DimId>()
    if (focus) chartDimsForFilter.add(focus)
    for (const id of chartDimsFinal) chartDimsForFilter.add(id)

    const filters: Partial<Record<DimId, Set<string>>> = {}
    if (snap.chartValueFilters) {
      for (const [dim, values] of Object.entries(snap.chartValueFilters)) {
        if (dimOk(dim) && chartDimsForFilter.has(dim) && values.length > 0) {
          filters[dim] = new Set(values)
        }
      }
    }
    setChartValueFilters(filters)
  }, [])

  const [favorites, setFavorites] = useState<ExplorerFavoriteV1[]>(() => loadFavorites())
  const [persistReady, setPersistReady] = useState(false)
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null)

  useEffect(() => {
    const snap = loadAutosaveSnapshot()
    if (snap) applySnapshot(snap)
    setPersistReady(true)
  }, [applySnapshot])

  useEffect(() => {
    if (!persistReady) return
    const id = window.setTimeout(() => {
      saveAutosaveSnapshot(explorerSnapshot)
      setLastSavedAt(new Date())
    }, 450)
    return () => window.clearTimeout(id)
  }, [explorerSnapshot, persistReady])

  useEffect(() => {
    saveFavorites(favorites)
  }, [favorites])

  const addFavorite = useCallback(
    (name: string) => {
      setFavorites((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          name,
          createdAt: new Date().toISOString(),
          snapshot: explorerSnapshot,
        },
      ])
    },
    [explorerSnapshot],
  )

  /** Hub setelah filter pulau (provinsi–kota yang masih mungkin untuk pulau terpilih). */
  const hubsSetelahPulau = useMemo(() => {
    if (islandPicks.size === 0) return [...PROVINCE_HUBS]
    return PROVINCE_HUBS.filter((h) => islandPicks.has(h.pulau))
  }, [islandPicks])

  /** Hub dalam lingkup geo: pulau → provinsi → kota (semua harus selaras). */
  const hubsLingkupGeo = useMemo(() => {
    let hubs = islandPicks.size === 0 ? [...PROVINCE_HUBS] : PROVINCE_HUBS.filter((h) => islandPicks.has(h.pulau))
    if (provPicks.size > 0) {
      hubs = hubs.filter((h) => provPicks.has(h.provinsi))
    }
    return hubs
  }, [islandPicks, provPicks])

  useEffect(() => {
    if (islandPicks.size === 0 && provPicks.size === 0) return
    const allowed = new Set<string>(hubsLingkupGeo.map((h) => h.kota))
    setCityPicks((prev) => {
      const next = new Set([...prev].filter((k) => allowed.has(k)))
      if (next.size === prev.size && [...next].every((k) => prev.has(k))) return prev
      return next
    })
  }, [hubsLingkupGeo, islandPicks.size, provPicks.size])

  /** Provinsi yang tidak lagi pada pulau terpilih dikeluarkan dari pilihan. */
  useEffect(() => {
    if (islandPicks.size === 0) return
    const allowedProv = new Set<string>(hubsSetelahPulau.map((h) => h.provinsi))
    setProvPicks((prev) => {
      const next = new Set([...prev].filter((p) => allowedProv.has(p)))
      if (next.size === prev.size && [...next].every((p) => prev.has(p))) return prev
      return next
    })
  }, [islandPicks, hubsSetelahPulau])

  const anyDim = stagedDims.length > 0

  const toggleIslandPick = useCallback(
    (pulau: string) => {
      setIslandPicks((prev) => {
        const next = new Set(prev)
        if (next.has(pulau)) next.delete(pulau)
        else next.add(pulau)
        return next
      })
      if (!stagedDims.includes('island')) addStagedDim('island')
    },
    [addStagedDim, stagedDims],
  )

  const toggleProvincePick = useCallback(
    (provinsi: string) => {
      setProvPicks((prev) => {
        const next = new Set(prev)
        if (next.has(provinsi)) next.delete(provinsi)
        else next.add(provinsi)
        return next
      })
      if (!stagedDims.includes('province')) addStagedDim('province')
    },
    [addStagedDim, stagedDims],
  )

  const toggleCityPick = useCallback(
    (kota: string) => {
      setCityPicks((prev) => {
        const next = new Set(prev)
        if (next.has(kota)) next.delete(kota)
        else next.add(kota)
        return next
      })
      if (!stagedDims.includes('city')) addStagedDim('city')
    },
    [addStagedDim, stagedDims],
  )

  const clearGeoFilters = useCallback(() => {
    setIslandPicks(new Set())
    setProvPicks(new Set())
    setCityPicks(new Set())
  }, [])

  const onExplorerWheel = useCallback((e: WheelEvent<HTMLDivElement>) => {
    if (window.innerWidth < 1024) return
    const target = e.target as Node
    const overSidebar = !!sidebarScrollRef.current && sidebarScrollRef.current.contains(target)
    const scroller = overSidebar ? sidebarScrollRef.current : detailScrollRef.current
    if (!scroller) return
    e.preventDefault()
    scroller.scrollTop += e.deltaY
  }, [])

  const onDimDragStart = useCallback((e: DragEvent<HTMLButtonElement>, id: DimId) => {
    e.dataTransfer.setData('text/dim-id', id)
    e.dataTransfer.effectAllowed = 'copy'
    setDraggingDimId(id)
  }, [])

  const onDimDragEnd = useCallback(() => {
    setDraggingDimId(null)
    setDropZoneActive(false)
  }, [])

  const onDropZoneDragOver = useCallback((e: DragEvent<HTMLDivElement>) => {
    if (!draggingDimId) return
    e.preventDefault()
    e.dataTransfer.dropEffect = 'copy'
    setDropZoneActive(true)
  }, [draggingDimId])

  const onDropZoneDragLeave = useCallback(() => {
    setDropZoneActive(false)
  }, [])

  const onDropZoneDrop = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault()
      const id = e.dataTransfer.getData('text/dim-id') as DimId
      if (!DIMENSIONS.some((d) => d.id === id)) return
      addStagedDim(id)
      setFocusedDim(id)
      setDropZoneActive(false)
      setDraggingDimId(null)
    },
    [addStagedDim],
  )

  /** Fallback: drop dimensi di area kanan mana pun tetap menambahkan ke ruang pilihan. */
  const onDetailPaneDragOver = useCallback((e: DragEvent<HTMLDivElement>) => {
    if (!draggingDimId) return
    e.preventDefault()
    e.dataTransfer.dropEffect = 'copy'
    setDropZoneActive(true)
  }, [draggingDimId])

  const onDetailPaneDrop = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      const id = e.dataTransfer.getData('text/dim-id') as DimId
      if (!DIMENSIONS.some((d) => d.id === id)) return
      e.preventDefault()
      addStagedDim(id)
      setFocusedDim(id)
      setDropZoneActive(false)
      setDraggingDimId(null)
    },
    [addStagedDim],
  )

  const onDetailPaneDragLeave = useCallback(() => {
    setDropZoneActive(false)
  }, [])

  const allEmployees = useMemo(() => getFrontendEmployeeRows(), [])

  /** Filter legacy (sidebar) saja — dipakai untuk universe opsi facet. */
  const rowMatchesLegacy = useCallback(
    (emp: EmployeeRow, omit: Partial<Record<'gender' | 'jenis' | 'grade' | 'island' | 'rank' | 'education' | 'educationStatus' | 'generation' | 'city' | 'religion' | 'province', true>> = {}) => {
      if (!omit.gender) {
        if (genderPicked === 'laki' && emp.gender !== 'Laki-laki') return false
        if (genderPicked === 'perempuan' && emp.gender !== 'Perempuan') return false
      }
      if (!omit.jenis && jenisPegawaiPicks.size > 0 && !jenisPegawaiPicks.has(emp.jenisPegawai)) return false
      if (!omit.grade && gradePicks.size > 0 && !gradePicks.has(emp.golongan)) return false
      if (!omit.island && islandPicks.size > 0 && !islandPicks.has(emp.pulau)) return false
      if (!omit.rank && rankPicks.size > 0 && !rankPicks.has(emp.jenjangPegawai)) return false
      if (!omit.education && educationPicks.size > 0 && !educationPicks.has(emp.pendidikan)) return false
      if (!omit.educationStatus && educationStatusPicks.size > 0 && !educationStatusPicks.has(emp.kondisiLulusan)) return false
      if (!omit.generation && generationPicks.size > 0 && !generationPicks.has(emp.generasi)) return false
      if (!omit.city && cityPicks.size > 0 && !cityPicks.has(emp.kota)) return false
      if (!omit.religion && religionPicks.size > 0 && !religionPicks.has(emp.agama)) return false
      if (!omit.province && cityPicks.size === 0 && provPicks.size > 0 && !provPicks.has(emp.provinsi)) return false
      return true
    },
    [
      genderPicked,
      jenisPegawaiPicks,
      gradePicks,
      islandPicks,
      rankPicks,
      educationPicks,
      educationStatusPicks,
      generationPicks,
      cityPicks,
      religionPicks,
      provPicks,
    ],
  )

  const facetOptionUniverse = useMemo(() => {
    const u: Partial<Record<DimId, string[]>> = {}
    const st = (dim: DimId, list: readonly string[]) => {
      u[dim] = [...list]
    }
    st('ageRange', AGE_RANGE_BUCKETS)
    st('birthPlace', BIRTH_CITIES)
    st('birthYear', BIRTH_YEARS)
    st('pangkatDetail', PANGKAT_SAMPLES)
    st('jabatanTier', JABATAN_TIER_KEMENKEU)
    st('jobTitle', JOB_TITLE_SAMPLES)
    st('jabatanType', JENIS_JABATAN_TYPES)
    st('serviceStatus', STATUS_PEGAWAI_OPTIONS)
    st('tenure', TENURE_BUCKETS)
    st('retireYear', RETIREMENT_YEARS)
    st('orgType', ORG_UNIT_TYPES)
    st('personnelNote', PERSONNEL_TAGS)
    st('eduLast', LAST_EDUCATION_LEVELS)
    st('eduBand', EDUCATION_PROGRAM_BANDS)
    st('major', MAJOR_FIELDS)
    st('studyProgram', STUDY_PROGRAMS)
    st('school', EDUCATION_INSTITUTIONS)
    st('gradYear', GRADUATION_YEARS)
    st('studyLoc', STUDY_LOCATIONS)
    st('jpmBand', JPM_RANGE_BANDS)
    st('performanceGrade', GRADING_CLASSES)
    st('ckpBand', CKP_BANDS)
    st('nkpBand', NKP_BANDS)
    st('ppkpCriteria', PPKP_CRITERIA)
    st('npCriteria', NP_CRITERIA)
    st('acYear', AC_YEARS)
    st('gender', ['Laki-laki', 'Perempuan'])
    st('employeeType', [...JENIS_PEGAWAI])
    st('grade', GOLONGAN_OPTIONS.map((g) => `Gol. ${g}`))
    return u
  }, [])

  const rowMatches = useCallback(
    (
      emp: EmployeeRow,
      legacyOmit: Partial<Record<'gender' | 'jenis' | 'grade' | 'island' | 'rank' | 'education' | 'educationStatus' | 'generation' | 'city' | 'religion' | 'province', true>> = {},
      omitFacetForDim?: DimId,
    ) => {
      if (!rowMatchesLegacy(emp, legacyOmit)) return false
      for (const dim of chartFilterDims) {
        if (omitFacetForDim === dim) continue
        const filterSet = chartValueFilters[dim]
        if (filterSet === undefined) continue
        // Set kosong = pengguna sengaja kosongkan centang (bukan "belum diinisialisasi")
        if (filterSet.size === 0) return false
        const v = getEmployeeFacetValue(emp, dim)
        if (!filterSet.has(v)) return false
      }
      return true
    },
    [rowMatchesLegacy, chartFilterDims, chartValueFilters],
  )

  const employeeRows = useMemo(() => allEmployees.filter((e) => rowMatches(e)), [allEmployees, rowMatches])

  const gradeOptionsInScope = useMemo(
    () => GOLONGAN_OPTIONS.filter((g) => allEmployees.some((e) => rowMatches(e, { grade: true }) && e.golongan === g)),
    [allEmployees, rowMatches],
  )
  const rankOptionsInScope = useMemo(
    () => RANK_LEVEL_OPTIONS.filter((r) => allEmployees.some((e) => rowMatches(e, { rank: true }) && e.jenjangPegawai === r)),
    [allEmployees, rowMatches],
  )
  const religionOptionsInScope = useMemo(
    () => MOCK_RELIGION.filter((r) => allEmployees.some((e) => rowMatches(e, { religion: true }) && e.agama === r.name)),
    [allEmployees, rowMatches],
  )
  const jenisOptionsInScope = useMemo(
    () => JENIS_PEGAWAI.filter((j) => allEmployees.some((e) => rowMatches(e, { jenis: true }) && e.jenisPegawai === j)),
    [allEmployees, rowMatches],
  )
  const educationOptionsInScope = useMemo(
    () =>
      EDUCATION_OPTIONS.filter((ed) =>
        allEmployees.some((e) => rowMatches(e, { education: true }) && e.pendidikan === ed),
      ),
    [allEmployees, rowMatches],
  )
  const educationStatusOptionsInScope = useMemo(
    () =>
      EDUCATION_STATUS_OPTIONS.filter((s) =>
        allEmployees.some((e) => rowMatches(e, { educationStatus: true }) && e.kondisiLulusan === s),
      ),
    [allEmployees, rowMatches],
  )
  const generationOptionsInScope = useMemo(
    () =>
      GENERATION_OPTIONS.filter((g) =>
        allEmployees.some((e) => rowMatches(e, { generation: true }) && e.generasi === g),
      ),
    [allEmployees, rowMatches],
  )

  useEffect(() => {
    const ok = new Set<string>(gradeOptionsInScope)
    setGradePicks((prev) => {
      const next = new Set([...prev].filter((x) => ok.has(x)))
      if (next.size === prev.size && [...next].every((x) => prev.has(x))) return prev
      return next
    })
  }, [gradeOptionsInScope])

  useEffect(() => {
    const ok = new Set<string>(rankOptionsInScope)
    setRankPicks((prev) => {
      const next = new Set([...prev].filter((x) => ok.has(x)))
      if (next.size === prev.size && [...next].every((x) => prev.has(x))) return prev
      return next
    })
  }, [rankOptionsInScope])

  useEffect(() => {
    const ok = new Set<string>(religionOptionsInScope.map((r) => r.name))
    setReligionPicks((prev) => {
      const next = new Set([...prev].filter((x) => ok.has(x)))
      if (next.size === prev.size && [...next].every((x) => prev.has(x))) return prev
      return next
    })
  }, [religionOptionsInScope])

  useEffect(() => {
    const ok = new Set<string>(jenisOptionsInScope)
    setJenisPegawaiPicks((prev) => {
      const next = new Set([...prev].filter((x) => ok.has(x)))
      if (next.size === prev.size && [...next].every((x) => prev.has(x))) return prev
      return next
    })
  }, [jenisOptionsInScope])

  useEffect(() => {
    const ok = new Set<string>(educationOptionsInScope)
    setEducationPicks((prev) => {
      const next = new Set([...prev].filter((x) => ok.has(x)))
      if (next.size === prev.size && [...next].every((x) => prev.has(x))) return prev
      return next
    })
  }, [educationOptionsInScope])

  useEffect(() => {
    const ok = new Set<string>(educationStatusOptionsInScope)
    setEducationStatusPicks((prev) => {
      const next = new Set([...prev].filter((x) => ok.has(x)))
      if (next.size === prev.size && [...next].every((x) => prev.has(x))) return prev
      return next
    })
  }, [educationStatusOptionsInScope])

  useEffect(() => {
    const ok = new Set<string>(generationOptionsInScope)
    setGenerationPicks((prev) => {
      const next = new Set([...prev].filter((x) => ok.has(x)))
      if (next.size === prev.size && [...next].every((x) => prev.has(x))) return prev
      return next
    })
  }, [generationOptionsInScope])

  const anyFilterActive = anyDim
  const activeViewDimMeta = activeViewDim ? DIMENSIONS.find((x) => x.id === activeViewDim) : undefined

  /** Peta hanya saat kartu aktif (klik) = Pulau, Provinsi, atau Kota — bukan karena dimensi geo lain ikut di ruang pilihan. */
  const showGeoMap = Boolean(activeViewDim && isGeoChartDim(activeViewDim))

  useEffect(() => {
    if (!activeViewDim || !isGeoChartDim(activeViewDim)) return
    if (activeViewDim === 'island') setGeoMapLevel('pulau')
    else if (activeViewDim === 'province') setGeoMapLevel('provinsi')
    else if (activeViewDim === 'city') setGeoMapLevel('kota')
  }, [activeViewDim])

  useEffect(() => {
    if (showGeoMap) return
    if (islandPicks.size === 0 && provPicks.size === 0 && cityPicks.size === 0) return
    setIslandPicks(new Set())
    setProvPicks(new Set())
    setCityPicks(new Set())
  }, [showGeoMap, islandPicks.size, provPicks.size, cityPicks.size])
  const combinedChartDimMetas = useMemo(
    () => combinedChartDims.map((id) => DIMENSIONS.find((x) => x.id === id)).filter(Boolean),
    [combinedChartDims],
  )

  /** Grafik garis tren jika ada dimensi waktu (tahun) di kombinasi chart. */
  const chartTrendEligible = useMemo(() => {
    if (!activeViewDim) return false
    const dimA = activeViewDim
    const extras = combinedChartDims.filter((id) => id !== dimA).slice(0, COMBINED_CHART_MAX_EXTRA_DIMS)
    const hasTime = isTemporalChartDim(dimA) || extras.some(isTemporalChartDim)
    if (!hasTime) return false
    if (extras.length === 0) return isTemporalChartDim(dimA)
    return extras.length === 2 || extras.length === 1
  }, [activeViewDim, combinedChartDims])

  useEffect(() => {
    if (!chartTrendEligible) setShowChartTrend(false)
  }, [chartTrendEligible])
  const combinedDimBCandidates = useMemo(
    () => (activeViewDim ? DIMENSIONS.filter((d) => d.id !== activeViewDim) : DIMENSIONS),
    [activeViewDim],
  )
  const filteredCombinedDimBCandidates = useMemo(() => {
    const q = combinedDimBSearch.trim().toLowerCase()
    if (!q) return combinedDimBCandidates
    return combinedDimBCandidates.filter(
      (d) =>
        d.label.toLowerCase().includes(q) ||
        d.hint.toLowerCase().includes(q) ||
        d.id.toLowerCase().includes(q),
    )
  }, [combinedDimBCandidates, combinedDimBSearch])
  const ruangPilihanHeightClass = 'lg:min-h-[calc(100vh-10rem)]'

  useEffect(() => {
    if (!activeViewDim) return
    setCombinedChartDims((prev) =>
      prev.filter((id) => id !== activeViewDim && combinedDimBCandidates.some((d) => d.id === id)),
    )
  }, [activeViewDim, combinedDimBCandidates])

  useEffect(() => {
    setCombinedDimBSearch('')
  }, [activeViewDim])

  useEffect(() => {
    if (!anyFilterActive) setShowFilteredEmployees(false)
  }, [anyFilterActive])

  const dimsForSidebar = useMemo(() => {
    let list: typeof DIMENSIONS
    if (dimListExpanded) {
      list = [...DIMENSIONS]
    } else {
      const limit = 12
      const picked: typeof DIMENSIONS = []
      const seen = new Set<DimId>()
      const push = (d: (typeof DIMENSIONS)[number] | undefined) => {
        if (!d) return
        if (seen.has(d.id)) return
        seen.add(d.id)
        picked.push(d)
      }
      for (const id of stagedDims) push(DIMENSIONS.find((x) => x.id === id))
      push(focusedDim ? DIMENSIONS.find((x) => x.id === focusedDim) : undefined)
      for (const d of DIMENSIONS) {
        if (picked.length >= limit) break
        push(d)
      }
      list = picked
    }
    return list.filter((d) => !hiddenDimIds.has(d.id))
  }, [dimListExpanded, stagedDims, focusedDim, hiddenDimIds])

  const hiddenDimsForSidebar = useMemo(
    () => DIMENSIONS.filter((d) => hiddenDimIds.has(d.id)),
    [hiddenDimIds],
  )

  const hideDimFromList = useCallback((id: DimId) => {
    setHiddenDimIds((prev) => new Set(prev).add(id))
  }, [])

  const unhideDimFromList = useCallback((id: DimId) => {
    setHiddenDimIds((prev) => {
      const next = new Set(prev)
      next.delete(id)
      return next
    })
  }, [])

  const dimFilterOptions = useMemo<Partial<Record<DimId, string[]>>>(() => {
    const optionsForDim = (dim: DimId): string[] => {
      const legacyOmit = legacyOmitForDim(dim)
      const values = new Set<string>()
      for (const emp of allEmployees) {
        // Opsi filter = nilai yang ada di data (filter sidebar/ruang pilihan), bukan silang filter chart
        // (silang filter chart dengan Set kosong membuat semua dimensi "Belum ada opsi").
        if (!rowMatchesLegacy(emp, legacyOmit)) continue
        const v = getEmployeeFacetValue(emp, dim)
        if (v) values.add(v)
      }
      const fromRows = [...values].sort((a, b) => a.localeCompare(b, 'id'))
      if (fromRows.length > 0) return fromRows
      return facetOptionUniverse[dim] ?? []
    }
    const byDim: Partial<Record<DimId, string[]>> = {}
    for (const d of DIMENSIONS) {
      byDim[d.id] = optionsForDim(d.id)
    }
    return byDim
  }, [allEmployees, rowMatchesLegacy, facetOptionUniverse])

  /** Sinkronkan filter checklist chart hanya untuk dimensi 1 + chart dimensi (bukan seluruh ruang pilihan). */
  useEffect(() => {
    setChartValueFilters((prev) => {
      if (chartFilterDims.length === 0) {
        return Object.keys(prev).length > 0 ? {} : prev
      }
      let changed = false
      const next: Partial<Record<DimId, Set<string>>> = {}
      for (const id of chartFilterDims) {
        const options = dimFilterOptions[id] ?? []
        const prevSet = prev[id]
        if (options.length === 0) {
          next[id] = new Set()
          if (prevSet && prevSet.size > 0) changed = true
          continue
        }
        if (!prevSet || prevSet.size === 0) {
          next[id] = new Set(options)
          changed = true
          continue
        }
        const allowed = new Set(options)
        const pruned = new Set([...prevSet].filter((value) => allowed.has(value)))
        next[id] = pruned.size > 0 ? pruned : new Set(options)
        if (pruned.size !== prevSet.size || next[id].size !== pruned.size) changed = true
      }
      for (const key of Object.keys(prev) as DimId[]) {
        if (!chartFilterDims.includes(key)) changed = true
      }
      return changed ? next : prev
    })
  }, [chartFilterDims, dimFilterOptions])

  const isChartValueVisible = useCallback(
    (dim: DimId, value: string) => {
      const set = chartValueFilters[dim]
      if (!set) return true
      if (set.size === 0) return false
      return set.has(value)
    },
    [chartValueFilters],
  )

  const combinedChartPayload = useMemo(() => {
    if (!activeViewDim) return null
    const dimA = activeViewDim
    const extras = combinedChartDims.filter((id) => id !== dimA).slice(0, COMBINED_CHART_MAX_EXTRA_DIMS)
    const labelA = DIMENSIONS.find((d) => d.id === dimA)?.label ?? dimA
    const extraLabels = extras.map((id) => DIMENSIONS.find((d) => d.id === id)?.label ?? id)
    const catLimitA = extras.length >= 2 ? COMBINED_CHART_MAX_CATS_3WAY : COMBINED_CHART_MAX_CATS
    const allOptsA = (dimFilterOptions[dimA] ?? []).filter((n) => isChartValueVisible(dimA, n))
    const optsA = pickTopFacetCategories(employeeRows, dimA, allOptsA, catLimitA)
    if (optsA.length === 0) {
      return {
        empty: true as const,
        labelA,
        extraLabels,
        dimA,
        extras,
        mode: 'grouped' as const,
        layout: 'grouped' as const,
      }
    }

    const timeDim =
      extras.find(isTemporalChartDim) ?? (isTemporalChartDim(dimA) ? dimA : undefined)
    const useTrend = showChartTrend && !!timeDim

    /** Hanya dimensi 1 (kartu aktif) — tampilkan chart tunggal sebelum dimensi 2/3 dipilih. */
    if (extras.length === 0) {
      if (isGeoChartDim(dimA)) return null

      if (useTrend && timeDim === dimA) {
        const optsT = sortTemporalCategories(
          pickTopFacetCategories(employeeRows, dimA, allOptsA, COMBINED_CHART_MAX_CATS),
        )
        if (optsT.length === 0) {
          return {
            empty: true as const,
            labelA,
            extraLabels,
            dimA,
            extras,
            mode: 'trend' as const,
            layout: 'grouped' as const,
          }
        }
        const counts = new Map<string, number>()
        for (const emp of employeeRows) {
          const t = getEmployeeFacetValue(emp, dimA)
          if (!optsT.includes(t)) continue
          counts.set(t, (counts.get(t) ?? 0) + 1)
        }
        const chartData: (string | number)[][] = [['Periode', 'Jumlah']]
        for (const t of optsT) chartData.push([t, counts.get(t) ?? 0])
        const flatVals = chartData.slice(1).map((r) => r[1] as number)
        const timeLabel = DIMENSIONS.find((d) => d.id === dimA)?.label ?? dimA
        return {
          empty: false as const,
          mode: 'trend' as const,
          labelA,
          extraLabels,
          dimA,
          extras,
          chartData,
          maxV: Math.max(1, ...flatVals),
          colors: [COMBINED_BAR_PALETTE[0]!],
          seriesLabels: ['Jumlah'],
          optsA: optsT,
          layout: 'grouped' as const,
          truncated: allOptsA.length > optsT.length,
          trendNote: `Grafik garis: sumbu X = ${timeLabel}; satu garis = jumlah pegawai per periode.`,
        }
      }

      const counts = new Map<string, number>()
      for (const emp of employeeRows) {
        const a = getEmployeeFacetValue(emp, dimA)
        if (!optsA.includes(a)) continue
        counts.set(a, (counts.get(a) ?? 0) + 1)
      }
      const chartData: (string | number)[][] = [['Kategori', 'Jumlah']]
      for (const a of optsA) chartData.push([a, counts.get(a) ?? 0])
      const flatVals = chartData.slice(1).map((r) => r[1] as number)
      return {
        empty: false as const,
        mode: 'grouped' as const,
        labelA,
        extraLabels,
        dimA,
        extras,
        chartData,
        maxV: Math.max(1, ...flatVals),
        colors: [COMBINED_BAR_PALETTE[0]!],
        seriesLabels: ['Jumlah'],
        optsA,
        layout: 'grouped' as const,
        truncated: allOptsA.length > optsA.length,
      }
    }

    if (extras.length === 1) {
      const dimB = extras[0]!
      const allOptsB = (dimFilterOptions[dimB] ?? []).filter((n) => isChartValueVisible(dimB, n))
      const optsB = pickTopFacetCategories(employeeRows, dimB, allOptsB, COMBINED_CHART_MAX_CATS)
      if (optsB.length === 0) {
        return {
          empty: true as const,
          labelA,
          extraLabels,
          dimA,
          extras,
          mode: 'grouped' as const,
          layout: 'grouped' as const,
        }
      }

      if (useTrend && timeDim) {
        const seriesDim = timeDim === dimB ? dimA : dimB
        const allOptsT =
          timeDim === dimA
            ? optsA
            : (dimFilterOptions[timeDim] ?? []).filter((n) => isChartValueVisible(timeDim, n))
        const allOptsSeries =
          seriesDim === dimA
            ? optsA
            : (dimFilterOptions[seriesDim] ?? []).filter((n) => isChartValueVisible(seriesDim, n))
        const optsT = sortTemporalCategories(
          timeDim === dimA
            ? optsA
            : pickTopFacetCategories(employeeRows, timeDim, allOptsT, COMBINED_CHART_MAX_CATS),
        )
        const optsSeries = pickTopFacetCategories(
          employeeRows,
          seriesDim,
          allOptsSeries,
          COMBINED_CHART_MAX_SERIES,
        )
        if (optsT.length === 0 || optsSeries.length === 0) {
          return {
            empty: true as const,
            labelA,
            extraLabels,
            dimA,
            extras,
            mode: 'trend' as const,
            layout: 'grouped' as const,
          }
        }
        const counts = new Map<string, number>()
        for (const emp of employeeRows) {
          const t = getEmployeeFacetValue(emp, timeDim)
          const s = getEmployeeFacetValue(emp, seriesDim)
          if (!optsT.includes(t) || !optsSeries.includes(s)) continue
          counts.set(`${t}\0${s}`, (counts.get(`${t}\0${s}`) ?? 0) + 1)
        }
        const seriesLabels = optsSeries
        const chartData: (string | number)[][] = [['Periode', ...seriesLabels]]
        for (const t of optsT) {
          const row: (string | number)[] = [t]
          for (const s of optsSeries) row.push(counts.get(`${t}\0${s}`) ?? 0)
          chartData.push(row)
        }
        const flatVals = chartData.slice(1).flatMap((r) => r.slice(1) as number[])
        const timeLabel = DIMENSIONS.find((d) => d.id === timeDim)?.label ?? timeDim
        const seriesLabel = DIMENSIONS.find((d) => d.id === seriesDim)?.label ?? seriesDim
        return {
          empty: false as const,
          mode: 'trend' as const,
          labelA,
          extraLabels,
          dimA,
          extras,
          chartData,
          maxV: Math.max(1, ...flatVals),
          colors: seriesLabels.map((_, i) => COMBINED_BAR_PALETTE[i % COMBINED_BAR_PALETTE.length]),
          seriesLabels,
          optsA,
          layout: 'grouped' as const,
          truncated:
            (timeDim !== dimA && allOptsT.length > optsT.length) ||
            (seriesDim !== dimA && allOptsSeries.length > optsSeries.length),
          trendNote: `Grafik garis: sumbu X = ${timeLabel}; setiap garis = ${seriesLabel}.`,
        }
      }

      const counts = new Map<string, number>()
      for (const emp of employeeRows) {
        const a = getEmployeeFacetValue(emp, dimA)
        const b = getEmployeeFacetValue(emp, dimB)
        if (!optsA.includes(a) || !optsB.includes(b)) continue
        counts.set(`${a}\0${b}`, (counts.get(`${a}\0${b}`) ?? 0) + 1)
      }
      const seriesLabels = optsB
      const chartData: (string | number)[][] = [['Kategori', ...seriesLabels]]
      for (const a of optsA) {
        const row: (string | number)[] = [a]
        for (const b of optsB) row.push(counts.get(`${a}\0${b}`) ?? 0)
        chartData.push(row)
      }
      const flatVals = chartData.slice(1).flatMap((r) => r.slice(1) as number[])
      return {
        empty: false as const,
        mode: 'grouped' as const,
        labelA,
        extraLabels,
        dimA,
        extras,
        chartData,
        maxV: Math.max(1, ...flatVals),
        colors: seriesLabels.map((_, i) => COMBINED_BAR_PALETTE[i % COMBINED_BAR_PALETTE.length]),
        seriesLabels,
        optsA,
        layout: 'grouped' as const,
        truncated: allOptsA.length > optsA.length || allOptsB.length > optsB.length,
      }
    }

    const dimB = extras[0]!
    const dimC = extras[1]!
    const catLimit = COMBINED_CHART_MAX_CATS_3WAY
    const allOptsB = (dimFilterOptions[dimB] ?? []).filter((n) => isChartValueVisible(dimB, n))
    const allOptsC = (dimFilterOptions[dimC] ?? []).filter((n) => isChartValueVisible(dimC, n))
    const optsB = pickTopFacetCategories(employeeRows, dimB, allOptsB, catLimit)
    const optsC = pickTopFacetCategories(employeeRows, dimC, allOptsC, catLimit)
    if (optsB.length === 0 || optsC.length === 0) {
      return {
        empty: true as const,
        labelA,
        extraLabels,
        dimA,
        extras,
        mode: 'grouped' as const,
        layout: 'stacked' as const,
      }
    }

    if (useTrend && timeDim) {
      if (timeDim === dimA) {
        const comboTotals = new Map<string, number>()
        for (const emp of employeeRows) {
          const b = getEmployeeFacetValue(emp, dimB)
          const c = getEmployeeFacetValue(emp, dimC)
          if (!optsB.includes(b) || !optsC.includes(c)) continue
          comboTotals.set(`${b}\0${c}`, (comboTotals.get(`${b}\0${c}`) ?? 0) + 1)
        }
        type SeriesDef = { label: string; b: string; c: string; total: number }
        const seriesDefs: SeriesDef[] = []
        for (const b of optsB) {
          for (const c of optsC) {
            const total = comboTotals.get(`${b}\0${c}`) ?? 0
            if (total > 0) seriesDefs.push({ label: `${b} · ${c}`, b, c, total })
          }
        }
        seriesDefs.sort((x, y) => y.total - x.total)
        const pickedSeries = seriesDefs.slice(0, COMBINED_CHART_MAX_SERIES)
        if (pickedSeries.length === 0) {
          return {
            empty: true as const,
            labelA,
            extraLabels,
            dimA,
            extras,
            mode: 'trend' as const,
            layout: 'grouped' as const,
          }
        }
        const optsT = sortTemporalCategories(optsA)
        const counts = new Map<string, number>()
        for (const emp of employeeRows) {
          const t = getEmployeeFacetValue(emp, dimA)
          const b = getEmployeeFacetValue(emp, dimB)
          const c = getEmployeeFacetValue(emp, dimC)
          if (!optsT.includes(t) || !optsB.includes(b) || !optsC.includes(c)) continue
          for (const s of pickedSeries) {
            if (b !== s.b || c !== s.c) continue
            counts.set(`${t}\0${s.label}`, (counts.get(`${t}\0${s.label}`) ?? 0) + 1)
          }
        }
        const seriesLabels = pickedSeries.map((s) => s.label)
        const chartData: (string | number)[][] = [['Periode', ...seriesLabels]]
        for (const t of optsT) {
          const row: (string | number)[] = [t]
          for (const label of seriesLabels) row.push(counts.get(`${t}\0${label}`) ?? 0)
          chartData.push(row)
        }
        const flatVals = chartData.slice(1).flatMap((r) => r.slice(1) as number[])
        return {
          empty: false as const,
          mode: 'trend' as const,
          labelA,
          extraLabels,
          dimA,
          extras,
          chartData,
          maxV: Math.max(1, ...flatVals),
          colors: seriesLabels.map((_, i) => COMBINED_BAR_PALETTE[i % COMBINED_BAR_PALETTE.length]),
          seriesLabels,
          optsA,
          layout: 'grouped' as const,
          truncated:
            allOptsA.length > optsA.length ||
            allOptsB.length > optsB.length ||
            allOptsC.length > optsC.length ||
            optsB.length * optsC.length > pickedSeries.length,
          trendNote: `Grafik garis: sumbu X = ${labelA}; garis = kombinasi ${extraLabels.join(' · ')} (maks. ${COMBINED_CHART_MAX_SERIES} teratas).`,
        }
      }

      const seriesDim = timeDim === dimB ? dimC : dimB
      const allOptsT = (dimFilterOptions[timeDim] ?? []).filter((n) => isChartValueVisible(timeDim, n))
      const allOptsSeries = (dimFilterOptions[seriesDim] ?? []).filter((n) => isChartValueVisible(seriesDim, n))
      const optsT = sortTemporalCategories(
        pickTopFacetCategories(employeeRows, timeDim, allOptsT, COMBINED_CHART_MAX_CATS),
      )
      const optsSeries = pickTopFacetCategories(employeeRows, seriesDim, allOptsSeries, 5)
      if (optsT.length === 0 || optsSeries.length === 0) {
        return {
          empty: true as const,
          labelA,
          extraLabels,
          dimA,
          extras,
          mode: 'trend' as const,
          layout: 'grouped' as const,
        }
      }
      const counts = new Map<string, number>()
      for (const emp of employeeRows) {
        const a = getEmployeeFacetValue(emp, dimA)
        const t = getEmployeeFacetValue(emp, timeDim)
        const s = getEmployeeFacetValue(emp, seriesDim)
        if (!optsA.includes(a) || !optsT.includes(t) || !optsSeries.includes(s)) continue
        const key = `${t}\0${s}`
        counts.set(key, (counts.get(key) ?? 0) + 1)
      }
      const seriesLabels = optsSeries
      const chartData: (string | number)[][] = [['Periode', ...seriesLabels]]
      for (const t of optsT) {
        const row: (string | number)[] = [t]
        for (const s of optsSeries) row.push(counts.get(`${t}\0${s}`) ?? 0)
        chartData.push(row)
      }
      const flatVals = chartData.slice(1).flatMap((r) => r.slice(1) as number[])
      return {
        empty: false as const,
        mode: 'trend' as const,
        labelA,
        extraLabels,
        dimA,
        extras,
        chartData,
        maxV: Math.max(1, ...flatVals),
        colors: seriesLabels.map((_, i) => COMBINED_BAR_PALETTE[i % COMBINED_BAR_PALETTE.length]),
        seriesLabels,
        optsA,
        truncated:
          allOptsA.length > optsA.length ||
          allOptsB.length > optsB.length ||
          allOptsC.length > optsC.length,
        layout: 'grouped' as const,
        trendNote: `Sumbu X = ${DIMENSIONS.find((d) => d.id === timeDim)?.label ?? timeDim}; garis = ${DIMENSIONS.find((d) => d.id === seriesDim)?.label ?? seriesDim} (agregasi ${labelA}).`,
      }
    }

    const comboTotals = new Map<string, number>()
    for (const emp of employeeRows) {
      const b = getEmployeeFacetValue(emp, dimB)
      const c = getEmployeeFacetValue(emp, dimC)
      if (!optsB.includes(b) || !optsC.includes(c)) continue
      const sk = `${b}\0${c}`
      comboTotals.set(sk, (comboTotals.get(sk) ?? 0) + 1)
    }
    type SeriesDef = { label: string; b: string; c: string; total: number }
    const seriesDefs: SeriesDef[] = []
    for (const b of optsB) {
      for (const c of optsC) {
        const total = comboTotals.get(`${b}\0${c}`) ?? 0
        if (total > 0) seriesDefs.push({ label: `${b} · ${c}`, b, c, total })
      }
    }
    seriesDefs.sort((x, y) => y.total - x.total)
    const pickedSeries = seriesDefs.slice(0, COMBINED_CHART_MAX_SERIES)
    if (pickedSeries.length === 0) {
      return {
        empty: true as const,
        labelA,
        extraLabels,
        dimA,
        extras,
        mode: 'grouped' as const,
        layout: 'stacked' as const,
      }
    }

    const counts = new Map<string, number>()
    for (const emp of employeeRows) {
      const a = getEmployeeFacetValue(emp, dimA)
      const b = getEmployeeFacetValue(emp, dimB)
      const c = getEmployeeFacetValue(emp, dimC)
      if (!optsA.includes(a) || !optsB.includes(b) || !optsC.includes(c)) continue
      for (const s of pickedSeries) {
        if (b !== s.b || c !== s.c) continue
        const key = `${a}\0${s.label}`
        counts.set(key, (counts.get(key) ?? 0) + 1)
      }
    }
    const seriesLabels = pickedSeries.map((s) => s.label)
    const chartData: (string | number)[][] = [['Kategori', ...seriesLabels]]
    for (const a of optsA) {
      const row: (string | number)[] = [a]
      for (const label of seriesLabels) row.push(counts.get(`${a}\0${label}`) ?? 0)
      chartData.push(row)
    }
    const flatVals = chartData.slice(1).flatMap((r) => r.slice(1) as number[])
    const truncatedSeries = optsB.length * optsC.length > pickedSeries.length
    return {
      empty: false as const,
      mode: 'grouped' as const,
      labelA,
      extraLabels,
      dimA,
      extras,
      chartData,
      maxV: Math.max(1, ...flatVals),
      colors: seriesLabels.map((_, i) => COMBINED_BAR_PALETTE[i % COMBINED_BAR_PALETTE.length]),
      seriesLabels,
      optsA,
      layout: 'stacked' as const,
      truncated:
        allOptsA.length > optsA.length ||
        allOptsB.length > optsB.length ||
        allOptsC.length > optsC.length ||
        truncatedSeries,
    }
  }, [activeViewDim, combinedChartDims, dimFilterOptions, employeeRows, isChartValueVisible, showChartTrend])

  const pdfChartSlides = useMemo((): ExplorerPdfChartSlide[] => {
    const slides: ExplorerPdfChartSlide[] = []
    chartFilterDims.forEach((dimId, index) => {
      const meta = DIMENSIONS.find((d) => d.id === dimId)
      const title = meta?.label ?? dimId
      const role =
        index === 0
          ? 'Dimensi 1 — kartu aktif di ruang pilihan'
          : index === 1
            ? 'Dimensi 2 — chart gabungan'
            : 'Dimensi 3 — chart gabungan'
      if (isGeoChartDim(dimId)) {
        slides.push({
          title,
          role,
          geoNote: 'Dimensi wilayah — gunakan peta interaktif di dashboard (tidak digambar ulang di PDF).',
          chartData: [['Wilayah', 'Jumlah']],
          mode: 'grouped',
          empty: true,
        })
        return
      }
      const bundle = buildDimOnlyChartData(
        dimId,
        employeeRows,
        dimFilterOptions,
        isChartValueVisible,
        showChartTrend && index === 0 && isTemporalChartDim(dimId),
      )
      slides.push({ title, role, ...bundle })
    })

    if (
      combinedChartPayload &&
      !combinedChartPayload.empty &&
      'chartData' in combinedChartPayload
    ) {
      const extra = combinedChartPayload.extraLabels.join(' × ')
      slides.push({
        title: extra
          ? `${combinedChartPayload.labelA} × ${extra}`
          : combinedChartPayload.labelA,
        role: 'Chart gabungan (mix dimensi)',
        chartData: combinedChartPayload.chartData,
        mode: combinedChartPayload.mode,
        layout: 'layout' in combinedChartPayload ? combinedChartPayload.layout : 'grouped',
        colors: combinedChartPayload.colors,
        maxValue: combinedChartPayload.maxV,
        empty: false,
      })
    }

    return slides
  }, [
    chartFilterDims,
    employeeRows,
    dimFilterOptions,
    isChartValueVisible,
    showChartTrend,
    combinedChartPayload,
  ])

  const toggleChartValueVisible = useCallback((dim: DimId, value: string) => {
    setChartValueFilters((prev) => {
      const next = { ...prev }
      const base = next[dim] ? new Set(next[dim]) : new Set(dimFilterOptions[dim] ?? [])
      if (base.has(value)) base.delete(value)
      else base.add(value)
      next[dim] = base
      return next
    })
  }, [dimFilterOptions])

  const clearChartValuesForDim = useCallback((dim: DimId) => {
    setChartValueFilters((prev) => ({
      ...prev,
      [dim]: new Set(),
    }))
  }, [])

  const renderCombinedCompositionInsight = () => {
    if (!combinedChartPayload) {
      return (
        <p className="rounded-lg border border-dashed border-slate-200 bg-slate-50/80 px-3 py-6 text-center text-xs text-slate-600">
          Pilih 1–2 dimensi lewat <strong className="font-semibold">Chart dimensi</strong> (maks. 2). Dimensi 1 = kartu aktif di ruang pilihan.
        </p>
      )
    }
    const { labelA, extraLabels, mode } = combinedChartPayload
    const barLayout =
      'layout' in combinedChartPayload ? combinedChartPayload.layout : ('grouped' as CombinedBarLayout)
    const titleExtras = extraLabels.join(' × ')
    const trendNote = 'trendNote' in combinedChartPayload ? combinedChartPayload.trendNote : undefined
    const seriesCount =
      'seriesLabels' in combinedChartPayload ? (combinedChartPayload.seriesLabels?.length ?? 0) : 0
    const optsALen = 'optsA' in combinedChartPayload ? (combinedChartPayload.optsA?.length ?? 0) : 0
    const chartMinWidth =
      mode !== 'trend' && optsALen > 0
        ? combinedChartMinWidthPx(optsALen, seriesCount, barLayout)
        : undefined
    return (
      <section
        className="scroll-mt-3 rounded-xl border border-navy-900/15 bg-gradient-to-b from-slate-50 to-white p-4 shadow-sm ring-1 ring-slate-900/[0.06] sm:p-5"
        aria-label={`Chart gabungan: ${labelA} × ${titleExtras}`}
      >
        <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-200/80 pb-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500 sm:text-sm">
              {extraLabels.length > 0 ? 'Chart gabungan — ASN' : 'Chart dimensi 1 — ASN'}
            </p>
            <h3 className="mt-1 text-base font-bold text-navy-900 sm:text-lg">
              <span className="text-navy-800">{labelA}</span>
              {extraLabels.length > 0 ? (
                <>
                  <span className="mx-1.5 font-normal text-slate-400">×</span>
                  <span className="text-navy-800">{titleExtras}</span>
                </>
              ) : null}
            </h3>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-600">
              {trendNote ??
                (barLayout === 'stacked' && extraLabels.length >= 2
                  ? `Satu kolom per ${labelA}; warna = kombinasi ${extraLabels[0]} · ${extraLabels[1]} (maks. ${COMBINED_CHART_MAX_SERIES} kombinasi teratas, tampilan bertumpuk).`
                  : extraLabels.length >= 2
                    ? `Kolom = ${labelA} (dimensi 1). Warna = kombinasi ${extraLabels[0]} · ${extraLabels[1]}.`
                    : extraLabels.length === 1
                      ? `Kolom = ${labelA} (dimensi 1). Warna = ${extraLabels[0]} (dimensi 2).`
                      : `Distribusi ${labelA} berdasarkan filter aktif. Tambahkan chart dimensi (maks. 2) untuk analisis silang.`)}{' '}
              Angka mengikuti filter saat ini.
            </p>
          </div>
        </div>
        {combinedChartPayload.empty ? (
          <p className="mt-2 rounded-lg border border-dashed border-slate-200 bg-slate-50/80 px-3 py-4 text-center text-xs text-slate-600">
            Tidak ada data untuk kombinasi filter ini.
          </p>
        ) : (
          <div className="mt-3 rounded-lg border border-slate-200 bg-white p-2.5 sm:p-3">
            {combinedChartPayload.truncated ? (
              <p className="mb-1.5 px-1 text-sm leading-snug text-amber-900">
                Menampilkan subset kategori/seri teratas agar grafik tetap terbaca
                {mode === 'trend' ? ' (sumbu waktu & legenda).' : '.'}
              </p>
            ) : null}
            <p className="flex flex-wrap items-center gap-2 px-1 pt-0.5 text-xs font-bold uppercase tracking-wide text-slate-600 sm:text-sm">
              {mode === 'trend' ? (
                <>
                  <span className="inline-flex items-center gap-1 rounded-md bg-[#1d6fd6]/10 px-2 py-0.5 text-[#1d6fd6] ring-1 ring-[#1d6fd6]/25">
                    <TrendingUp className="h-3.5 w-3.5" aria-hidden />
                    Tren per periode
                  </span>
                </>
              ) : barLayout === 'stacked'
                  ? 'Komposisi bertumpuk (3 dimensi)'
                  : extraLabels.length === 0
                    ? 'Distribusi satu dimensi'
                    : 'Distribusi silang (kolom berkelompok)'}
            </p>
            <p className="px-1 text-xs leading-relaxed text-slate-500 sm:text-sm">
              {mode === 'trend'
                ? 'Garis = kategori dimensi non-waktu; sumbu X = periode (tahun).'
                : groupedColumnLabelCaption(
                    optsALen,
                    seriesCount,
                    barLayout,
                  )}
            </p>
            <div
              className={
                chartMinWidth ? 'overflow-x-auto pb-1 [-webkit-overflow-scrolling:touch]' : undefined
              }
            >
              <div
                className={
                  mode === 'trend' || barLayout === 'stacked'
                    ? 'h-[clamp(20rem,42vh,30rem)] sm:h-[clamp(22rem,44vh,32rem)]'
                    : seriesCount > 4 || optsALen > 5
                      ? 'h-[clamp(18rem,38vh,26rem)] sm:h-[clamp(20rem,40vh,28rem)]'
                      : 'h-[clamp(14rem,32vh,20rem)] sm:h-[clamp(16rem,34vh,22rem)]'
                }
                style={chartMinWidth ? { minWidth: chartMinWidth } : undefined}
              >
                <CombinedApexChart
                  chartData={combinedChartPayload.chartData}
                  colors={combinedChartPayload.colors}
                  maxValue={combinedChartPayload.maxV}
                  mode={mode === 'trend' ? 'trend' : 'grouped'}
                  layout={barLayout}
                  height={
                    mode === 'trend'
                      ? 380
                      : barLayout === 'stacked'
                        ? 340
                        : seriesCount > 4 || optsALen > 5
                          ? 300
                          : 280
                  }
                />
              </div>
            </div>
            <CompositionBreakdownList
              items={(() => {
                const items: CompositionBreakdownItem[] = []
                const { chartData, seriesLabels, colors, optsA } = combinedChartPayload
                if (mode === 'trend') {
                  for (let ri = 1; ri < chartData.length; ri++) {
                    const row = chartData[ri]!
                    const x = String(row[0])
                    seriesLabels.forEach((label, si) => {
                      const value = typeof row[si + 1] === 'number' ? (row[si + 1] as number) : 0
                      if (value > 0) {
                        items.push({ name: `${x} · ${label}`, value, color: colors[si] })
                      }
                    })
                  }
                  return items
                }
                for (const a of optsA) {
                  const row = chartData.find((r) => r[0] === a)
                  seriesLabels.forEach((label, bi) => {
                    const value = typeof row?.[bi + 1] === 'number' ? (row[bi + 1] as number) : 0
                    if (value > 0) {
                      items.push({ name: `${a} · ${label}`, value, color: colors[bi] })
                    }
                  })
                }
                items.sort((x, y) => y.value - x.value)
                return items
              })()}
            />
          </div>
        )}
      </section>
    )
  }

  return (
    <div className="space-y-4">
      <header className="border-b border-slate-200/80 pb-4">
        <h2 className="text-base font-semibold tracking-tight text-navy-900 sm:text-lg">
          Cari berdasarkan kebutuhan
        </h2>
        <p className="mt-2 max-w-3xl text-xs leading-relaxed text-slate-600 sm:text-sm">
          <strong className="font-medium text-navy-800">Bisa pilih lebih dari satu</strong> dimensi sekaligus. Di dalam
          Kota, Agama, dan Provinsi Anda juga dapat memilih beberapa pilihan — masing-masing memunculkan kartu
          data ilustrasi (bukan rekap resmi).
        </p>
        <div className="mt-4">
          <ExplorerPersistenceBar
            lastSavedAt={lastSavedAt}
            autoSaveEnabled={persistReady}
            favorites={favorites}
            onAddFavorite={addFavorite}
            onApplyFavorite={(id) => {
              const f = favorites.find((x) => x.id === id)
              if (f) applySnapshot(f.snapshot)
            }}
            onRemoveFavorite={(id) => setFavorites((p) => p.filter((x) => x.id !== id))}
            onExportJson={() =>
              downloadJson(
                `hris-filter-${new Date().toISOString().slice(0, 10)}.json`,
                JSON.stringify(explorerSnapshot, null, 2),
              )
            }
            onExportPdf={() =>
              downloadExplorerSnapshotPdf(
                `hris-laporan-chart-${new Date().toISOString().slice(0, 10)}.pdf`,
                explorerSnapshot,
                pdfChartSlides,
              )
            }
            onImportJson={(text) => {
              const snap = parseExplorerSnapshotJson(text)
              if (!snap) {
                return {
                  ok: false as const,
                  message: 'Berkas tidak valid. Gunakan JSON hasil ekspor dari aplikasi ini (v1).',
                }
              }
              applySnapshot(snap)
              return { ok: true as const }
            }}
            onImportPdf={async (file) => {
              const res = await importExplorerSnapshotFromPdf(file)
              if (!res.ok) return res
              const snap = parseExplorerSnapshotJson(res.json)
              if (!snap) {
                return {
                  ok: false as const,
                  message: 'Data filter di PDF tidak valid.',
                }
              }
              applySnapshot(snap)
              return { ok: true as const }
            }}
          />
        </div>
      </header>

      <div
        className="flex flex-col gap-3 lg:flex-row lg:items-stretch lg:gap-0 lg:overflow-hidden lg:rounded-xl lg:border lg:border-slate-200/90 lg:bg-white lg:shadow-sm lg:ring-1 lg:ring-slate-900/[0.03]"
        onWheel={onExplorerWheel}
      >
        {showDimSidebar ? (
          <aside
            ref={sidebarScrollRef}
            className="flex w-full shrink-0 flex-col self-stretch rounded-xl border border-slate-200/90 bg-[#f4f7fb] p-3 shadow-sm lg:w-[252px] lg:rounded-none lg:border-0 lg:border-r lg:border-slate-200/90 lg:shadow-none lg:ring-0 xl:w-[268px]"
            aria-label="Pilih dimensi pencarian"
          >
            {anyDim ? (
              <button
                type="button"
                onClick={clearAllDims}
                className="mb-2 flex w-full items-center justify-center gap-2 rounded-lg border border-rose-200/90 bg-white py-2 text-xs font-semibold text-rose-800 shadow-sm transition hover:bg-rose-50"
              >
                <X className="h-3.5 w-3.5 shrink-0 opacity-90" />
                Hapus semua dimensi
              </button>
            ) : null}
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/90 pb-2.5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-600">Dimensi</p>
              <div className="flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  onClick={() => setDimListExpanded((v) => !v)}
                  className="rounded-md border border-slate-200/90 bg-white px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-slate-600 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
                >
                  {dimListExpanded ? 'Sembunyikan teks' : 'Tampilkan teks'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowDimSidebar(false)}
                  className="rounded-md border border-slate-200/90 bg-white px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-slate-600 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
                >
                  Sembunyikan
                </button>
              </div>
            </div>
            <p className="mb-2 px-1 text-[10px] leading-relaxed text-slate-500">
              Drag dimensi ke ruang pilihan; chart gabungan tampil di kanan sesuai kartu aktif dan dimensi 2.
            </p>
            <div className="flex flex-col gap-0.5 pb-1 pr-0.5 pt-1">
              {dimsForSidebar.map((d) => {
                const isActive = activeDims.has(d.id)
                const isFocused = focusedDim === d.id && isActive
                const isDragging = draggingDimId === d.id
                return (
                  <div key={d.id} className="flex items-stretch gap-0.5">
                    <button
                      type="button"
                      draggable
                      aria-pressed={isActive}
                      aria-current={isFocused ? 'true' : undefined}
                      onDragStart={(e) => onDimDragStart(e, d.id)}
                      onDragEnd={onDimDragEnd}
                      onClick={() => {
                        if (!activeDims.has(d.id)) addStagedDim(d.id)
                        setFocusedDim(d.id)
                      }}
                      className={[
                        'group flex min-w-0 flex-1 cursor-grab items-start gap-2.5 rounded-lg px-2.5 text-left transition-colors duration-150 active:cursor-grabbing',
                        dimListExpanded ? 'py-2.5' : 'py-2',
                        isActive
                          ? 'border border-[#1d6fd6]/50 bg-[#1d6fd6]/10 font-medium text-navy-900 shadow-sm'
                          : 'border border-transparent text-slate-600 hover:border-slate-200/80 hover:bg-white',
                        isDragging ? 'opacity-60 ring-1 ring-[#1d6fd6]/40' : '',
                      ].join(' ')}
                      title="Drag dimensi ini ke ruang pilihan"
                    >
                      <span className="mt-0.5 shrink-0 opacity-95">
                        <DimGlyph
                          kind={d.icon}
                          compact
                          variant="rail"
                          theme="light"
                          active={isActive}
                          highlight={false}
                        />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span
                          className={[
                            'block text-sm leading-tight',
                            isActive ? 'text-navy-900' : 'text-navy-900/90',
                          ].join(' ')}
                        >
                          {d.label}
                        </span>
                        {dimListExpanded ? (
                          <span
                            className={[
                              'mt-0.5 block text-[10px] leading-snug',
                              isActive ? 'text-slate-600' : 'text-slate-500 group-hover:text-slate-600',
                            ].join(' ')}
                          >
                            {d.hint}
                          </span>
                        ) : null}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => hideDimFromList(d.id)}
                      className="shrink-0 self-center rounded-md border border-transparent p-1.5 text-slate-500 transition hover:border-slate-200 hover:bg-white hover:text-slate-700"
                      title={`Sembunyikan ${d.label}`}
                      aria-label={`Sembunyikan ${d.label} dari daftar`}
                    >
                      <EyeOff className="h-3.5 w-3.5" aria-hidden />
                    </button>
                  </div>
                )
              })}
              {hiddenDimsForSidebar.length > 0 ? (
                <div className="mt-2 border-t border-slate-200/80 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowHiddenDimsList((v) => !v)}
                    className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-white/70 px-2.5 py-2 text-[10px] font-semibold text-slate-700 hover:bg-white"
                  >
                    <Eye className="h-3.5 w-3.5 shrink-0 opacity-80" aria-hidden />
                    {showHiddenDimsList
                      ? 'Sembunyikan daftar tersembunyi'
                      : `Tampilkan tersembunyi (${hiddenDimsForSidebar.length})`}
                  </button>
                  {showHiddenDimsList ? (
                    <ul className="mt-1.5 flex flex-col gap-0.5">
                      {hiddenDimsForSidebar.map((d) => (
                        <li
                          key={d.id}
                          className="flex items-center gap-1 rounded-lg border border-slate-200/60 bg-white/80 px-2 py-1.5"
                        >
                          <span className="min-w-0 flex-1 truncate text-xs text-slate-600">{d.label}</span>
                          <button
                            type="button"
                            onClick={() => unhideDimFromList(d.id)}
                            className="inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-semibold text-[#1d6fd6] hover:bg-[#1d6fd6]/10"
                            title={`Tampilkan ${d.label}`}
                          >
                            <Eye className="h-3 w-3" aria-hidden />
                            Tampilkan
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              ) : null}
              {!dimListExpanded && DIMENSIONS.length > dimsForSidebar.length + hiddenDimIds.size ? (
                <button
                  type="button"
                  onClick={() => setDimListExpanded(true)}
                  className="mt-1 rounded-lg border border-dashed border-slate-300 bg-white/70 px-2.5 py-2 text-left text-[10px] font-semibold text-slate-700 hover:bg-white"
                >
                  Tampilkan semua dimensi ({DIMENSIONS.length})
                </button>
              ) : null}
            </div>
          </aside>
        ) : null}

        <div
          ref={detailScrollRef}
          className={[
            'relative flex min-w-0 flex-1 self-stretch flex-col rounded-xl border border-slate-200/90 bg-white p-3 shadow-sm ring-1 ring-slate-900/[0.03] backdrop-blur sm:p-4',
            showDimSidebar
              ? 'lg:rounded-none lg:border-0 lg:shadow-none lg:ring-0 lg:backdrop-blur-none'
              : 'lg:border-0 lg:shadow-none lg:ring-0',
          ].join(' ')}
          role="region"
          aria-label="Detail pengaturan dimensi"
          onDragOver={onDetailPaneDragOver}
          onDragLeave={onDetailPaneDragLeave}
          onDrop={onDetailPaneDrop}
        >
          {dropZoneActive ? (
            <div className="pointer-events-none absolute inset-2 z-10 flex items-center justify-center rounded-xl border-2 border-dashed border-[#1d6fd6]/60 bg-[#1d6fd6]/[0.06]">
              <div className="rounded-lg border border-[#1d6fd6]/20 bg-white/90 px-3 py-2 text-center shadow-sm">
                <p className="text-xs font-semibold text-navy-900">Lepaskan untuk menambahkan</p>
                <p className="mt-0.5 text-[10px] text-slate-600">Dimensi otomatis masuk ke ruang pilihan</p>
              </div>
            </div>
          ) : null}
          <div className="mb-3 flex flex-wrap gap-2">
            {!showDimSidebar ? (
              <button
                type="button"
                onClick={() => setShowDimSidebar(true)}
                className="inline-flex items-center rounded-lg border border-[#1d6fd6]/30 bg-[#1d6fd6]/5 px-3 py-2 text-[11px] font-semibold uppercase tracking-wide text-navy-800 transition hover:border-[#1d6fd6]/50 hover:bg-[#1d6fd6]/10"
              >
                Tampilkan dimensi
              </button>
            ) : null}
            {!showPilihanSidebar ? (
              <button
                type="button"
                onClick={() => setShowPilihanSidebar(true)}
                className="inline-flex items-center rounded-lg border border-[#1d6fd6]/30 bg-[#1d6fd6]/5 px-3 py-2 text-[11px] font-semibold uppercase tracking-wide text-navy-800 transition hover:border-[#1d6fd6]/50 hover:bg-[#1d6fd6]/10"
              >
                Munculkan ruang pilihan
              </button>
            ) : null}
          </div>
          <div
            className="mb-4 flex flex-1 flex-col gap-3 lg:mb-0 lg:min-h-[calc(100vh-10rem)] lg:flex-row lg:items-stretch lg:gap-0"
            aria-label="Ruang pilihan dimensi dan grafik"
          >
            {showPilihanSidebar ? (
              <aside
                onDragOver={onDropZoneDragOver}
                onDragLeave={onDropZoneDragLeave}
                onDrop={onDropZoneDrop}
                className={[
                  `flex h-full w-full shrink-0 flex-col self-stretch rounded-xl border border-slate-200/90 bg-[#f4f7fb] p-3 shadow-sm lg:w-[252px] lg:rounded-none lg:border-0 lg:border-r lg:border-slate-200/90 lg:shadow-none lg:ring-0 xl:w-[268px] ${ruangPilihanHeightClass}`,
                  dropZoneActive ? 'ring-2 ring-[#1d6fd6]/35 ring-offset-2 ring-offset-white lg:ring-offset-0' : '',
                ].join(' ')}
                aria-label="Ruang pilihan (drop awal)"
              >
                {stagedDims.length > 0 ? (
                  <button
                    type="button"
                    onClick={clearAllDims}
                    className="mb-2 flex w-full items-center justify-center gap-2 rounded-lg border border-rose-200/90 bg-white py-2 text-xs font-semibold text-rose-800 shadow-sm transition hover:bg-rose-50"
                  >
                    <X className="h-3.5 w-3.5 shrink-0 opacity-90" />
                    Kosongkan ruang pilihan
                  </button>
                ) : null}
                <div className="mb-2 flex items-center justify-between gap-2 border-b border-slate-200/90 pb-2.5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-600">Pilihan dimensi</p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowPilihanSidebar(false)}
                      className="rounded-md border border-slate-200/90 bg-white px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-slate-600 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
                    >
                      Sembunyikan
                    </button>
                  </div>
                </div>
                <p className="mb-2 px-0.5 text-[10px] leading-relaxed text-slate-500">
                  Tarik dimensi dari panel kiri ke sini. Klik kartu untuk memilih dimensi 1 pada chart gabungan.
                </p>
                <div
                  className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto pb-1 pt-0.5"
                  aria-label="Dimensi terpilih (drop zone)"
                >
                  {stagedDims.map((id) => {
                    const d = DIMENSIONS.find((x) => x.id === id)
                    if (!d) return null
                    const isActive = activeViewDim === d.id
                    return (
                      <div
                        key={d.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => setFocusedDim(d.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            setFocusedDim(d.id)
                          }
                        }}
                        className={[
                          'group flex w-full flex-col rounded-lg border text-left transition-colors duration-150',
                          isActive
                            ? 'cursor-pointer border-[#1d6fd6] bg-white px-2.5 py-2.5 shadow-md ring-2 ring-[#1d6fd6]/25'
                            : 'cursor-pointer border-slate-200/90 bg-white/90 px-2 py-2 shadow-sm hover:border-[#1d6fd6]/35 hover:bg-white',
                        ].join(' ')}
                        title="Klik sebagai dimensi 1 pada chart gabungan"
                        aria-pressed={isActive}
                      >
                        <div className="flex items-start gap-2">
                          <span className="mt-0.5 shrink-0 opacity-95">
                            <DimGlyph
                              kind={d.icon}
                              compact
                              variant="rail"
                              theme="light"
                              active={isActive}
                              highlight={false}
                            />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-medium leading-tight text-navy-900">{d.label}</span>
                            <span className="mt-0.5 block text-[10px] leading-snug text-slate-600">{d.hint}</span>
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              removeDim(d.id)
                            }}
                            className="shrink-0 rounded-md p-1 text-slate-500 opacity-80 transition hover:bg-white/80 hover:text-rose-700 hover:opacity-100"
                            aria-label={`Hapus ${d.label} dari ruang pilihan`}
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    )
                  })}
                  {stagedDims.length === 0 ? (
                    <p className="flex min-h-[6rem] flex-1 items-center justify-center rounded-lg border border-dashed border-slate-200/90 bg-white/60 px-2.5 py-6 text-center text-[10px] leading-relaxed text-slate-500">
                      Belum ada dimensi. Tarik dari bilah &quot;Dimensi&quot; ke area ini.
                    </p>
                  ) : null}
                </div>
              </aside>
            ) : null}

            <div className="min-w-0 flex-1 lg:p-2 xl:p-3">
              {showGeoMap ? (
                <div className="mb-4">
                  <IndonesiaGeoMap
                    employees={employeeRows}
                    islandPicks={islandPicks}
                    provPicks={provPicks}
                    cityPicks={cityPicks}
                    level={geoMapLevel}
                    onLevelChange={setGeoMapLevel}
                    onToggleIsland={toggleIslandPick}
                    onToggleProvince={toggleProvincePick}
                    onToggleCity={toggleCityPick}
                    onClearGeoFilters={clearGeoFilters}
                  />
                </div>
              ) : null}
              {!anyFilterActive ? (
                <div className="flex min-h-[140px] flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-slate-200 bg-slate-50/80 px-3 py-6 text-center sm:min-h-[180px] lg:min-h-[min(22rem,46vh)]">
                  <p className="text-sm font-semibold text-navy-900">Belum ada analisis dimensi</p>
                  <p className="max-w-sm text-xs leading-relaxed text-slate-600">
                    Tarik dimensi ke ruang pilihan. Peta Indonesia muncul otomatis jika memilih Pulau, Provinsi, atau
                    Kota.
                  </p>
                </div>
              ) : (
                <>
                <section
                  className="scroll-mt-3 rounded-lg border border-slate-200/90 bg-slate-50/80 p-3 ring-1 ring-slate-900/[0.04] lg:border-0 lg:bg-white lg:ring-0"
                  aria-label="Chart gabungan"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500 sm:text-sm">Chart gabungan</p>
                      <p className="mt-1 text-sm leading-relaxed text-slate-700">
                        Dimensi 1 dari kartu aktif di ruang pilihan
                        {activeViewDimMeta ? (
                          <>
                            {' '}
                            (<span className="font-semibold text-navy-900">{activeViewDimMeta.label}</span>)
                          </>
                        ) : null}
                        . Chart dimensi 1 tampil otomatis; pilih 1–2 dimensi lewat{' '}
                        <span className="font-medium">Chart dimensi</span> (maks. 2) untuk komposisi hingga 3 dimensi
                        {showGeoMap ? '; gunakan peta di atas untuk filter wilayah' : ''}
                        {chartTrendEligible
                          ? '; aktifkan Tampilkan tren di panel Chart dimensi untuk grafik garis'
                          : ''}
                        .
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setChartFilterPanelOpen(false)
                          setCombinedDimBPanelOpen((o) => !o)
                        }}
                        aria-expanded={combinedDimBPanelOpen}
                        disabled={!activeViewDim}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-700 shadow-sm transition hover:border-[#1d6fd6]/40 hover:bg-[#1d6fd6]/5 hover:text-navy-900 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <BarChart2 className="h-3.5 w-3.5" aria-hidden />
                        {combinedDimBPanelOpen ? 'Sembunyikan' : 'Chart dimensi'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCombinedDimBPanelOpen(false)
                          setChartFilterPanelOpen((o) => !o)
                        }}
                        aria-expanded={chartFilterPanelOpen}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-700 shadow-sm transition hover:border-[#1d6fd6]/40 hover:bg-[#1d6fd6]/5 hover:text-navy-900"
                      >
                        <Filter className="h-3.5 w-3.5" aria-hidden />
                        {chartFilterPanelOpen ? 'Sembunyikan filter' : 'Filter'}
                      </button>
                    </div>
                  </div>

                  <div className="relative mt-3 isolate min-h-[8rem]">
                    <div className="w-full min-w-0">
                      {activeViewDim ? (
                        <div className="flex min-h-[min(22rem,46vh)] min-w-0 flex-col rounded-lg border border-slate-200/90 bg-white px-1 py-2 shadow-sm ring-1 ring-slate-900/[0.04] sm:min-h-[min(26rem,50vh)]">
                          {activeViewDim ? (
                            <div className="mb-3 flex flex-wrap items-center gap-2 border-b border-slate-200/80 pb-3">
                              <div className="rounded-lg border border-slate-200/90 bg-slate-50/80 px-2.5 py-2">
                                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 sm:text-xs">
                                  Dimensi 1
                                </p>
                                <p className="mt-0.5 text-sm font-semibold text-navy-900 sm:text-base">
                                  {activeViewDimMeta?.label ?? '—'}
                                </p>
                                <p className="mt-1 text-xs leading-snug text-slate-500">Aktif di ruang pilihan</p>
                              </div>
                              {combinedChartDimMetas.length > 0 ? (
                                <div className="flex flex-wrap items-center gap-1.5">
                                  {combinedChartDimMetas.map((meta, i) =>
                                    meta ? (
                                      <span
                                        key={meta.id}
                                        className="inline-flex items-center gap-1 rounded-md border border-[#1d6fd6]/25 bg-[#1d6fd6]/8 px-2 py-1 text-xs font-medium text-navy-900"
                                      >
                                        <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                                          D{i + 2}
                                        </span>
                                        {meta.label}
                                      </span>
                                    ) : null,
                                  )}
                                </div>
                              ) : null}
                            </div>
                          ) : null}
                          <div className="min-h-0 min-w-0 flex-1">
                            {activeViewDim && combinedChartPayload ? (
                              renderCombinedCompositionInsight()
                            ) : activeViewDim && showGeoMap ? (
                              <p className="rounded-lg border border-dashed border-slate-200 bg-slate-50/80 px-3 py-6 text-center text-xs leading-relaxed text-slate-600">
                                Gunakan peta di atas untuk filter wilayah. Buka{' '}
                                <strong className="font-semibold">Chart dimensi</strong> untuk chart batang/garis silang
                                (maks. 2 dimensi tambahan).
                              </p>
                            ) : activeViewDim ? (
                              <p className="rounded-lg border border-dashed border-slate-200 bg-slate-50/80 px-3 py-6 text-center text-xs leading-relaxed text-slate-600">
                                Tidak ada data chart untuk <strong className="font-semibold text-navy-900">{activeViewDimMeta?.label}</strong>{' '}
                                dengan filter saat ini.
                              </p>
                            ) : null}
                          </div>
                        </div>
                      ) : null}
                    </div>

                    {combinedDimBPanelOpen ? (
                      <>
                        <button
                          type="button"
                          className="absolute inset-0 z-20 cursor-default rounded-md bg-slate-900/25 backdrop-blur-[0.5px]"
                          onClick={() => setCombinedDimBPanelOpen(false)}
                          aria-label="Tutup panel chart dimensi"
                        />
                        <aside
                          className="absolute left-2 top-2 z-30 flex max-h-[min(28rem,calc(100vh-6rem))] w-[min(20rem,calc(100vw-2.25rem))] flex-col rounded-lg border border-slate-200 bg-white shadow-xl ring-1 ring-slate-900/10 sm:left-3 sm:top-3 sm:w-72 xl:w-80"
                          role="dialog"
                          aria-modal="true"
                          aria-label="Pilih dimensi untuk chart gabungan"
                        >
                          <div className="flex shrink-0 items-start justify-between gap-2 border-b border-slate-200/80 px-2.5 py-2">
                            <div className="flex min-w-0 flex-1 flex-col">
                              <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-600">
                                Chart dimensi
                              </p>
                              <p className="mt-0.5 text-[10px] leading-snug text-slate-500">
                                Pilih 1–2 dimensi (maks. {COMBINED_CHART_MAX_EXTRA_DIMS}) — dimensi 2 &amp; 3
                                {activeViewDimMeta ? (
                                  <>
                                    {' '}
                                    · dimensi 1:{' '}
                                    <span className="font-medium text-navy-800">{activeViewDimMeta.label}</span>
                                  </>
                                ) : null}
                              </p>
                              {combinedChartDims.length > 0 ? (
                                <p className="mt-1 text-[10px] font-medium text-navy-800">
                                  Terpilih: {combinedChartDimMetas.map((m) => m?.label).filter(Boolean).join(' · ')}
                                  {combinedChartDims.length >= COMBINED_CHART_MAX_EXTRA_DIMS
                                    ? ' (penuh)'
                                    : ''}
                                </p>
                              ) : null}
                            </div>
                            <button
                              type="button"
                              onClick={() => setCombinedDimBPanelOpen(false)}
                              className="shrink-0 rounded-md border border-slate-200 bg-white px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-slate-600 shadow-sm transition hover:bg-slate-50"
                            >
                              Tutup
                            </button>
                          </div>
                          <div className="shrink-0 border-b border-slate-200/80 px-2.5 py-2">
                            <input
                              type="search"
                              value={combinedDimBSearch}
                              onChange={(e) => setCombinedDimBSearch(e.target.value)}
                              placeholder="Cari dimensi…"
                              className="w-full rounded-md border border-slate-200 bg-slate-50/80 px-2 py-1.5 text-[11px] text-navy-900 placeholder:text-slate-400 focus:border-[#1d6fd6]/50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#1d6fd6]/30"
                              aria-label="Cari dimensi untuk chart gabungan"
                            />
                          </div>
                          <ul
                            className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto p-1.5"
                            role="listbox"
                            aria-label="Pilih dimensi chart (hingga 2)"
                          >
                            {filteredCombinedDimBCandidates.length === 0 ? (
                              <li className="px-2 py-3 text-center text-[10px] text-slate-500">
                                Tidak ada dimensi yang cocok.
                              </li>
                            ) : (
                              filteredCombinedDimBCandidates.map((d) => {
                                const selected = combinedChartDims.includes(d.id)
                                const atMax =
                                  !selected && combinedChartDims.length >= COMBINED_CHART_MAX_EXTRA_DIMS
                                const slot =
                                  combinedChartDims.indexOf(d.id) >= 0
                                    ? combinedChartDims.indexOf(d.id) + 2
                                    : null
                                return (
                                  <li key={d.id} role="presentation">
                                    <button
                                      type="button"
                                      role="option"
                                      aria-selected={selected}
                                      disabled={atMax}
                                      onClick={() => {
                                        const wasSelected = combinedChartDims.includes(d.id)
                                        toggleCombinedChartDim(d.id)
                                        if (!wasSelected && !activeDims.has(d.id)) addStagedDim(d.id)
                                      }}
                                      className={[
                                        'flex w-full items-center gap-2 rounded-md border px-2 py-2 text-left transition',
                                        selected
                                          ? 'border-[#1d6fd6]/50 bg-[#1d6fd6]/10 shadow-sm ring-1 ring-[#1d6fd6]/20'
                                          : atMax
                                            ? 'cursor-not-allowed border-transparent opacity-45'
                                            : 'border-transparent hover:border-slate-200/90 hover:bg-slate-50',
                                      ].join(' ')}
                                      title={
                                        atMax
                                          ? `Maks. ${COMBINED_CHART_MAX_EXTRA_DIMS} dimensi chart — hapus pilihan lain dulu`
                                          : d.hint
                                      }
                                    >
                                      <span className="shrink-0">
                                        <DimGlyph
                                          kind={d.icon}
                                          compact
                                          variant="rail"
                                          theme="light"
                                          active={selected}
                                          highlight={false}
                                        />
                                      </span>
                                      <span className="min-w-0 flex-1">
                                        <span
                                          className={[
                                            'block text-[11px] leading-tight',
                                            selected ? 'font-semibold text-navy-900' : 'font-medium text-navy-900/90',
                                          ].join(' ')}
                                        >
                                          {d.label}
                                          {slot ? (
                                            <span className="ml-1.5 rounded bg-[#1d6fd6]/15 px-1 py-0.5 text-[9px] font-bold uppercase tracking-wide text-[#1d6fd6]">
                                              D{slot}
                                            </span>
                                          ) : null}
                                        </span>
                                        <span className="mt-0.5 block truncate text-[9px] leading-snug text-slate-500">
                                          {d.hint}
                                          {isTemporalChartDim(d.id) ? (
                                            <span className="ml-1 font-medium text-amber-800">· cocok untuk tren</span>
                                          ) : null}
                                        </span>
                                      </span>
                                    </button>
                                  </li>
                                )
                              })
                            )}
                          </ul>
                          <div className="shrink-0 border-t border-slate-200/80 px-2.5 py-2">
                            <p className="text-[9px] leading-snug text-slate-500">
                              Tanpa tren: batang berkelompok atau bertumpuk (maks. {COMBINED_CHART_MAX_SERIES}{' '}
                              kombinasi warna). Aktifkan tren jika ada dimensi waktu/tahun.
                            </p>
                            <button
                              type="button"
                              disabled={!chartTrendEligible}
                              aria-pressed={showChartTrend}
                              onClick={() => setShowChartTrend((v) => !v)}
                              title={
                                chartTrendEligible
                                  ? showChartTrend
                                    ? 'Nonaktifkan grafik garis tren'
                                    : 'Tampilkan grafik garis untuk periode waktu'
                                  : 'Pilih dimensi yang menyertakan tahun (tahun lahir, pensiun, AC, lulus)'
                              }
                              className={`mt-2 flex w-full items-center justify-center gap-1.5 rounded-md border px-2 py-2 text-[10px] font-semibold transition ${
                                showChartTrend
                                  ? 'border-[#1d6fd6] bg-[#1d6fd6]/10 text-navy-900 ring-1 ring-[#1d6fd6]/30'
                                  : 'border-slate-200 bg-white text-slate-700 hover:border-[#1d6fd6]/35 hover:bg-[#1d6fd6]/5'
                              } disabled:cursor-not-allowed disabled:opacity-45`}
                            >
                              <TrendingUp className="h-3.5 w-3.5 shrink-0" aria-hidden />
                              {showChartTrend ? 'Tren aktif (grafik garis)' : 'Tampilkan tren'}
                            </button>
                            {!chartTrendEligible ? (
                              <p className="mt-1.5 text-[9px] leading-snug text-slate-400">
                                Butuh dimensi waktu (mis. tahun lahir) pada kartu aktif atau chart dimensi.
                              </p>
                            ) : null}
                            {combinedChartDims.length > 0 ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setCombinedChartDims([])
                                  setShowChartTrend(false)
                                }}
                                className="mt-2 w-full rounded-md border border-slate-200 bg-slate-50 px-2 py-1.5 text-[10px] font-semibold text-slate-700 transition hover:bg-white"
                              >
                                Kosongkan pilihan chart
                              </button>
                            ) : null}
                          </div>
                        </aside>
                      </>
                    ) : null}

                    {chartFilterPanelOpen ? (
                      <>
                        <button
                          type="button"
                          className="absolute inset-0 z-20 cursor-default rounded-md bg-slate-900/25 backdrop-blur-[0.5px]"
                          onClick={() => setChartFilterPanelOpen(false)}
                          aria-label="Tutup panel filter"
                        />
                        <aside
                          className="absolute right-2 top-2 z-30 flex w-[min(20rem,calc(100vw-2.25rem))] flex-col rounded-lg border border-slate-200 bg-white shadow-xl ring-1 ring-slate-900/10 sm:right-3 sm:top-3 sm:w-72 xl:w-80"
                          role="dialog"
                          aria-modal="true"
                          aria-label="Filter isi dimensi pada chart"
                        >
                          <div className="flex shrink-0 items-start justify-between gap-2 border-b border-slate-200/80 px-2.5 py-2">
                            <div className="flex min-w-0 flex-1 flex-col">
                              <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-600">Filter</p>
                              <p className="mt-0.5 text-[10px] leading-snug text-slate-500">
                                Centang nilai untuk chart gabungan
                                {activeViewDimMeta
                                  ? `: ${activeViewDimMeta.label}${
                                      combinedChartDimMetas.length > 0
                                        ? ` × ${combinedChartDimMetas.map((m) => m?.label).filter(Boolean).join(' × ')}`
                                        : ''
                                    }`
                                  : ''}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => setChartFilterPanelOpen(false)}
                              className="shrink-0 rounded-md border border-slate-200 bg-white px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-slate-600 shadow-sm transition hover:bg-slate-50"
                            >
                              Tutup
                            </button>
                          </div>
                          <div className="max-h-[min(24rem,55vh)] overflow-y-auto px-2.5 pb-2.5 pt-2">
                            <div className="flex flex-col gap-2.5">
                              {chartFilterDims.length === 0 ? (
                                <p className="text-[10px] text-slate-500">
                                  Pilih dimensi di ruang pilihan dan 1–2 dimensi pada chart gabungan.
                                </p>
                              ) : (
                                chartFilterDims.map((id) => {
                                const d = DIMENSIONS.find((x) => x.id === id)
                                if (!d) return null
                                const options = dimFilterOptions[id] ?? []
                                const stored = chartValueFilters[id]
                                const checkedSet = stored ?? new Set(options)
                                const extraIdx = combinedChartDims.indexOf(id)
                                const roleLabel =
                                  id === activeViewDim
                                    ? 'Dimensi 1'
                                    : extraIdx === 0
                                      ? 'Dimensi 2'
                                      : extraIdx === 1
                                        ? 'Dimensi 3'
                                        : null
                                return (
                                  <div
                                    key={id}
                                    className="flex flex-col gap-2 rounded-md border border-slate-200/80 bg-slate-50/60 p-2"
                                  >
                                    <div className="flex flex-col gap-1.5">
                                      <p className="text-[11px] font-semibold leading-tight text-navy-900">
                                        {d.label}
                                        {roleLabel ? (
                                          <span className="ml-1 font-normal text-slate-500">({roleLabel})</span>
                                        ) : null}
                                      </p>
                                      <button
                                        type="button"
                                        onClick={() => clearChartValuesForDim(id)}
                                        className="self-start text-left text-[10px] font-semibold text-[#1d6fd6] underline decoration-[#1d6fd6]/30 underline-offset-2 hover:decoration-[#1d6fd6]"
                                      >
                                        Kosongkan pilihan
                                      </button>
                                    </div>
                                    {d.hint ? (
                                      <p className="text-[10px] leading-snug text-slate-500">{d.hint}</p>
                                    ) : null}
                                    {options.length === 0 ? (
                                      <p className="text-[10px] text-slate-500">Belum ada opsi untuk dimensi ini.</p>
                                    ) : (
                                      <ul className="flex flex-col gap-1">
                                        {options.map((value) => (
                                          <li key={`${id}-${value}`}>
                                            <label className="flex w-full cursor-pointer items-start gap-2 rounded-md px-1 py-1 transition hover:bg-white/80">
                                              <input
                                                type="checkbox"
                                                checked={checkedSet.has(value)}
                                                onChange={() => toggleChartValueVisible(id, value)}
                                                className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded border-slate-300 text-[#1d6fd6] focus:ring-[#1d6fd6]"
                                              />
                                              <span className="min-w-0 flex-1 text-[10px] leading-snug text-slate-700 sm:text-[11px]">
                                                {value}
                                              </span>
                                            </label>
                                          </li>
                                        ))}
                                      </ul>
                                    )}
                                  </div>
                                )
                              })
                              )}
                            </div>
                            <div className="mt-2 border-t border-slate-200/80 pt-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setShowFilteredEmployees(true)
                                  setChartFilterPanelOpen(false)
                                }}
                                className="inline-flex w-full items-center justify-center rounded-lg border border-[#1d6fd6]/35 bg-[#1d6fd6]/8 px-2.5 py-2 text-[10px] font-semibold uppercase tracking-wide text-navy-900 transition hover:border-[#1d6fd6]/50 hover:bg-[#1d6fd6]/12"
                              >
                                Tampilkan karyawan
                              </button>
                            </div>
                          </div>
                        </aside>
                      </>
                    ) : null}
                  </div>
                </section>
                {showFilteredEmployees ? (
                  <section className="mt-3 rounded-lg border border-slate-200/90 bg-white p-3 ring-1 ring-slate-900/[0.03]">
                    <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-200/80 pb-2">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                          Karyawan terfilter
                        </p>
                        <p className="mt-0.5 text-xs font-semibold text-navy-900">
                          {employeeRows.length.toLocaleString('id-ID')} karyawan sesuai filter chart
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowFilteredEmployees(false)}
                        className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-slate-600 shadow-sm transition hover:bg-slate-50"
                      >
                        Sembunyikan
                      </button>
                    </div>
                    <div className="mt-2 overflow-x-auto">
                      <table className="min-w-full border-separate border-spacing-0">
                        <thead>
                          <tr className="text-left text-[10px] uppercase tracking-wide text-slate-500">
                            <th className="border-b border-slate-200 px-2 py-1.5">Nama</th>
                            <th className="border-b border-slate-200 px-2 py-1.5">Unit</th>
                            <th className="border-b border-slate-200 px-2 py-1.5">Jenis</th>
                            <th className="border-b border-slate-200 px-2 py-1.5">Provinsi</th>
                            <th className="border-b border-slate-200 px-2 py-1.5">Kota</th>
                          </tr>
                        </thead>
                        <tbody>
                          {employeeRows.map((row) => (
                            <tr key={row.key} className="text-[11px] text-slate-700">
                              <td className="border-b border-slate-100 px-2 py-1.5">{row.name}</td>
                              <td className="border-b border-slate-100 px-2 py-1.5">{row.unit}</td>
                              <td className="border-b border-slate-100 px-2 py-1.5">{row.jenisPegawai}</td>
                              <td className="border-b border-slate-100 px-2 py-1.5">{row.provinsi}</td>
                              <td className="border-b border-slate-100 px-2 py-1.5">{row.kota}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                ) : null}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

    </div>
  )
}

function DimGlyph({
  kind,
  active,
  compact = false,
  theme = 'light',
  highlight = false,
  variant = 'default',
}: {
  kind: DimGlyphIcon
  active: boolean
  compact?: boolean
  /** Sidebar gelap (bilah dimensi): ikon netral / putih saat aktif atau fokus. */
  theme?: 'light' | 'dark'
  /** Baris sedang difokus (biru), sama seperti aktif untuk warna ikon. */
  highlight?: boolean
  /** `rail`: bilah dimensi terang — aktif memakai navy, bukan emas. */
  variant?: 'default' | 'rail'
}) {
  const onDark = theme === 'dark'
  const lit = active || highlight
  const c = onDark
    ? lit
      ? 'text-white'
      : 'text-[#adb5bd] group-hover:text-white'
    : variant === 'rail'
      ? lit
        ? 'text-[#1d6fd6]'
        : 'text-slate-500 group-hover:text-slate-700'
      : active
        ? 'text-inst-gold-bright'
        : 'text-navy-800'
  const shell = active
    ? 'mb-1 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/20'
    : 'mb-1 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white ring-1 ring-slate-200 transition group-hover:bg-amber-50/70'
  const cc = `h-[1.125rem] w-[1.125rem] shrink-0 ${c}`
  if (compact) {
    if (kind === 'gender') {
      return (
        <span className={`inline-flex items-center gap-px ${active ? '-translate-y-px' : ''}`} aria-hidden>
          <span className={`text-[1.15rem] font-light leading-none ${c}`}>♂</span>
          <span className={`text-[1.05rem] font-light leading-none ${c}`}>♀</span>
        </span>
      )
    }
    if (kind === 'grade') return <span className={`text-sm font-bold ${c}`}>IV</span>
    if (kind === 'employeeType') return <BriefcaseBusiness className={cc} strokeWidth={2.1} />
    if (kind === 'mapPin') return <MapPin className={cc} strokeWidth={2.1} />
    if (kind === 'book') return <BookOpen className={cc} strokeWidth={2.1} />
    if (kind === 'land') return <MapIcon className={cc} strokeWidth={2.1} />
    if (kind === 'medal') return <Medal className={cc} strokeWidth={2.1} />
    if (kind === 'globe2') return <Globe2 className={cc} strokeWidth={2.1} />
    if (kind === 'home') return <Home className={cc} strokeWidth={2.1} />
    if (kind === 'cake') return <Cake className={cc} strokeWidth={2.1} />
    if (kind === 'users') return <Users className={cc} strokeWidth={2.1} />
    if (kind === 'history') return <History className={cc} strokeWidth={2.1} />
    if (kind === 'layers') return <Layers className={cc} strokeWidth={2.1} />
    if (kind === 'landmark') return <Landmark className={cc} strokeWidth={2.1} />
    if (kind === 'badgeCheck') return <BadgeCheck className={cc} strokeWidth={2.1} />
    if (kind === 'gitBranch') return <GitBranch className={cc} strokeWidth={2.1} />
    if (kind === 'activity') return <Activity className={cc} strokeWidth={2.1} />
    if (kind === 'hourglass') return <Hourglass className={cc} strokeWidth={2.1} />
    if (kind === 'calendarClock') return <CalendarClock className={cc} strokeWidth={2.1} />
    if (kind === 'building2') return <Building2 className={cc} strokeWidth={2.1} />
    if (kind === 'stickyNote') return <StickyNote className={cc} strokeWidth={2.1} />
    if (kind === 'notebookPen') return <NotebookPen className={cc} strokeWidth={2.1} />
    if (kind === 'school') return <School className={cc} strokeWidth={2.1} />
    if (kind === 'library') return <Library className={cc} strokeWidth={2.1} />
    if (kind === 'bookMarked') return <BookMarked className={cc} strokeWidth={2.1} />
    if (kind === 'scrollText') return <ScrollText className={cc} strokeWidth={2.1} />
    if (kind === 'graduationCap') return <GraduationCap className={cc} strokeWidth={2.1} />
    if (kind === 'calendarCheck') return <CalendarCheck className={cc} strokeWidth={2.1} />
    if (kind === 'plane') return <Plane className={cc} strokeWidth={2.1} />
    if (kind === 'target') return <Target className={cc} strokeWidth={2.1} />
    if (kind === 'scale') return <Scale className={cc} strokeWidth={2.1} />
    if (kind === 'clipboardCheck') return <ClipboardCheck className={cc} strokeWidth={2.1} />
    if (kind === 'barChart2') return <BarChart2 className={cc} strokeWidth={2.1} />
    if (kind === 'star') return <Star className={cc} strokeWidth={2.1} />
    if (kind === 'trophy') return <Trophy className={cc} strokeWidth={2.1} />
    if (kind === 'scanSearch') return <ScanSearch className={cc} strokeWidth={2.1} />
    return null
  }

  const cf = `h-5 w-5 ${c}`
  if (kind === 'gender') {
    return (
      <div className={shell} aria-hidden>
        <span className={`text-xl ${c} transition-transform group-hover:-translate-y-0.5`}>♂</span>
        <span className={`text-xl ${c} -ml-0.5 opacity-90 transition-transform group-hover:translate-y-0.5`}>♀</span>
      </div>
    )
  }
  if (kind === 'mapPin')
    return (
      <div className={shell}>
        <MapPin className={`${cf} transition-transform group-hover:scale-110`} strokeWidth={1.9} />
      </div>
    )
  if (kind === 'book')
    return (
      <div className={shell}>
        <BookOpen className={`${cf} transition-transform group-hover:-rotate-6`} strokeWidth={1.9} />
      </div>
    )
  if (kind === 'land')
    return (
      <div className={shell}>
        <MapIcon className={`${cf} transition-transform group-hover:rotate-3`} strokeWidth={1.9} />
      </div>
    )
  if (kind === 'employeeType')
    return (
      <div className={shell}>
        <BriefcaseBusiness className={`${cf} transition-transform group-hover:rotate-3`} strokeWidth={1.9} />
      </div>
    )
  if (kind === 'grade')
    return (
      <div className={shell}>
        <span className={`text-sm font-bold ${c}`}>IV</span>
      </div>
    )
  if (kind === 'medal')
    return (
      <div className={shell}>
        <Medal className={`${cf} transition-transform group-hover:scale-110`} strokeWidth={1.9} />
      </div>
    )
  if (kind === 'globe2')
    return (
      <div className={shell}>
        <Globe2 className={`${cf} transition-transform group-hover:rotate-6`} strokeWidth={1.9} />
      </div>
    )
  if (kind === 'home')
    return (
      <div className={shell}>
        <Home className={`${cf} transition-transform group-hover:-translate-y-0.5`} strokeWidth={1.9} />
      </div>
    )
  if (kind === 'cake')
    return (
      <div className={shell}>
        <Cake className={`${cf} transition-transform group-hover:rotate-3`} strokeWidth={1.9} />
      </div>
    )
  if (kind === 'users')
    return (
      <div className={shell}>
        <Users className={`${cf} transition-transform group-hover:scale-105`} strokeWidth={1.9} />
      </div>
    )
  if (kind === 'history')
    return (
      <div className={shell}>
        <History className={`${cf} transition-transform group-hover:-rotate-3`} strokeWidth={1.9} />
      </div>
    )
  if (kind === 'layers')
    return (
      <div className={shell}>
        <Layers className={`${cf} transition-transform group-hover:-translate-y-px`} strokeWidth={1.9} />
      </div>
    )
  if (kind === 'landmark')
    return (
      <div className={shell}>
        <Landmark className={`${cf} transition-transform group-hover:scale-105`} strokeWidth={1.9} />
      </div>
    )
  if (kind === 'badgeCheck')
    return (
      <div className={shell}>
        <BadgeCheck className={`${cf} transition-transform group-hover:scale-105`} strokeWidth={1.9} />
      </div>
    )
  if (kind === 'gitBranch')
    return (
      <div className={shell}>
        <GitBranch className={`${cf} transition-transform group-hover:rotate-6`} strokeWidth={1.9} />
      </div>
    )
  if (kind === 'activity')
    return (
      <div className={shell}>
        <Activity className={`${cf} transition-transform group-hover:scale-110`} strokeWidth={1.9} />
      </div>
    )
  if (kind === 'hourglass')
    return (
      <div className={shell}>
        <Hourglass className={`${cf} transition-transform group-hover:rotate-12`} strokeWidth={1.9} />
      </div>
    )
  if (kind === 'calendarClock')
    return (
      <div className={shell}>
        <CalendarClock className={`${cf} transition-transform group-hover:scale-105`} strokeWidth={1.9} />
      </div>
    )
  if (kind === 'building2')
    return (
      <div className={shell}>
        <Building2 className={`${cf} transition-transform group-hover:scale-105`} strokeWidth={1.9} />
      </div>
    )
  if (kind === 'stickyNote')
    return (
      <div className={shell}>
        <StickyNote className={`${cf} transition-transform group-hover:-rotate-6`} strokeWidth={1.9} />
      </div>
    )
  if (kind === 'notebookPen')
    return (
      <div className={shell}>
        <NotebookPen className={`${cf} transition-transform group-hover:-rotate-3`} strokeWidth={1.9} />
      </div>
    )
  if (kind === 'school')
    return (
      <div className={shell}>
        <School className={`${cf} transition-transform group-hover:scale-105`} strokeWidth={1.9} />
      </div>
    )
  if (kind === 'library')
    return (
      <div className={shell}>
        <Library className={`${cf} transition-transform group-hover:scale-105`} strokeWidth={1.9} />
      </div>
    )
  if (kind === 'bookMarked')
    return (
      <div className={shell}>
        <BookMarked className={`${cf} transition-transform group-hover:-rotate-3`} strokeWidth={1.9} />
      </div>
    )
  if (kind === 'scrollText')
    return (
      <div className={shell}>
        <ScrollText className={`${cf} transition-transform group-hover:translate-x-0.5`} strokeWidth={1.9} />
      </div>
    )
  if (kind === 'graduationCap')
    return (
      <div className={shell}>
        <GraduationCap className={`${cf} transition-transform group-hover:-rotate-6`} strokeWidth={1.9} />
      </div>
    )
  if (kind === 'calendarCheck')
    return (
      <div className={shell}>
        <CalendarCheck className={`${cf} transition-transform group-hover:scale-105`} strokeWidth={1.9} />
      </div>
    )
  if (kind === 'plane')
    return (
      <div className={shell}>
        <Plane className={`${cf} transition-transform group-hover:-translate-y-0.5`} strokeWidth={1.9} />
      </div>
    )
  if (kind === 'target')
    return (
      <div className={shell}>
        <Target className={`${cf} transition-transform group-hover:scale-110`} strokeWidth={1.9} />
      </div>
    )
  if (kind === 'scale')
    return (
      <div className={shell}>
        <Scale className={`${cf} transition-transform group-hover:rotate-3`} strokeWidth={1.9} />
      </div>
    )
  if (kind === 'clipboardCheck')
    return (
      <div className={shell}>
        <ClipboardCheck className={`${cf} transition-transform group-hover:scale-105`} strokeWidth={1.9} />
      </div>
    )
  if (kind === 'barChart2')
    return (
      <div className={shell}>
        <BarChart2 className={`${cf} transition-transform group-hover:scale-105`} strokeWidth={1.9} />
      </div>
    )
  if (kind === 'star')
    return (
      <div className={shell}>
        <Star className={`${cf} transition-transform group-hover:rotate-12`} strokeWidth={1.9} />
      </div>
    )
  if (kind === 'trophy')
    return (
      <div className={shell}>
        <Trophy className={`${cf} transition-transform group-hover:-rotate-6`} strokeWidth={1.9} />
      </div>
    )
  if (kind === 'scanSearch')
    return (
      <div className={shell}>
        <ScanSearch className={`${cf} transition-transform group-hover:scale-105`} strokeWidth={1.9} />
      </div>
    )
  return null
}
