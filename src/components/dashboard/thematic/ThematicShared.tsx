import type { ComponentProps, ReactNode } from 'react'
import {
  CartesianGrid,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipProps,
} from 'recharts'
import { useThematicDashboard } from '../../../context/ThematicDashboardContext'
import { filterNote, type ThematicUnitId, type ThematicYear } from '../../../data/thematicDashboardData'
import { DashboardScrollSection } from '../DashboardScrollSection'

export function ThematicFilterBar() {
  const { unit, year, setUnit, setYear, units, years } = useThematicDashboard()
  return (
    <div className="mb-4 flex flex-col gap-3 rounded-xl border border-slate-200/90 bg-white p-3 shadow-sm ring-1 ring-slate-900/[0.04] sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Filter terintegrasi</p>
        <p className="mt-0.5 text-xs text-slate-600">
          Berlaku untuk semua bagian dashboard tematik. Klik batang unit pada chart untuk memfilter.
        </p>
        <p className="mt-1 text-[11px] font-medium text-navy-900">{filterNote(unit, year)}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <label className="flex flex-col gap-1">
          <span className="text-[9px] font-semibold uppercase tracking-wide text-slate-500">Unit</span>
          <select
            value={unit}
            onChange={(e) => setUnit(e.target.value as ThematicUnitId)}
            className="min-w-[10rem] rounded-md border border-slate-200 bg-slate-50/80 px-2 py-1.5 text-[11px] text-navy-900 focus:border-[#1d6fd6]/50 focus:outline-none focus:ring-1 focus:ring-[#1d6fd6]/30"
          >
            {units.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-[9px] font-semibold uppercase tracking-wide text-slate-500">Tahun</span>
          <select
            value={year}
            onChange={(e) => setYear(Number(e.target.value) as ThematicYear)}
            className="rounded-md border border-slate-200 bg-slate-50/80 px-2 py-1.5 text-[11px] text-navy-900 focus:border-[#1d6fd6]/50 focus:outline-none focus:ring-1 focus:ring-[#1d6fd6]/30"
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  )
}

export function ThematicSectionShell({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: ReactNode
}) {
  return (
    <DashboardScrollSection
      as="section"
      variant="reveal"
      className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card ring-1 ring-slate-900/[0.03] sm:p-6 md:p-7"
    >
      <h2 className="text-lg font-semibold tracking-tight text-navy-900 md:text-xl">{title}</h2>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">{description}</p>
      <div className="mt-5 space-y-4">{children}</div>
    </DashboardScrollSection>
  )
}

export function KpiCard({
  label,
  value,
  sub,
  accent = 'blue',
}: {
  label: string
  value: string
  sub?: string
  accent?: 'blue' | 'teal' | 'violet' | 'amber'
}) {
  const border =
    accent === 'teal'
      ? 'border-teal-200/80'
      : accent === 'violet'
        ? 'border-violet-200/80'
        : accent === 'amber'
          ? 'border-amber-200/80'
          : 'border-[#1d6fd6]/25'
  return (
    <div className={`rounded-xl border bg-gradient-to-b from-white to-slate-50/80 p-4 shadow-sm ${border}`}>
      <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-bold tabular-nums tracking-tight text-navy-900">{value}</p>
      {sub ? <p className="mt-1 text-[10px] leading-snug text-slate-600">{sub}</p> : null}
    </div>
  )
}

export function ChartCard({
  title,
  subtitle,
  children,
  className = '',
}: {
  title: string
  subtitle?: string
  children: ReactNode
  className?: string
}) {
  return (
    <div
      className={`rounded-xl border border-slate-200/80 bg-gradient-to-b from-white to-slate-50/40 p-4 shadow-sm ring-1 ring-slate-900/[0.04] ${className}`}
    >
      <div className="border-b border-slate-100/90 pb-2.5">
        <p className="text-xs font-bold tracking-tight text-navy-900 sm:text-sm">{title}</p>
        {subtitle ? <p className="mt-0.5 text-[11px] leading-snug text-slate-500">{subtitle}</p> : null}
      </div>
      <div className="mt-3 min-h-[12rem] w-full">{children}</div>
    </div>
  )
}

export const THEMATIC_CHART_PALETTE = {
  navy: '#1e3a5f',
  brand: '#1d6fd6',
  brandLight: '#38bdf8',
  teal: '#0d9488',
  green: '#059669',
  amber: '#d97706',
  violet: '#7c3aed',
  slate: '#94a3b8',
} as const

export const CHART_TOOLTIP_STYLE = {
  fontSize: 11,
  borderRadius: 8,
  border: '1px solid #e2e8f0',
  boxShadow: '0 4px 14px rgba(15, 23, 42, 0.08)',
} as const

export const CHART_TOOLTIP_CURSOR = false as const

export const CHART_BAR_ACTIVE = {
  fillOpacity: 0.88,
  stroke: THEMATIC_CHART_PALETTE.brand,
  strokeWidth: 2,
} as const

export const CHART_BAR_RADIUS: [number, number, number, number] = [6, 6, 0, 0]

export const CHART_TICK = { fontSize: 11, fill: '#64748b', fontWeight: 500 } as const

export function ThematicGrid() {
  return <CartesianGrid vertical={false} stroke="#e8eef4" strokeDasharray="4 6" />
}

export function ThematicXAxis(props: ComponentProps<typeof XAxis>) {
  return <XAxis axisLine={{ stroke: '#cbd5e1' }} tickLine={false} tick={CHART_TICK} {...props} />
}

export function ThematicYAxis(props: ComponentProps<typeof YAxis>) {
  return <YAxis axisLine={false} tickLine={false} tick={CHART_TICK} {...props} />
}

export function ThematicTooltip({
  active,
  payload,
  label,
  unit = 'pegawai',
}: TooltipProps<number, string> & { unit?: string }) {
  if (!active || !payload?.length) return null
  const row = payload[0]
  const value = Number(row?.value ?? 0)
  const name = String(row?.name ?? label ?? '')
  const color =
    (row?.payload as { fill?: string } | undefined)?.fill ??
    row?.color ??
    THEMATIC_CHART_PALETTE.brand

  return (
    <div className="rounded-lg border border-slate-200/90 bg-white px-3 py-2 shadow-lg ring-1 ring-slate-900/[0.06]">
      <p className="max-w-[14rem] text-[10px] font-semibold uppercase tracking-wide text-slate-500">{name}</p>
      <p className="mt-1 tabular-nums">
        <span className="text-base font-bold text-navy-900">{fmtNum(value)}</span>
        <span className="ml-1.5 text-[11px] font-medium text-slate-500">{unit}</span>
      </p>
      <span className="mt-1.5 inline-block h-1 w-10 rounded-full" style={{ backgroundColor: String(color) }} aria-hidden />
    </div>
  )
}

export function thematicTooltipProps(unit = 'pegawai') {
  return {
    content: <ThematicTooltip unit={unit} />,
    cursor: CHART_TOOLTIP_CURSOR,
  } satisfies ComponentProps<typeof Tooltip>
}

export function fmtNum(n: number) {
  return n.toLocaleString('id-ID')
}

/** Formatter label permanen pada batang/garis — kosong jika nilai 0. */
export function formatChartValueLabel(v: unknown, compact = false) {
  const n = Number(v)
  if (!Number.isFinite(n) || n <= 0) return ''
  if (compact && n >= 10_000) return `${Math.round(n / 1000)}k`
  return fmtNum(n)
}

export const CHART_VALUE_LABEL_STYLE = {
  fontSize: 11,
  fill: '#0f172a',
  fontWeight: 700,
} as const

export const CHART_VALUE_LABEL_STYLE_ON_FILL = {
  fontSize: 8,
  fill: '#ffffff',
  fontWeight: 700,
} as const

/** Margin atas ekstra agar label angka + % tidak terpotong. */
export const CHART_MARGIN_WITH_TOP_LABELS = { top: 52, right: 12, left: 4, bottom: 0 } as const

export const DISIPLIN_STACK_KEYS = ['ringan', 'sedang', 'berat'] as const

export function formatChartPct(pct: number, value: number) {
  if (value <= 0) return ''
  if (pct > 0 && pct < 0.05) return '<0,1%'
  return `${pct.toLocaleString('id-ID', { maximumFractionDigits: 1, minimumFractionDigits: 1 })}%`
}

type BarLabelOpts = { showPercent?: boolean; dense?: boolean; onFill?: boolean }

/** Label permanen di atas batang vertikal: jumlah + % dari total kategori. */
export function createVerticalBarLabelContent(total: number, opts?: BarLabelOpts) {
  return function VerticalBarLabel(props: {
    x?: number | string
    y?: number | string
    width?: number | string
    value?: number | string
  }) {
    const x = Number(props.x ?? 0)
    const y = Number(props.y ?? 0)
    const width = Number(props.width ?? 0)
    const n = Number(props.value ?? 0)
    if (!Number.isFinite(n) || n <= 0 || !Number.isFinite(x) || !Number.isFinite(y)) return null

    const cx = x + width / 2
    const pct = total > 0 ? (n / total) * 100 : 0
    const pctStr = formatChartPct(pct, n)
    const showPercent = opts?.showPercent !== false

    if (opts?.dense) {
      const line = showPercent && pctStr ? `${fmtNum(n)} · ${pctStr}` : fmtNum(n)
      return (
        <text x={cx} y={y - 6} textAnchor="middle" fill="#0f172a" fontSize={8} fontWeight={700} pointerEvents="none">
          {line}
        </text>
      )
    }

    if (!showPercent) {
      return (
        <text x={cx} y={y - 6} textAnchor="middle" fill="#0f172a" fontSize={11} fontWeight={700} pointerEvents="none">
          {fmtNum(n)}
        </text>
      )
    }

    return (
      <text x={cx} y={y - 10} textAnchor="middle" pointerEvents="none">
        <tspan fill="#0f172a" fontSize={11} fontWeight={700}>
          {fmtNum(n)}
        </tspan>
        <tspan x={cx} dy="1.15em" fill="#64748b" fontSize={10} fontWeight={600}>
          {pctStr}
        </tspan>
      </text>
    )
  }
}

/** Label di ujung batang horizontal (pendidikan). */
export function createHorizontalBarLabelContent(total: number, opts?: BarLabelOpts) {
  return function HorizontalBarLabel(props: {
    x?: number | string
    y?: number | string
    width?: number | string
    height?: number | string
    value?: number | string
  }) {
    const x = Number(props.x ?? 0)
    const y = Number(props.y ?? 0)
    const width = Number(props.width ?? 0)
    const height = Number(props.height ?? 0)
    const n = Number(props.value ?? 0)
    if (!Number.isFinite(n) || n <= 0) return null

    const pct = total > 0 ? (n / total) * 100 : 0
    const pctStr = formatChartPct(pct, n)
    const labelX = x + width + 6
    const cy = y + height / 2
    const showPercent = opts?.showPercent !== false

    if (opts?.dense || !showPercent) {
      return (
        <text x={labelX} y={cy} dominantBaseline="middle" fill="#0f172a" fontSize={8} fontWeight={700} pointerEvents="none">
          {showPercent && pctStr ? `${fmtNum(n)} · ${pctStr}` : fmtNum(n)}
        </text>
      )
    }

    return (
      <text x={labelX} y={cy} dominantBaseline="middle" pointerEvents="none">
        <tspan fill="#0f172a" fontSize={9} fontWeight={700}>
          {fmtNum(n)}
        </tspan>
        <tspan dx={4} fill="#64748b" fontSize={8} fontWeight={600}>
          {pctStr}
        </tspan>
      </text>
    )
  }
}

/** Label total di atas batang bertumpuk (puncak stack). */
export function createStackedBarTopTotalLabelContent(stackKeys: readonly string[]) {
  return function StackedTopTotalLabel(props: {
    x?: number | string
    y?: number | string
    width?: number | string
    payload?: Record<string, string | number>
  }) {
    const x = Number(props.x ?? 0)
    const y = Number(props.y ?? 0)
    const width = Number(props.width ?? 0)
    const payload = props.payload
    if (!payload) return null

    const total = stackKeys.reduce((s, k) => s + Number(payload[k] ?? 0), 0)
    if (total <= 0 || !Number.isFinite(x) || !Number.isFinite(y)) return null

    return (
      <text
        x={x + width / 2}
        y={y - 10}
        textAnchor="middle"
        fill="#0f172a"
        fontSize={11}
        fontWeight={700}
        pointerEvents="none"
      >
        {fmtNum(total)}
      </text>
    )
  }
}

/** Label di dalam segmen batang bertumpuk. */
export function createStackedBarLabelContent(opts?: { onFill?: boolean }) {
  return function StackedBarLabel(props: {
    x?: number | string
    y?: number | string
    width?: number | string
    height?: number | string
    value?: number | string
  }) {
    const x = Number(props.x ?? 0)
    const y = Number(props.y ?? 0)
    const width = Number(props.width ?? 0)
    const height = Number(props.height ?? 0)
    const n = Number(props.value ?? 0)
    if (!Number.isFinite(n) || n <= 0 || height < 12) return null

    const cx = x + width / 2
    const cy = y + height / 2
    const fill = opts?.onFill ? '#ffffff' : '#422006'

    return (
      <text x={cx} y={cy} textAnchor="middle" dominantBaseline="central" fill={fill} fontSize={8} fontWeight={700} pointerEvents="none">
        {fmtNum(n)}
      </text>
    )
  }
}

/** Label titik garis/area (satu angka). */
export function createPointLabelContent() {
  return function PointLabel(props: { x?: number | string; y?: number | string; value?: number | string }) {
    const x = Number(props.x ?? 0)
    const y = Number(props.y ?? 0)
    const n = Number(props.value ?? 0)
    if (!Number.isFinite(n) || n <= 0) return null
    return (
      <text x={x} y={y - 8} textAnchor="middle" fill="#0f172a" fontSize={9} fontWeight={700} pointerEvents="none">
        {fmtNum(n)}
      </text>
    )
  }
}

const PIE_RADIAN = Math.PI / 180

/** Label permanen di dalam irisan pie: persentase + jumlah. */
export function renderPieSegmentLabel(props: {
  cx?: number | string
  cy?: number | string
  midAngle?: number
  innerRadius?: number
  outerRadius?: number
  percent?: number
  value?: number | string
}) {
  const cx = Number(props.cx ?? 0)
  const cy = Number(props.cy ?? 0)
  const midAngle = Number(props.midAngle ?? 0)
  const innerRadius = Number(props.innerRadius ?? 0)
  const outerRadius = Number(props.outerRadius ?? 0)
  const percent = Number(props.percent ?? 0)
  const value = Number(props.value ?? 0)

  if (!Number.isFinite(percent) || percent < 0.08) return null

  const ring = outerRadius - innerRadius
  const radius = innerRadius > 0 ? innerRadius + ring * 0.5 : outerRadius * 0.62
  const x = cx + radius * Math.cos(-midAngle * PIE_RADIAN)
  const y = cy + radius * Math.sin(-midAngle * PIE_RADIAN)
  const pctStr = `${(percent * 100).toFixed(1)}%`
  const onDark = percent >= 0.1

  return (
    <text x={x} y={y} fill={onDark ? '#ffffff' : '#0f172a'} textAnchor="middle" dominantBaseline="central" pointerEvents="none">
      <tspan x={x} dy="-0.5em" fontSize={11} fontWeight={700}>
        {pctStr}
      </tspan>
      <tspan x={x} dy="1.1em" fontSize={10} fontWeight={600} fill={onDark ? '#f1f5f9' : '#475569'}>
        {fmtNum(value)}
      </tspan>
    </text>
  )
}

export type ThematicPieDatum = { label: string; value: number; color: string; percent: number }

export function PieDetailList({ items }: { items: ThematicPieDatum[] }) {
  return (
    <ul className="mt-3 grid gap-2 border-t border-slate-100 pt-3 sm:grid-cols-2 lg:grid-cols-3" role="list">
      {items.map((item) => (
        <li
          key={item.label}
          className="flex items-start justify-between gap-3 rounded-lg border border-slate-100 bg-slate-50/90 px-3 py-2.5"
        >
          <span className="flex min-w-0 items-start gap-2">
            <span
              className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full ring-2 ring-white"
              style={{ backgroundColor: item.color }}
              aria-hidden
            />
            <span className="text-sm font-semibold leading-snug text-slate-800" title={item.label}>
              {item.label}
            </span>
          </span>
          <span className="shrink-0 text-right tabular-nums leading-tight">
            <span className="text-sm font-bold text-navy-900">{item.percent.toFixed(1)}%</span>
            <span className="mt-0.5 block text-xs font-medium text-slate-500">{fmtNum(item.value)} pegawai</span>
          </span>
        </li>
      ))}
    </ul>
  )
}

export function buildPieDetailItems(
  data: Array<Record<string, string | number>>,
  nameKey: string,
  valueKey: string,
  colorKey = 'color',
): ThematicPieDatum[] {
  const total = data.reduce((s, row) => s + Number(row[valueKey] ?? 0), 0)
  return data.map((row) => {
    const value = Number(row[valueKey] ?? 0)
    return {
      label: String(row[nameKey] ?? ''),
      value,
      color: String(row[colorKey] ?? '#94a3b8'),
      percent: total > 0 ? (value / total) * 100 : 0,
    }
  })
}
