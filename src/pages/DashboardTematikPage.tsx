import { THEMATIC_SECTIONS, type ThematicSectionId } from '../constants/dashboardNav'
import { ThematicDashboardProvider } from '../context/ThematicDashboardContext'
import { ThematicFilterBar } from '../components/dashboard/thematic/ThematicShared'
import { ThematicSectionPanel } from '../components/dashboard/thematic/ThematicSectionPanels'

type Props = {
  section: ThematicSectionId
  onSectionChange: (id: ThematicSectionId) => void
}

function DashboardTematikContent({ section, onSectionChange }: Props) {
  return (
    <div className="flex min-h-[calc(100vh-7.5rem)] flex-col lg:flex-row">
      <nav
        className="shrink-0 border-b border-slate-200/90 bg-slate-100/90 lg:w-60 lg:border-b-0 lg:border-r xl:w-64"
        aria-label="Menu dashboard tematik"
      >
        <p className="hidden px-4 pt-4 text-[10px] font-semibold uppercase tracking-wider text-slate-500 lg:block">
          Dashboard tematik
        </p>
        <ul className="flex gap-0 overflow-x-auto lg:flex-col lg:overflow-visible lg:px-0 lg:py-2">
          {THEMATIC_SECTIONS.map((item) => {
            const isActive = section === item.id
            return (
              <li key={item.id} className="shrink-0 lg:shrink">
                <button
                  type="button"
                  onClick={() => onSectionChange(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={[
                    'relative w-full whitespace-nowrap border-l-[3px] px-4 py-3 text-left text-[13px] leading-snug transition lg:whitespace-normal',
                    isActive
                      ? 'border-[#1d6fd6] bg-white font-medium text-navy-900 shadow-sm'
                      : 'border-transparent font-normal text-slate-700 hover:bg-white/70 hover:text-navy-900',
                  ].join(' ')}
                >
                  {item.label}
                </button>
              </li>
            )
          })}
        </ul>
      </nav>
      <div className="min-w-0 flex-1 bg-canvas p-4 md:p-6">
        <ThematicFilterBar />
        <ThematicSectionPanel section={section} />
      </div>
    </div>
  )
}

/** Dashboard tematik Kemenkeu: sub-nav + filter terintegrasi + chart dinamis per bagian. */
export function DashboardTematikPage(props: Props) {
  return (
    <ThematicDashboardProvider>
      <DashboardTematikContent {...props} />
    </ThematicDashboardProvider>
  )
}
