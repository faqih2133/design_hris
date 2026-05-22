import { useMemo, type ComponentProps, type ReactElement, type ReactNode } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Cell,
  LabelList,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { ThematicSectionId } from '../../../constants/dashboardNav'
import { useThematicDashboard } from '../../../context/ThematicDashboardContext'
import {
  disiplinTrend,
  eselonDistribution,
  EXECUTIVE_HIGHLIGHTS,
  genderComposition,
  generasiPegawai,
  headcountByUnit,
  headcountForUnitYear,
  headcountTrend,
  jenisPegawaiComposition,
  kinerjaPerilaku,
  penugasanByType,
  pendidikanTerakhir,
  suksesiReadiness,
  tugasBelajarStatus,
} from '../../../data/thematicDashboardData'
import { thematicSectionLabel } from '../../../constants/dashboardNav'
import {
  buildPieDetailItems,
  CHART_BAR_ACTIVE,
  CHART_BAR_RADIUS,
  CHART_MARGIN_WITH_TOP_LABELS,
  ChartCard,
  createHorizontalBarLabelContent,
  createPointLabelContent,
  createStackedBarLabelContent,
  createStackedBarTopTotalLabelContent,
  createVerticalBarLabelContent,
  DISIPLIN_STACK_KEYS,
  fmtNum,
  KpiCard,
  PieDetailList,
  renderPieSegmentLabel,
  THEMATIC_CHART_PALETTE,
  thematicTooltipProps,
  ThematicGrid,
  ThematicSectionShell,
  ThematicXAxis,
  ThematicYAxis,
} from './ThematicShared'

type BarLabelLayout = 'vertical' | 'horizontal' | 'stacked' | 'point'

function BarValueLabels({
  data,
  dataKey,
  layout = 'vertical',
  showPercent = true,
  dense = false,
  onFill = false,
}: {
  data: Array<Record<string, string | number>>
  dataKey: string
  layout?: BarLabelLayout
  showPercent?: boolean
  dense?: boolean
  onFill?: boolean
}) {
  const total = useMemo(
    () => data.reduce((s, row) => s + Number(row[dataKey] ?? 0), 0),
    [data, dataKey],
  )

  const content = useMemo(() => {
    if (layout === 'point') return createPointLabelContent()
    if (layout === 'horizontal') return createHorizontalBarLabelContent(total, { showPercent, dense })
    if (layout === 'stacked') return createStackedBarLabelContent({ onFill })
    return createVerticalBarLabelContent(total, { showPercent, dense })
  }, [total, layout, showPercent, dense, onFill])

  const position: ComponentProps<typeof LabelList>['position'] =
    layout === 'horizontal' ? 'right' : layout === 'stacked' ? 'center' : 'top'

  return (
    <LabelList
      dataKey={dataKey}
      position={position}
      content={(props) => {
        const render = content as (p: typeof props) => ReactNode
        return render(props) as ReactElement | null
      }}
    />
  )
}

function BarChartWithDetail({
  data,
  valueKey,
  nameKey,
  colorKey = 'fill',
  children,
}: {
  data: Array<Record<string, string | number>>
  valueKey: string
  nameKey: string
  colorKey?: string
  children: ReactNode
}) {
  const items = buildPieDetailItems(data, nameKey, valueKey, colorKey)
  return (
    <>
      {children}
      <PieDetailList items={items} />
    </>
  )
}

function PieBlock({
  data,
  nameKey,
  valueKey,
  colorKey = 'color',
  innerRadius = 52,
  outerRadius = 82,
  height = 248,
}: {
  data: Array<Record<string, string | number>>
  nameKey: string
  valueKey: string
  colorKey?: string
  innerRadius?: number
  outerRadius?: number
  height?: number
}) {
  const items = buildPieDetailItems(data, nameKey, valueKey, colorKey)
  return (
    <>
      <ResponsiveContainer width="100%" height={height}>
        <PieChart margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
          <Pie
            data={data}
            dataKey={valueKey}
            nameKey={nameKey}
            cx="50%"
            cy="50%"
            innerRadius={innerRadius}
            outerRadius={outerRadius}
            paddingAngle={data.length > 1 ? 3 : 0}
            stroke="#ffffff"
            strokeWidth={2}
            label={renderPieSegmentLabel}
            labelLine={false}
            animationDuration={500}
          >
            {data.map((row, i) => (
              <Cell key={i} fill={String(row[colorKey] ?? THEMATIC_CHART_PALETTE.slate)} />
            ))}
          </Pie>
          <Tooltip {...thematicTooltipProps()} />
        </PieChart>
      </ResponsiveContainer>
      <PieDetailList items={items} />
    </>
  )
}

