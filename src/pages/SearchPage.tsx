import { ArrowLeft, Filter, Search as SearchIcon, Building2, User, Briefcase } from 'lucide-react'
export const SEARCH_PAGE_FILTERS = ['Semua', 'Pegawai', 'Jabatan', 'Unit kerja', 'Dokumen'] as const
export type SearchPageFilter = (typeof SEARCH_PAGE_FILTERS)[number]

const results = [

  {
    title: 'Dewi Lestari, S.Si., M.M.',
    meta: 'NIP 1987…441 · Analis Kebijakan Ahli Madya',
    unit: 'Pusat Data dan Informasi',
    tags: ['ASN', 'Jakarta'],
  },
  {
    title: 'Subdit Pengembangan Kompetensi',
    meta: 'Struktur organisasi · Biro Kepegawaian',
    unit: 'Tingkat eselon III',
    tags: ['Organisasi'],
  },
  {
    title: 'SK Kenaikan Pangkat — Template',
    meta: 'Dokumen standar · Revisi 2024',
    unit: 'Biro Kepegawaian',
    tags: ['Dokumen'],
  },
]

type Props = {
  query: string
  onQueryChange: (value: string) => void
  activeFilter: SearchPageFilter
  onFilterChange: (f: SearchPageFilter) => void
  onBack: () => void
}

export function SearchPage({ query, onQueryChange, activeFilter, onFilterChange, onBack }: Props) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-start">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
          Kembali ke Dashboard
        </button>
      </div>
      <div className="rounded border border-slate-200 bg-white p-4 shadow-card md:p-5">
        <label className="block">
          <span className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <SearchIcon className="h-3.5 w-3.5 text-inst-gold" strokeWidth={2} />
            Pencarian halaman
          </span>
          <div className="relative">
            <SearchIcon
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              strokeWidth={2}
            />
            <input
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Sesuaikan dengan kolom pencarian di header…"
              className="w-full rounded border border-slate-300 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-ink transition focus:border-inst-gold focus:bg-white focus:outline-none focus:ring-1 focus:ring-inst-gold"
            />
          </div>
        </label>

        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
          <span className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            <Filter className="h-3.5 w-3.5" strokeWidth={2} />
            Filter
          </span>
          {SEARCH_PAGE_FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => onFilterChange(f)}
              className={[
                'rounded border px-2.5 py-1 text-[11px] font-semibold transition',
                activeFilter === f
                  ? 'border-navy-800 bg-navy-900 text-inst-gold-bright'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300',
              ].join(' ')}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        {[
          { icon: User, label: 'Profil pegawai', desc: 'Riwayat & keluarga' },
          { icon: Building2, label: 'Unit & lokasi', desc: 'Struktur & alamat' },
          { icon: Briefcase, label: 'Jabatan & tugas', desc: 'Beban kerja' },
        ].map((card) => {
          const Icon = card.icon
          return (
            <div
              key={card.label}
              className="flex items-center gap-3 rounded border border-slate-200 bg-white p-3 shadow-card transition-colors hover:border-slate-300"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded border border-slate-200 bg-navy-900 text-inst-gold-bright">
                <Icon className="h-5 w-5" strokeWidth={1.75} />
              </span>
              <div>
                <p className="text-sm font-semibold text-navy-900">{card.label}</p>
                <p className="text-xs text-slate-500">{card.desc}</p>
              </div>
            </div>
          )
        })}
      </div>

      <section>
        <h2 className="mb-3 text-sm font-semibold text-navy-900">Hasil (contoh)</h2>
        <ul className="space-y-2">
          {results.map((r) => (
            <li
              key={r.title}
              className="cursor-pointer rounded border border-slate-200 bg-white p-3 shadow-card transition-colors hover:border-inst-gold/50 hover:bg-amber-50/20"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-navy-900">{r.title}</p>
                  <p className="mt-0.5 text-sm text-slate-600">{r.meta}</p>
                  <p className="mt-1 text-xs text-slate-500">{r.unit}</p>
                </div>
                <div className="flex flex-wrap gap-1">
                  {r.tags.map((t) => (
                    <span
                      key={t}
                      className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-medium text-slate-600"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
