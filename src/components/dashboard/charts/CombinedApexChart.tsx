import { useMemo } from 'react'
import Chart from 'react-apexcharts'
import type { ApexFormatterOpts, ApexOptions } from 'apexcharts'

export type CombinedBarLayout = 'grouped' | 'stacked'

type Props = {
  chartData: (string | number)[][]
  colors?: string[]
  mode: 'trend' | 'grouped'
  layout?: CombinedBarLayout
  maxValue?: number
  height?: number
}

function parseChartMatrix(chartData: (string | number)[][]) {
  const header = chartData[0] ?? []
  const seriesNames = header.slice(1).map(String)
  const categories: string[] = []
  const series = seriesNames.map((name) => ({ name, data: [] as number[] }))

  for (let i = 1; i < chartData.length; i++) {
    const row = chartData[i]!
    categories.push(String(row[0] ?? ''))
    for (let j = 0; j < seriesNames.length; j++) {
      const n = Number(row[j + 1] ?? 0)
      series[j]!.data.push(Number.isFinite(n) ? n : 0)
    }
  }

  return { categories, series, seriesNames }
}

function formatPct(pct: number, value: number) {
  if (value <= 0) return ''
  if (pct > 0 && pct < 0.05) return '<0,1%'
  return `${pct.toLocaleString('id-ID', { maximumFractionDigits: 1, minimumFractionDigits: 1 })}%`
}

const TREND_LINE_PALETTE = [
  '#1d6fd6',
  '#0d9488',
  '#7c3aed',
  '#ea580c',
  '#db2777',
  '#059669',
] as const

function trendYMax(dataMax: number | undefined) {
  const base = Math.max(1, dataMax ?? 1)
  return Math.ceil(base * 1.12)
}

