import { DashboardScrollSection } from '../components/dashboard/DashboardScrollSection'
import { NeedBasedSearchExplorer } from '../components/dashboard/NeedBasedSearchExplorer'

export function DashboardPage() {
  return (
    <div className="space-y-6 md:space-y-7">
      <DashboardScrollSection
        as="section"
        variant="reveal"
        className="rounded-2xl border border-slate-200/80 bg-white px-2 py-5 shadow-card ring-1 ring-slate-900/[0.03] backdrop-blur sm:px-3 sm:py-6 md:py-7"
      >
        <NeedBasedSearchExplorer />
      </DashboardScrollSection>
    </div>
  )
}