function useThematicData() {
  const { unit, year, focusUnitFromChart } = useThematicDashboard()
  return useMemo(
    () => ({
      unit,
      year,
      focusUnitFromChart,
      headcount: headcountForUnitYear(unit, year),
      trend: headcountTrend(unit),
      byUnit: headcountByUnit(year),
      jenis: jenisPegawaiComposition(unit, year),
      gender: genderComposition(unit, year),
      eselon: eselonDistribution(unit, year),
      penugasan: penugasanByType(unit, year),
      belajar: tugasBelajarStatus(unit, year),
      kinerja: kinerjaPerilaku(unit, year),
      disiplin: disiplinTrend(unit),
      pendidikan: pendidikanTerakhir(unit, year),
      generasi: generasiPegawai(unit, year),
      suksesi: suksesiReadiness(unit),
    }),
    [unit, year, focusUnitFromChart],
  )
}

function ExecutiveSummaryPanel() {
  const d = useThematicData()
  const pppk = d.jenis.find((x) => x.name === 'PPPK')?.value ?? 0
  const pns = d.jenis.find((x) => x.name === 'PNS')?.value ?? 0
  const pppkPct = d.headcount > 0 ? ((pppk / d.headcount) * 100).toFixed(1) : '0'

  return (
    <ThematicSectionShell
      title="Executive Summary"
      description="Ringkasan eksekutif indikator kepegawaian strategis Kementerian Keuangan — tren headcount, komposisi kunci, dan highlight kebijakan (data ilustrasi)."
    >
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Total ASN" value={fmtNum(d.headcount)} sub={`Per ${d.year} · filter unit aktif`} />
        <KpiCard label="Rasio PNS" value={`${d.headcount > 0 ? ((pns / d.headcount) * 100).toFixed(1) : 0}%`} sub="Terhadap total pegawai" accent="blue" />
        <KpiCard label="PPPK" value={fmtNum(pppk)} sub={`${pppkPct}% dari total`} accent="teal" />
        <KpiCard
          label="Siap suksesi"
          value={fmtNum(d.suksesi.find((x) => x.status === 'Siap now')?.jumlah ?? 0)}
          sub="Posisi struktural kunci"
          accent="violet"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="Tren headcount" subtitle="2022–2025 (ilustrasi)">
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={d.trend} margin={{ ...CHART_MARGIN_WITH_TOP_LABELS, right: 8, bottom: 0 }}>
              <defs>
                <linearGradient id="hcGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#1d6fd6" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#1d6fd6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <ThematicGrid />
              <XAxis dataKey="tahun" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
              <Tooltip {...thematicTooltipProps('ASN')} />
              <Area type="monotone" dataKey="jumlah" stroke="#1d6fd6" fill="url(#hcGrad)" strokeWidth={2}>
                <BarValueLabels data={d.trend} dataKey="jumlah" layout="point" showPercent={false} />
              </Area>
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Komposisi jenis pegawai" subtitle="PNS · PPPK · CPNS · Kontrak">
          <PieBlock data={d.jenis} nameKey="name" valueKey="value" innerRadius={48} outerRadius={78} height={220} />
        </ChartCard>
      </div>

      <ChartCard title="Perbandingan unit organisasi" subtitle="Klik batang untuk memfilter unit di seluruh dashboard">
        <BarChartWithDetail data={d.byUnit} nameKey="unit" valueKey="jumlah">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={d.byUnit} margin={{ ...CHART_MARGIN_WITH_TOP_LABELS, right: 8, bottom: 48 }}>
              <ThematicGrid />
              <ThematicXAxis dataKey="unit" angle={-32} textAnchor="end" height={56} tick={{ fontSize: 10 }} />
              <ThematicYAxis tickFormatter={(v) => `${Math.round(Number(v) / 1000)}k`} />
              <Tooltip {...thematicTooltipProps('ASN')} />
              <Bar
                dataKey="jumlah"
                fill={THEMATIC_CHART_PALETTE.brand}
                radius={CHART_BAR_RADIUS}
                maxBarSize={48}
                activeBar={CHART_BAR_ACTIVE}
                cursor="pointer"
                onClick={(row) => d.focusUnitFromChart(row.unit)}
              >
                <BarValueLabels data={d.byUnit} dataKey="jumlah" dense />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </BarChartWithDetail>
      </ChartCard>

      <ul className="rounded-xl border border-slate-200/90 bg-slate-50/60 p-4 text-sm leading-relaxed text-slate-700">
        {EXECUTIVE_HIGHLIGHTS.map((h) => (
          <li key={h} className="flex gap-2 border-b border-slate-200/60 py-2 last:border-0 last:pb-0 first:pt-0">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1d6fd6]" aria-hidden />
            {h}
          </li>
        ))}
      </ul>
    </ThematicSectionShell>
  )
}

