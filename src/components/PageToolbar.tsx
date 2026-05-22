import type { NavKey } from '../App'
import type { DashboardKind, ThematicSectionId } from '../constants/dashboardNav'
import { thematicSectionLabel } from '../constants/dashboardNav'

const labels: Record<Exclude<NavKey, 'dashboard'>, { crumb: string; title: string; subtitle: string }> = {
  search: {
    crumb: 'Pencarian',
    title: 'Pencarian data',
    subtitle: 'Filter hasil berdasarkan jenis data yang ingin ditampilkan.',
  },
  ai: {
    crumb: 'Rekomendasi AI',
    title: 'Wawasan pendukung keputusan',
    subtitle: 'Ringkasan otomatis berbasis pola data — bukan pengganti kebijakan resmi.',
  },
  profile: {
    crumb: 'Biodata pegawai',
    title: 'Profil pegawai',
    subtitle: 'Data rinci pegawai (simulasi antarmuka).',
  },
  dynamicEmployees: {
    crumb: 'Pegawai dinamis',
    title: 'Pegawai dinamis',
    subtitle: 'Halaman hasil pegawai berdasarkan filter yang Anda pilih.',
  },
}

function dashboardMeta(kind: DashboardKind, section: ThematicSectionId) {
  if (kind === 'demografi') {
    return {
      crumb: 'Dashboard Demografi',
      title: 'Dashboard Demografi',
      subtitle: 'Cari dan analisis kepegawaian berdasarkan dimensi demografi dan kebutuhan.',
    }
  }
  const sectionTitle = thematicSectionLabel(section)
  return {
    crumb: sectionTitle,
    title: 'Dashboard Tematik',
    subtitle: sectionTitle,
  }
}

type Props = {
  active: NavKey
  onNavigate: (k: NavKey) => void
  dashboardKind: DashboardKind
  thematicSection: ThematicSectionId
}

function CrumbSep() {
  return (
    <li aria-hidden className="select-none text-slate-300">
      /
    </li>
  )
}

export function PageToolbar({ active, onNavigate, dashboardKind, thematicSection }: Props) {
  const meta =
    active === 'dashboard' ? dashboardMeta(dashboardKind, thematicSection) : labels[active]
  const { crumb, title, subtitle } = meta

  return (
    <div className="border-b border-slate-200 bg-white px-4 py-4 md:px-6">
      <nav className="text-xs text-slate-500 md:text-sm" aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="font-medium text-slate-600 transition hover:text-navy-900 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-inst-gold"
            >
              Beranda
            </button>
          </li>
          {active === 'dashboard' && dashboardKind === 'tematik' ? (
            <>
              <CrumbSep />
              <li>
                <span className="font-medium text-slate-600">Dashboard Tematik</span>
              </li>
            </>
          ) : null}
          <CrumbSep />
          <li className="font-semibold text-navy-900" aria-current="page">
            {crumb}
          </li>
        </ol>
      </nav>
      <h1 className="mt-2 text-lg font-semibold tracking-tight text-navy-900 md:text-xl">{title}</h1>
      {subtitle ? (
        <p className="mt-1 max-w-3xl text-sm leading-relaxed text-slate-600">{subtitle}</p>
      ) : null}
    </div>
  )
}
