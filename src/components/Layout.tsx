import { useState, type ReactNode } from 'react'
import { Sidebar } from './Sidebar'
import { TopBar } from './TopBar'
import { PageToolbar } from './PageToolbar'
import type { NavKey } from '../App'
import type { DashboardKind, ThematicSectionId } from '../constants/dashboardNav'

type Props = {
  active: NavKey
  onNavigate: (k: NavKey) => void
  dashboardKind: DashboardKind
  onDashboardKindChange: (kind: DashboardKind) => void
  thematicSection: ThematicSectionId
  searchQuery: string
  onSearchQueryChange: (v: string) => void
  onSearchSubmit: () => void
  children: ReactNode
}

export function Layout({
  active,
  onNavigate,
  dashboardKind,
  onDashboardKindChange,
  thematicSection,
  searchQuery,
  onSearchQueryChange,
  onSearchSubmit,
  children,
}: Props) {
  const [sidebarOpen, setSidebarOpen] = useState(true)

  return (
    <div className="flex h-screen min-h-0 overflow-hidden">
      {sidebarOpen ? (
        <Sidebar
          active={active}
          onNavigate={onNavigate}
          dashboardKind={dashboardKind}
          onDashboardKindChange={onDashboardKindChange}
        />
      ) : null}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <TopBar
          sidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
          searchQuery={searchQuery}
          onSearchQueryChange={onSearchQueryChange}
          onSearchSubmit={onSearchSubmit}
        />
        <PageToolbar
          active={active}
          onNavigate={onNavigate}
          dashboardKind={dashboardKind}
          thematicSection={thematicSection}
        />
        <main
          className={[
            'min-h-0 flex-1 overflow-y-auto overflow-x-hidden bg-canvas',
            active === 'dashboard' ? 'p-0' : 'p-4 md:p-6',
          ].join(' ')}
        >
          <div
            key={active === 'dashboard' ? `dashboard-${dashboardKind}` : active}
            className={[
              'animate-fade-in opacity-0-animate',
              active === 'dashboard' ? 'w-full max-w-none' : 'mx-auto max-w-6xl',
            ].join(' ')}
          >
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