function StatistikUmumPanel() {
  const d = useThematicData()
  return (
    <ThematicSectionShell
      title="Statistik Umum"
      description="Statistik umum pegawai: jenis kepegawaian, gender, pendidikan, dan generasi — selaras filter unit & tahun."
    >
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <KpiCard label="Laki-laki" value={fmtNum(d.gender[0]?.value ?? 0)} accent="blue" />
        <KpiCard label="Perempuan" value={fmtNum(d.gender[1]?.value ?? 0)} accent="violet" />
        <KpiCard label="S1 ke atas" value={fmtNum((d.pendidikan[2]?.jumlah ?? 0) + (d.pendidikan[0]?.jumlah ?? 0) + (d.pendidikan[1]?.jumlah ?? 0))} accent="teal" />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="Jenis kelamin">
          <PieBlock data={d.gender} nameKey="name" valueKey="value" outerRadius={80} height={220} />
        </ChartCard>
        <ChartCard title="Pendidikan terakhir">
          <BarChartWithDetail data={d.pendidikan} nameKey="tingkat" valueKey="jumlah">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={d.pendidikan} layout="vertical" margin={{ left: 8, right: 72, top: 8, bottom: 8 }}>
                <ThematicGrid />
                <XAxis type="number" tick={{ fontSize: 10 }} />
                <YAxis type="category" dataKey="tingkat" width={72} tick={{ fontSize: 9 }} />
                <Tooltip {...thematicTooltipProps()} />
                <Bar dataKey="jumlah" fill="#0d9488" radius={[0, 4, 4, 0]}>
                  <BarValueLabels data={d.pendidikan} dataKey="jumlah" layout="horizontal" />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </BarChartWithDetail>
        </ChartCard>
        <ChartCard title="Generasi pegawai" className="lg:col-span-2">
          <BarChartWithDetail data={d.generasi} nameKey="generasi" valueKey="jumlah">
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={d.generasi} margin={{ ...CHART_MARGIN_WITH_TOP_LABELS, right: 8, bottom: 8 }}>
                <ThematicGrid />
              <XAxis dataKey="generasi" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
                <Tooltip {...thematicTooltipProps()} />
                <Bar dataKey="jumlah" fill="#7c3aed" radius={[4, 4, 0, 0]}>
                  <BarValueLabels data={d.generasi} dataKey="jumlah" />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </BarChartWithDetail>
        </ChartCard>
      </div>
    </ThematicSectionShell>
  )
}