export function CombinedApexChart({
  chartData,
  colors,
  mode,
  layout = 'grouped',
  maxValue,
  height = 320,
}: Props) {
  const { categories, series, seriesNames } = useMemo(() => parseChartMatrix(chartData), [chartData])
  const seriesCount = seriesNames.length
  const catCount = categories.length
  const stacked = layout === 'stacked'
  const dense = seriesCount > 4 || catCount > 5

  const palette =
    colors && colors.length > 0
      ? colors
      : mode === 'trend'
        ? [...TREND_LINE_PALETTE]
        : ['#1d6fd6', '#0d9488', '#7c3aed', '#d97706', '#db2777', '#059669', '#2563eb', '#64748b']

  const trendMax = trendYMax(maxValue)

  const options: ApexOptions = useMemo(() => {
    if (mode === 'trend') {
      const singleSeries = seriesCount === 1
      /** Label titik hanya untuk satu garis agar tidak menumpuk seperti kotak gelap. */
      const showPointLabels = singleSeries && catCount <= 10
      return {
        chart: {
          type: 'line',
          toolbar: { show: false },
          zoom: { enabled: false },
          fontFamily: '"Segoe UI", system-ui, sans-serif',
          animations: { enabled: true, speed: 650 },
          dropShadow: { enabled: singleSeries, top: 2, left: 0, blur: 8, opacity: 0.1 },
          background: 'transparent',
        },
        states: {
          hover: { filter: { type: 'lighten' } },
          active: {
            allowMultipleDataPointsSelection: false,
            filter: { type: 'darken' },
          },
        },
        stroke: {
          curve: singleSeries ? 'smooth' : 'straight',
          width: singleSeries ? 3.5 : dense ? 3 : 3.25,
          lineCap: 'round',
          dashArray: 0,
        },
        markers: {
          size: singleSeries ? 6 : dense ? 4.5 : 5,
          strokeWidth: 2,
          strokeColors: '#fff',
          hover: { size: singleSeries ? 9 : 7, sizeOffset: 2 },
        },
        colors: palette,
        fill: singleSeries
          ? {
              type: 'gradient',
              gradient: {
                shade: 'light',
                type: 'vertical',
                shadeIntensity: 0.2,
                opacityFrom: 0.42,
                opacityTo: 0.04,
                stops: [0, 85, 100],
              },
            }
          : {
              type: 'solid',
              opacity: 0,
            },
        dataLabels: {
          enabled: showPointLabels,
          offsetY: -10,
          formatter: (val: number) => (val > 0 ? Math.round(val).toLocaleString('id-ID') : ''),
          style: {
            fontSize: '11px',
            fontWeight: 700,
            colors: ['#ffffff'],
          },
          background: {
            enabled: true,
            foreColor: '#f8fafc',
            backgroundColor: '#0f172a',
            padding: 6,
            borderRadius: 8,
            borderWidth: 0,
            opacity: 0.94,
            dropShadow: { enabled: false },
          },
        },
        xaxis: {
          categories,
          title: {
            text: 'Periode',
            offsetY: 4,
            style: { fontSize: '11px', fontWeight: 700, color: '#475569', fontFamily: 'inherit' },
          },
          axisBorder: { show: true, color: '#e2e8f0', height: 1 },
          axisTicks: { show: false },
          crosshairs: {
            show: true,
            stroke: { color: '#94a3b8', width: 1, dashArray: 4 },
          },
          labels: {
            style: { colors: '#334155', fontSize: '12px', fontWeight: 600 },
          },
        },
        yaxis: {
          max: trendMax,
          min: 0,
          tickAmount: 5,
          forceNiceScale: true,
          title: {
            text: 'Jumlah pegawai',
            style: { fontSize: '11px', fontWeight: 700, color: '#475569', fontFamily: 'inherit' },
          },
          labels: {
            style: { colors: '#64748b', fontSize: '11px', fontWeight: 500 },
            formatter: (v) => Math.round(v).toLocaleString('id-ID'),
          },
        },
        grid: {
          borderColor: '#e2e8f0',
          strokeDashArray: 4,
          padding: { top: showPointLabels ? 28 : 12, right: 16, left: 8, bottom: 4 },
          xaxis: { lines: { show: false } },
          yaxis: { lines: { show: true } },
        },
        legend: {
          show: seriesCount > 1,
          position: 'bottom',
          horizontalAlign: 'center',
          fontSize: '11px',
          fontWeight: 600,
          labels: { colors: '#334155' },
          markers: {
            size: 10,
            strokeWidth: 2,
            shape: 'circle',
            offsetX: -3,
          },
          itemMargin: { horizontal: 12, vertical: 6 },
          onItemHover: { highlightDataSeries: true },
        },
        tooltip: {
          theme: 'light',
          shared: true,
          intersect: false,
          fillSeriesColor: true,
          style: { fontSize: '12px' },
          x: { show: true },
          marker: { show: true },
          y: {
            formatter: (v) => `${Math.round(v).toLocaleString('id-ID')} pegawai`,
            title: { formatter: (name) => `${name}` },
          },
        },
      } satisfies ApexOptions
    }

    return {
      chart: {
        type: 'bar',
        stacked,
        stackType: stacked ? '100%' : undefined,
        toolbar: { show: false },
        fontFamily: '"Segoe UI", system-ui, sans-serif',
        animations: { enabled: true, speed: 450 },
        background: 'transparent',
      },
      plotOptions: {
        bar: {
          horizontal: false,
          columnWidth: stacked ? '56%' : dense ? '76%' : '58%',
          borderRadius: stacked ? 4 : 6,
          borderRadiusApplication: 'end',
          borderRadiusWhenStacked: 'last',
          dataLabels: { position: 'top' },
        },
      },
      colors: palette,
      fill: {
        type: 'gradient',
        gradient: {
          shade: 'light',
          type: 'vertical',
          shadeIntensity: 0.2,
          opacityFrom: stacked ? 0.95 : 0.92,
          opacityTo: stacked ? 0.88 : 0.78,
          stops: [0, 100],
        },
      },
      dataLabels: {
        enabled: true,
        formatter(val: number, opts?: ApexFormatterOpts) {
          const seriesIndex = opts?.seriesIndex ?? 0
          const dataPointIndex = opts?.dataPointIndex ?? 0
          const cfg = ((opts?.w as { config?: { series?: { data: number[] }[] } } | undefined)?.config?.series ??
            []) as { data: number[] }[]
          if (stacked) {
            let topIdx = -1
            for (let i = cfg.length - 1; i >= 0; i--) {
              if ((cfg[i]?.data[dataPointIndex] ?? 0) > 0) {
                topIdx = i
                break
              }
            }
            if (seriesIndex !== topIdx) return ''
            const total = cfg.reduce((s, ser) => s + (ser.data[dataPointIndex] ?? 0), 0)
            const pct = total > 0 ? (val / total) * 100 : 0
            if (dense) return formatPct(pct, val)
            return `${Math.round(val).toLocaleString('id-ID')}\n${formatPct(pct, val)}`
          }
          if (val <= 0) return ''
          const rowTotal = cfg.reduce((s, ser) => s + (ser.data[dataPointIndex] ?? 0), 0)
          const pct = rowTotal > 0 ? (val / rowTotal) * 100 : 0
          if (dense) return formatPct(pct, val)
          return `${Math.round(val).toLocaleString('id-ID')}\n${formatPct(pct, val)}`
        },
        style: {
          fontSize: stacked ? '10px' : dense ? '9px' : '11px',
          fontWeight: 700,
          colors: stacked ? ['#ffffff'] : ['#0f172a'],
        },
        background: { enabled: false },
      },
      xaxis: {
        categories,
        axisBorder: { color: '#cbd5e1' },
        axisTicks: { show: false },
        labels: {
          style: { colors: '#64748b', fontSize: '11px', fontWeight: 500 },
          rotate: catCount > 4 ? -22 : 0,
          rotateAlways: catCount > 4,
          trim: true,
          hideOverlappingLabels: true,
        },
      },
      yaxis: {
        max: stacked ? 100 : maxValue,
        min: 0,
        tickAmount: stacked ? 5 : undefined,
        labels: {
          style: { colors: '#64748b', fontSize: '11px' },
          formatter: (v) => (stacked ? `${Math.round(v)}%` : Math.round(v).toLocaleString('id-ID')),
        },
      },
      grid: {
        borderColor: '#e8eef4',
        strokeDashArray: 4,
        xaxis: { lines: { show: false } },
        padding: { top: 8, right: 12, left: 8 },
      },
      legend: {
        position: 'bottom',
        horizontalAlign: 'center',
        fontSize: '11px',
        fontWeight: 500,
        markers: { size: 10, strokeWidth: 0 },
        itemMargin: { horizontal: 10, vertical: 6 },
      },
      tooltip: {
        shared: true,
        intersect: false,
        y: {
          formatter: (v: number, opts?: ApexFormatterOpts) => {
            if (!stacked) return `${Math.round(v).toLocaleString('id-ID')} pegawai`
            const idx = opts?.dataPointIndex ?? 0
            const cfg = ((opts?.w as { config?: { series?: { data: number[] }[] } } | undefined)?.config?.series ??
              []) as { data: number[] }[]
            const raw = cfg[opts?.seriesIndex ?? 0]?.data[idx] ?? 0
            return `${Math.round(raw).toLocaleString('id-ID')} pegawai (${Math.round(v)}%)`
          },
        },
      },
    } satisfies ApexOptions
  }, [mode, stacked, dense, categories, catCount, maxValue, palette, seriesCount, trendMax])

  if (categories.length === 0 || series.length === 0) {
    return (
      <div className="flex h-full min-h-[12rem] items-center justify-center text-sm text-slate-500">
        Tidak ada data chart
      </div>
    )
  }

  const chartEl = (
    <Chart
      options={options}
      series={series}
      type={mode === 'trend' ? 'line' : 'bar'}
      height={height}
      width="100%"
    />
  )

  if (mode === 'trend') {
    return (
      <div className="relative overflow-hidden rounded-xl border border-slate-200/90 bg-gradient-to-br from-slate-50/80 via-white to-[#1d6fd6]/[0.04] px-1 pb-0.5 pt-2 shadow-sm ring-1 ring-slate-900/[0.04]">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgb(226 232 240 / 0.45) 1px, transparent 1px), linear-gradient(to bottom, rgb(226 232 240 / 0.35) 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-[#1d6fd6]/12 blur-3xl"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -bottom-6 -left-6 h-28 w-28 rounded-full bg-teal-500/10 blur-2xl"
          aria-hidden
        />
        <div className="relative">{chartEl}</div>
      </div>
    )
  }

  return <div className="rounded-lg bg-gradient-to-b from-slate-50/50 to-white px-0.5 pt-1">{chartEl}</div>
}
