import { useEffect, useState } from 'react'
import { ChevronDown, LayoutDashboard, Sparkles } from 'lucide-react'
import type { NavKey } from '../App'
import type { DashboardKind } from '../constants/dashboardNav'

const dashboardSubItems: { kind: DashboardKind; label: string }[] = [
  { kind: 'demografi', label: 'Dashboard Demografi' },
  { kind: 'tematik', label: 'Dashboard Tematik' },
]

const otherItems: { key: NavKey; label: string; icon: typeof LayoutDashboard }[] = [
  { key: 'ai', label: 'Rekomendasi AI', icon: Sparkles },
]

type Props = {
  active: NavKey
  onNavigate: (k: NavKey) => void
  dashboardKind: DashboardKind
  onDashboardKindChange: (kind: DashboardKind) => void
}

/** Sidebar utama: slate + aksen biru (utilitas inti Tailwind) agar kontras tetap terbaca jika token kustom tidak ter-bundle. */
export function Sidebar({ active, onNavigate, dashboardKind, onDashboardKindChange }: Props) {
  const isDashboardActive = active === 'dashboard'
  const [dashboardExpanded, setDashboardExpanded] = useState(isDashboardActive)

  useEffect(() => {
    if (isDashboardActive) setDashboardExpanded(true)
  }, [isDashboardActive])

  const goDashboard = (kind: DashboardKind) => {
    onNavigate('dashboard')
    onDashboardKindChange(kind)
    setDashboardExpanded(true)
  }

  return (
    <aside className="flex h-full min-h-0 w-[232px] shrink-0 flex-col overflow-y-auto border-r border-slate-700/80 bg-slate-900">
      <div className="border-b border-slate-700/80 px-4 py-4">
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">Aplikasi</p>
        <p className="mt-1.5 text-[15px] font-semibold leading-snug text-white">Sistem Satu Pegawai Kementerian Keuangan </p>
        <p className="mt-2 text-[11px] leading-relaxed text-slate-400"></p>
      </div>

      <nav className="flex flex-1 flex-col gap-0 p-2" aria-label="Menu utama">
        <p className="mb-1 px-3 pt-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Menu</p>

        <div className="flex flex-col gap-0.5">
          <button
            type="button"
            onClick={() => {
              if (isDashboardActive) {
                setDashboardExpanded((o) => !o)
              } else {
                goDashboard('demografi')
              }
            }}
            aria-expanded={dashboardExpanded}
            className={[
              'group flex w-full items-center gap-2 rounded-md px-3 py-2.5 text-left text-sm transition-colors duration-150',
              isDashboardActive
                ? 'bg-[#1d6fd6] font-medium text-white shadow-sm'
                : 'font-normal text-slate-300 hover:bg-slate-800 hover:text-white',
            ].join(' ')}
          >
            <LayoutDashboard
              className={[
                'h-[18px] w-[18px] shrink-0',
                isDashboardActive ? 'text-white' : 'text-slate-400 group-hover:text-white',
              ].join(' ')}
              strokeWidth={1.75}
            />
            <span className="min-w-0 flex-1">Dashboard</span>
            <ChevronDown
              className={[
                'h-4 w-4 shrink-0 transition',
                isDashboardActive ? 'text-white/90' : 'text-slate-500 group-hover:text-white',
                dashboardExpanded ? 'rotate-180' : '',
              ].join(' ')}
              aria-hidden
            />
          </button>

          {dashboardExpanded ? (
            <ul className="mb-1 flex flex-col gap-0.5 border-l border-slate-700/80 pl-2 ml-3" role="list">
              {dashboardSubItems.map((sub) => {
                const isSubActive = isDashboardActive && dashboardKind === sub.kind
                return (
                  <li key={sub.kind}>
                    <button
                      type="button"
                      onClick={() => goDashboard(sub.kind)}
                      className={[
                        'w-full rounded-md py-2 pl-2 pr-2 text-left text-[13px] leading-snug transition',
                        isSubActive
                          ? 'bg-slate-800 font-medium text-white'
                          : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-100',
                      ].join(' ')}
                      aria-current={isSubActive ? 'page' : undefined}
                    >
                      {sub.label}
                    </button>
                  </li>
                )
              })}
            </ul>
          ) : null}
        </div>

        {otherItems.map((item) => {
          const Icon = item.icon
          const isActive = active === item.key
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => onNavigate(item.key)}
              className={[
                'group flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm transition-colors duration-150',
                isActive
                  ? 'bg-[#1d6fd6] font-medium text-white shadow-sm'
                  : 'font-normal text-slate-300 hover:bg-slate-800 hover:text-white',
              ].join(' ')}
            >
              <Icon
                className={[
                  'h-[18px] w-[18px] shrink-0',
                  isActive ? 'text-white' : 'text-slate-400 group-hover:text-white',
                ].join(' ')}
                strokeWidth={1.75}
              />
              <span>{item.label}</span>
            </button>
          )
        })}
      </nav>

      <div className="border-t border-slate-700/80 px-4 py-3">
        <p className="text-[10px] font-medium uppercase leading-relaxed tracking-wide text-slate-500">
          Sekretariat Jenderal Biro SDM Kementerian Keuangan RI
        </p>
      </div>
    </aside>
  )
}
