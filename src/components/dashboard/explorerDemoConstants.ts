/** Katalog nilai ilustrasi untuk dimensi tambahan (Cari berdasarkan kebutuhan). */

export const AGE_RANGE_BUCKETS = [
  '<25',
  '25–30',
  '31–35',
  '36–40',
  '41–45',
  '46–50',
  '51–55',
  '>55',
] as const

export const BIRTH_CITIES = [
  'Jakarta',
  'Bandung',
  'Surabaya',
  'Medan',
  'Semarang',
  'Makassar',
  'Yogyakarta',
  'Palembang',
  'Denpasar',
  'Manado',
] as const

/** Tahun lahir ilustrasi (rentang untuk histogram). */
export const BIRTH_YEARS = ['1962', '1972', '1985', '1990', '1995', '2000'] as const

export const PANGKAT_SAMPLES = [
  'Penata Muda (IIIa)',
  'Penata Muda Tk.I (IIIb)',
  'Penata (IIIc)',
  'Penata Tk.I (IIId)',
  'Pembina (IVa)',
  'Pembina Tk.I (IVb)',
  'Pengatur Muda (IIa)',
  'Juru Muda (Ia)',
] as const

export const JABATAN_TIER_KEMENKEU = [
  'Jabatan Pimpinan Tinggi Utama',
  'Jabatan Pimpinan Tinggi Madya (Eselon I)',
  'Jabatan Pimpinan Tinggi Pratama (Eselon II)',
  'Jabatan Administrator (Eselon III)',
  'Jabatan Pengawas (Eselon IV)',
  'Jabatan Fungsional (Ahli Utama–Terampil)',
  'Jabatan Pelaksana',
] as const

export const JOB_TITLE_SAMPLES = [
  'Direktur Jenderal Pajak',
  'Kepala Kantor Wilayah',
  'Kepala Seksi',
  'Analis Kebijakan',
  'Pemeriksa Pajak',
  'Penilai Pemerintah',
  'Analis Keuangan Negara',
  'Auditor',
  'Pranata Komputer',
  'Perancang Peraturan Perundang-undangan',
  'Pelaksana (staf umum)',
] as const

export const JENIS_JABATAN_TYPES = [
  'Struktural (Eselon I–V)',
  'Fungsional (kredit/keahlian)',
  'Pelaksana / Non-Jabatan',
] as const

export const STATUS_PEGAWAI_OPTIONS = [
  'Aktif',
  'Non-aktif / CLTN',
  'Tugas Belajar',
  'Pensiun',
  'Diberhentikan',
] as const

export const TENURE_BUCKETS = ['0–5 th', '6–10 th', '11–15 th', '16–20 th', '21–25 th', '26–30 th', '>30 th'] as const

export const RETIREMENT_YEARS = ['2028', '2030', '2032', '2035', '2038', '2040', '2042'] as const

export const ORG_UNIT_TYPES = [
  'Sekretariat Jenderal',
  'Direktorat Jenderal Anggaran (DJA)',
  'Direktorat Jenderal Pajak (DJP)',
  'Direktorat Jenderal Bea dan Cukai (DJBC)',
  'Direktorat Jenderal Perbendaharaan (DJPb)',
  'Direktorat Jenderal Kekayaan Negara (DJKN)',
  'Direktorat Jenderal Perimbangan Keuangan (DJPK)',
  'Direktorat Jenderal Pengelolaan Pembiayaan dan Risiko (DJPPR)',
  'Inspektorat Jenderal',
  'Badan Kebijakan Fiskal (BKF)',
  'Badan Pendidikan dan Pelatihan Keuangan (BPPK)',
  'Staf Ahli Menteri',
] as const

export const PERSONNEL_TAGS = [
  'Reguler',
  'Tugas belajar',
  'Pegawai titipan',
  'Pegawai perbantuan',
  'Sedang promosi mutasi',
] as const

export const LAST_EDUCATION_LEVELS = ['SMA/SMK', 'D1', 'D3', 'D4', 'S1', 'S2', 'S3'] as const

export const EDUCATION_PROGRAM_BANDS = [
  'Di bawah diploma',
  'Diploma (D1–D3)',
  'Sarjana (D4/S1)',
  'Magister (S2)',
  'Doktor (S3)',
] as const

export const MAJOR_FIELDS = [
  'Akuntansi',
  'Hukum',
  'Ekonomi',
  'Teknik Informatika',
  'Administrasi Negara',
  'Manajemen',
] as const

export const STUDY_PROGRAMS = [
  'Akuntansi Sektor Publik',
  'Manajemen Keuangan',
  'Hukum Pajak',
  'Sistem Informasi',
  'Kebijakan Publik',
] as const

export const EDUCATION_INSTITUTIONS = ['PKN STAN', 'UI', 'UGM', 'ITB', 'Unair', 'IPB'] as const

export const GRADUATION_YEARS = ['2005', '2010', '2015', '2018', '2020', '2022', '2024'] as const

export const STUDY_LOCATIONS = ['Dalam Negeri', 'Luar Negeri'] as const

export const JPM_RANGE_BANDS = ['Rendah', 'Sedang', 'Tinggi', 'Sangat Tinggi'] as const

export const GRADING_CLASSES = ['Kelas 9–12', 'Kelas 13–16', 'Kelas 17–20', 'Kelas 21–24', 'Kelas 25–27'] as const

export const CKP_BANDS = ['<85', '85–89', '90–94', '95–100'] as const

export const NKP_BANDS = ['Baik', 'Sangat Baik', 'Ekspektasi', 'Di atas ekspektasi'] as const

export const PPKP_CRITERIA = [
  'Sangat Baik (≥91)',
  'Baik (76–90)',
  'Cukup (61–75)',
  'Kurang (51–60)',
  'Buruk (≤50)',
] as const

export const NP_CRITERIA = ['Sangat Baik', 'Baik', 'Cukup', 'Kurang', 'Sangat Kurang'] as const

export const AC_YEARS = ['2021', '2022', '2023', '2024', '2025'] as const
