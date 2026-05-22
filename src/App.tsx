import { useCallback, useEffect, useState } from 'react'
import { Layout } from './components/Layout'
import { DashboardPage } from './pages/DashboardPage'
import { SearchPage, SEARCH_PAGE_FILTERS, type SearchPageFilter } from './pages/SearchPage'
import { AIRecommendationsPage } from './pages/AIRecommendationsPage'
import { EmployeeProfilePage } from './pages/EmployeeProfilePage'
import type {
  DynamicEmployeesPayload,
  EmployeeProfile,
} from './components/dashboard/NeedBasedSearchExplorer'
import { DynamicEmployeesPage } from './pages/DynamicEmployeesPage'
import { DashboardTematikPage } from './pages/DashboardTematikPage'
import type { DashboardKind, ThematicSectionId } from './constants/dashboardNav'

export type NavKey = 'dashboard' | 'search' | 'ai' | 'profile' | 'dynamicEmployees'

const LS_APP_DRAFT = 'hris:app:draft:v1'

export default function App() {
  const [active, setActive] = useState<NavKey>('dashboard')
  const [dashboardKind, setDashboardKind] = useState<DashboardKind>('demografi')
  const [thematicSection, setThematicSection] = useState<ThematicSectionId>('executive-summary')
  const [searchQuery, setSearchQuery] = useState('')
  const [searchFilter, setSearchFilter] = useState<SearchPageFilter>('Semua')
  const [appDraftReady, setAppDraftReady] = useState(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LS_APP_DRAFT)
      if (raw) {
        const j = JSON.parse(raw) as { query?: unknown; filter?: unknown }
        if (typeof j.query === 'string') setSearchQuery(j.query)
        if (typeof j.filter === 'string' && (SEARCH_PAGE_FILTERS as readonly string[]).includes(j.filter)) {
          setSearchFilter(j.filter as SearchPageFilter)
        }
      }
    } catch {
      /* ignore */
    }
    setAppDraftReady(true)
  }, [])

  useEffect(() => {
    if (!appDraftReady) return
    const id = window.setTimeout(() => {
      try {
        localStorage.setItem(LS_APP_DRAFT, JSON.stringify({ query: searchQuery, filter: searchFilter }))
      } catch {
        /* ignore */
      }
    }, 400)
    return () => window.clearTimeout(id)
  }, [searchQuery, searchFilter, appDraftReady])
  const [selectedProfile, setSelectedProfile] = useState<EmployeeProfile | null>(null)
  const [dynamicEmployeesPayload] = useState<DynamicEmployeesPayload | null>(null)

  const onSearchSubmit = useCallback(() => {
    setActive('search')
  }, [])

  const onNavigate = useCallback((k: NavKey) => {
    setActive(k)
  }, [])

  const onDashboardKindChange = useCallback((kind: DashboardKind) => {
    setDashboardKind(kind)
    if (kind === 'tematik') {
      setThematicSection('executive-summary')
    }
  }, [])

  const onOpenProfile = useCallback((profile: EmployeeProfile) => {
    setSelectedProfile(profile)
    setActive('profile')
  }, [])

  return (
    <Layout
      active={active}
      onNavigate={onNavigate}
      dashboardKind={dashboardKind}
      onDashboardKindChange={onDashboardKindChange}
      thematicSection={thematicSection}
      searchQuery={searchQuery}
      onSearchQueryChange={setSearchQuery}
      onSearchSubmit={onSearchSubmit}
    >
      {active === 'dashboard' && dashboardKind === 'demografi' && <DashboardPage />}
      {active === 'dashboard' && dashboardKind === 'tematik' && (
        <DashboardTematikPage section={thematicSection} onSectionChange={setThematicSection} />
      )}
      {active === 'search' && (
        <SearchPage
          query={searchQuery}
          onQueryChange={setSearchQuery}
          activeFilter={searchFilter}
          onFilterChange={setSearchFilter}
          onBack={() => setActive('dashboard')}
        />
      )}
      {active === 'ai' && <AIRecommendationsPage onBack={() => setActive('dashboard')} />}
      {active === 'profile' && selectedProfile && (
        <EmployeeProfilePage profile={selectedProfile} onBack={() => setActive('dashboard')} />
      )}
      {active === 'dynamicEmployees' && dynamicEmployeesPayload && (
        <DynamicEmployeesPage
          payload={dynamicEmployeesPayload}
          onBack={() => setActive('dashboard')}
          onOpenProfile={onOpenProfile}
        />
      )}
    </Layout>
  )
}
