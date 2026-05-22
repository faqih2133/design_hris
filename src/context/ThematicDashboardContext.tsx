import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import {
  KEMENKEU_UNITS,
  type ThematicUnitId,
  type ThematicYear,
  THEMATIC_YEARS,
  unitShortLabel,
} from '../data/thematicDashboardData'

type ThematicDashboardContextValue = {
  unit: ThematicUnitId
  year: ThematicYear
  setUnit: (u: ThematicUnitId) => void
  setYear: (y: ThematicYear) => void
  /** Klik segmen chart (mis. bar unit) → filter lintas section. */
  focusUnitFromChart: (unitShort: string) => void
  units: readonly ThematicUnitId[]
  years: readonly ThematicYear[]
}

const ThematicDashboardContext = createContext<ThematicDashboardContextValue | null>(null)

const SHORT_TO_UNIT: Record<string, ThematicUnitId> = {
  Agregat: 'Seluruh Kemenkeu',
  Sekjen: 'Sekretariat Jenderal',
  DJP: 'Direktorat Jenderal Pajak',
  DJBC: 'Direktorat Jenderal Bea dan Cukai',
  BKF: 'Badan Kebijakan Fiskal',
  DJKN: 'Direktorat Jenderal Perbendaharaan',
  DJA: 'Direktorat Jenderal Anggaran',
  DJK: 'Direktorat Jenderal Stabilitas Jasa Keuangan',
}

export function ThematicDashboardProvider({ children }: { children: ReactNode }) {
  const [unit, setUnit] = useState<ThematicUnitId>('Seluruh Kemenkeu')
  const [year, setYear] = useState<ThematicYear>(2024)

  const focusUnitFromChart = useCallback((unitShort: string) => {
    const match = SHORT_TO_UNIT[unitShort]
    if (match) setUnit(match)
  }, [])

  const value = useMemo(
    () => ({
      unit,
      year,
      setUnit,
      setYear,
      focusUnitFromChart,
      units: KEMENKEU_UNITS,
      years: THEMATIC_YEARS,
    }),
    [unit, year, focusUnitFromChart],
  )

  return <ThematicDashboardContext.Provider value={value}>{children}</ThematicDashboardContext.Provider>
}

export function useThematicDashboard() {
  const ctx = useContext(ThematicDashboardContext)
  if (!ctx) throw new Error('useThematicDashboard must be used within ThematicDashboardProvider')
  return ctx
}

export function resolveUnitFromBarLabel(label: string): ThematicUnitId | null {
  return SHORT_TO_UNIT[label] ?? KEMENKEU_UNITS.find((u) => unitShortLabel(u) === label) ?? null
}