function StatistikTalentaPanel() {
  const d = useThematicData()
  const fungsional = d.eselon.find((x) => x.name === 'Fungsional')?.jumlah ?? 0
  return (
    <ThematicSectionShell
      title="Statistik Talenta dan Jabatan"
      description="Talenta, jenjang jabatan, eselon, dan kesiapan suksesi pada unit terpilih."
    >
      <div className="grid gap-3 sm:grid-cols-3">
        <KpiCard label="Fungsional" value={fmtNum(fungsional)} sub="Tenaga ahli" accent="teal" />
        <KpiCard label="Eselon III–IV" value={fmtNum((d.eselon[1]?.jumlah ?? 0) + (d.eselon[2]?.jumlah ?? 0))} accent="blue" />
        <KpiCard label="Kandidat suksesi" value={fmtNum(d.suksesi.reduce((s, x) => s + x.jumlah, 0))} accent="violet" />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="Distribusi jenjang jabatan" subtitle="Hover batang untuk detail · warna selaras legenda">
          <BarChartWithDetail data={d.eselon} nameKey="name" valueKey="jumlah" colorKey="fill">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={d.eselon}
                margin={{ ...CHART_MARGIN_WITH_TOP_LABELS, right: 12, bottom: 52 }}
                barCategoryGap="22%"
                maxBarSize={52}
              >
                <ThematicGrid />
                <ThematicXAxis dataKey="name" angle={-18} textAnchor="end" height={52} interval={0} />
                <ThematicYAxis tickFormatter={(v) => `${Math.round(Number(v) / 1000)}k`} width={44} />
                <Tooltip {...thematicTooltipProps()} />
                <Bar dataKey="jumlah" radius={CHART_BAR_RADIUS} activeBar={CHART_BAR_ACTIVE} animationDuration={450}>
                  {d.eselon.map((e) => (
                    <Cell key={e.name} fill={e.fill} />
                  ))}
                  <BarValueLabels data={d.eselon} dataKey="jumlah" />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </BarChartWithDetail>
        </ChartCard>
        <ChartCard title="Kesiapan suksesi eselon" subtitle="Donut chart · rincian lengkap di bawah">
          <PieBlock data={d.suksesi} nameKey="status" valueKey="jumlah" innerRadius={58} outerRadius={84} height={260} />
        </ChartCard>
      </div>
    </ThematicSectionShell>
  )
}

function StatistikPenugasanPanel() {
  const d = useThematicData()
  const total = d.penugasan.reduce((s, x) => s + x.jumlah, 0)
  return (
    <ThematicSectionShell
      title="Statistik Pegawai Penugasan"
      description="Pegawai dalam penugasan lintas unit, perwakilan, dan tim percepatan program Kemenkeu."
    >
      <KpiCard label="Total penugasan aktif" value={fmtNum(total)} sub="~8% dari headcount unit (ilustrasi)" accent="amber" />
      <ChartCard title="Jenis penugasan">
        <BarChartWithDetail data={d.penugasan} nameKey="jenis" valueKey="jumlah">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={d.penugasan} margin={{ ...CHART_MARGIN_WITH_TOP_LABELS, right: 8, bottom: 8 }}>
              <ThematicGrid />
              <XAxis dataKey="jenis" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip {...thematicTooltipProps()} />
              <Bar dataKey="jumlah" fill="#d97706" radius={[4, 4, 0, 0]}>
                <BarValueLabels data={d.penugasan} dataKey="jumlah" />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </BarChartWithDetail>
      </ChartCard>
      <ChartCard title="Tren penugasan (indeks)" subtitle="Terhubung dengan tren headcount unit">
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={d.trend} margin={{ ...CHART_MARGIN_WITH_TOP_LABELS, right: 8, bottom: 8 }}>
            <ThematicGrid />
            <XAxis dataKey="tahun" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip {...thematicTooltipProps()} />
            <Line type="monotone" dataKey="jumlah" stroke="#d97706" strokeWidth={2} dot={{ r: 3 }}>
              <BarValueLabels data={d.trend} dataKey="jumlah" layout="point" showPercent={false} />
            </Line>
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>
    </ThematicSectionShell>
  )
}

function StatistikTugasBelajarPanel() {
  const d = useThematicData()
  const total = d.belajar.reduce((s, x) => s + x.jumlah, 0)
  return (
    <ThematicSectionShell
      title="Statistik Tugas Belajar"
      description="Program tugas belajar, beasiswa, dan status studi lanjut pegawai Kemenkeu."
    >
      <KpiCard label="Peserta tugas belajar" value={fmtNum(total)} sub={`Tahun ${d.year}`} accent="blue" />
      <ChartCard title="Status studi & kelulusan">
        <PieBlock data={d.belajar} nameKey="status" valueKey="jumlah" innerRadius={55} outerRadius={90} height={260} />
      </ChartCard>
    </ThematicSectionShell>
  )
}

function StatistikKarakterPanel() {
  const d = useThematicData()
  const kinerjaTotal = d.kinerja.reduce((s, row) => s + row.jumlah, 0)
  return (
    <ThematicSectionShell
      title="Statistik Karakter dan Disiplin"
      description="Kelas perilaku kinerja dan tren catatan disiplin (ringan, sedang, berat) — data ilustrasi."
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="Kelas perilaku kinerja">
          <BarChartWithDetail data={d.kinerja} nameKey="kelas" valueKey="jumlah" colorKey="color">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={d.kinerja}
                margin={{ ...CHART_MARGIN_WITH_TOP_LABELS, right: 8, bottom: 44 }}
                style={{ overflow: 'visible' }}
              >
                <ThematicGrid />
                <ThematicXAxis dataKey="kelas" angle={-12} textAnchor="end" height={44} tick={{ fontSize: 10 }} />
                <ThematicYAxis />
                <Tooltip {...thematicTooltipProps()} />
                <Bar dataKey="jumlah" radius={CHART_BAR_RADIUS} activeBar={CHART_BAR_ACTIVE} maxBarSize={52}>
                  {d.kinerja.map((e) => (
                    <Cell key={e.kelas} fill={e.color} />
                  ))}
                  <LabelList
                    dataKey="jumlah"
                    position="top"
                    content={(props) => {
                      const render = createVerticalBarLabelContent(kinerjaTotal, { showPercent: true, dense: true })
                      return render(props) as ReactElement | null
                    }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </BarChartWithDetail>
        </ChartCard>
        <ChartCard title="Tren disiplin per tahun">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart
              data={d.disiplin}
              margin={{ ...CHART_MARGIN_WITH_TOP_LABELS, right: 8, bottom: 8 }}
              style={{ overflow: 'visible' }}
            >
              <ThematicGrid />
              <ThematicXAxis dataKey="tahun" />
              <ThematicYAxis />
              <Tooltip {...thematicTooltipProps()} />
              <Legend wrapperStyle={{ fontSize: 10 }} />
              <Bar dataKey="ringan" stackId="a" fill="#fbbf24">
                <BarValueLabels data={d.disiplin} dataKey="ringan" layout="stacked" />
              </Bar>
              <Bar dataKey="sedang" stackId="a" fill="#f97316">
                <BarValueLabels data={d.disiplin} dataKey="sedang" layout="stacked" onFill />
              </Bar>
              <Bar dataKey="berat" stackId="a" fill="#dc2626" radius={[4, 4, 0, 0]}>
                <LabelList
                  dataKey="berat"
                  position="top"
                  content={(props) => {
                    const render = createStackedBarTopTotalLabelContent(DISIPLIN_STACK_KEYS)
                    return render(props) as ReactElement | null
                  }}
                />
                <BarValueLabels data={d.disiplin} dataKey="berat" layout="stacked" onFill />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </ThematicSectionShell>
  )
}

export function ThematicSectionPanel({ section }: { section: ThematicSectionId }) {
  switch (section) {
    case 'executive-summary':
      return <ExecutiveSummaryPanel />
    case 'statistik-umum':
      return <StatistikUmumPanel />
    case 'statistik-talenta-jabatan':
      return <StatistikTalentaPanel />
    case 'statistik-pegawai-penugasan':
      return <StatistikPenugasanPanel />
    case 'statistik-tugas-belajar':
      return <StatistikTugasBelajarPanel />
    case 'statistik-karakter-disiplin':
      return <StatistikKarakterPanel />
    default:
      return (
        <ThematicSectionShell title={thematicSectionLabel(section)} description="">
          <p className="text-sm text-slate-600">Bagian belum tersedia.</p>
        </ThematicSectionShell>
      )
  }
}
