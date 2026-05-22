import { useMemo, useState } from 'react'
import { ArrowLeft, Bot, Database, MessageSquare, Send, Sparkles, User } from 'lucide-react'
import { Chart } from 'react-google-charts'
import {
  getFrontendEmployeeRows,
  type EmployeeRow,
} from '../components/dashboard/NeedBasedSearchExplorer'
import { loadAutosaveSnapshot } from '../lib/explorerPersist'

type ChatMessage = {
  role: 'user' | 'assistant'
  text: string
  viz?: VizPayload
}

type VizPayload =
  | { kind: 'gender' | 'status'; title: string; data: { name: string; value: number; color: string }[] }
  | { kind: 'rank' | 'city' | 'generation' | 'province' | 'island'; title: string; data: { name: string; value: number }[] }
type DrillInsight = {
  sourceKind: VizPayload['kind']
  sourceLabel: string
  total: number
  summary: string
  detailChartTitle: string
  detailData: { name: string; value: number }[]
}

function hashIndex(value: string, mod: number): number {
  let h = 0
  for (let i = 0; i < value.length; i += 1) h = (h * 31 + value.charCodeAt(i)) % 100000
  return h % mod
}

function pseudoIndonesiaCoords(name: string): { lat: number; lng: number } {
  const lat = -9 + hashIndex(`${name}-lat`, 60) * 0.18
  const lng = 96 + hashIndex(`${name}-lng`, 250) * 0.19
  return { lat, lng }
}

const ISLAND_COORDS: Record<string, { lat: number; lng: number }> = {
  Jawa: { lat: -7.3, lng: 110.2 },
  Sumatera: { lat: -0.7, lng: 101.5 },
  Kalimantan: { lat: -0.3, lng: 113.8 },
  Sulawesi: { lat: -2.4, lng: 120.2 },
  'Bali-Nusra': { lat: -8.4, lng: 117.8 },
  'Maluku-Papua': { lat: -3.2, lng: 132.5 },
}

const PROVINCE_GEO_CODE: Record<string, string> = {
  'DKI Jakarta': 'ID-JK',
  'Jawa Barat': 'ID-JB',
  'Jawa Tengah': 'ID-JT',
  'Jawa Timur': 'ID-JI',
  'Sumatera Utara': 'ID-SU',
  'Sulawesi Selatan': 'ID-SN',
}

const CITY_TO_PROVINCE_GEO_CODE: Record<string, string> = {
  Jakarta: 'ID-JK',
  Bandung: 'ID-JB',
  Semarang: 'ID-JT',
  Surabaya: 'ID-JI',
  Medan: 'ID-SU',
  Makassar: 'ID-SN',
}

const ISLAND_TO_PROVINCE_GEO_CODES: Record<string, string[]> = {
  Jawa: ['ID-JK', 'ID-JB', 'ID-JT', 'ID-JI'],
  Sumatera: ['ID-SU'],
  Sulawesi: ['ID-SN'],
}

const SAMPLE_QUESTIONS = [
  'Ringkas komposisi gender saat ini.',
  'Bandingkan jumlah laki-laki dan perempuan.',
  'Berapa pegawai pada tiap jenjang eselon?',
  'Tampilkan distribusi jenjang jabatan saat ini.',
  'Top 5 kota dengan pegawai terbanyak?',
  'Kota mana yang jumlah pegawainya paling tinggi?',
  'Tampilkan sebaran pegawai per provinsi.',
  'Provinsi mana dengan pegawai terbanyak?',
  'Bagaimana sebaran pegawai per pulau?',
  'Pulau mana dengan pegawai paling banyak?',
  'Seberapa besar porsi pegawai kontrak?',
  'Ringkas komposisi PNS, PPPK, dan kontrak.',
  'Bagaimana distribusi generasi pegawai?',
  'Tampilkan komposisi generasi terbaru.',
  'Tampilkan ringkasan filter terakhir di dashboard.',
  'Apa konteks data frontend yang sedang aktif?',
] as const

function pct(part: number, total: number): string {
  if (total <= 0) return '0%'
  return `${((part / total) * 100).toFixed(1)}%`
}

function buildAssistantResponse(query: string, rows: EmployeeRow[]): { text: string; viz?: VizPayload } {
  const q = query.toLowerCase()
  const total = rows.length
  const male = rows.filter((r) => r.gender === 'Laki-laki').length
  const female = rows.filter((r) => r.gender === 'Perempuan').length
  const kontrak = rows.filter((r) => r.jenisPegawai === 'Kontrak').length

  const cityMap = new Map<string, number>()
  const provinceMap = new Map<string, number>()
  const islandMap = new Map<string, number>()
  const rankMap = new Map<string, number>()
  const genMap = new Map<string, number>()
  for (const r of rows) {
    cityMap.set(r.kota, (cityMap.get(r.kota) ?? 0) + 1)
    provinceMap.set(r.provinsi, (provinceMap.get(r.provinsi) ?? 0) + 1)
    islandMap.set(r.pulau, (islandMap.get(r.pulau) ?? 0) + 1)
    rankMap.set(r.jenjangPegawai, (rankMap.get(r.jenjangPegawai) ?? 0) + 1)
    genMap.set(r.generasi, (genMap.get(r.generasi) ?? 0) + 1)
  }

  if (q.includes('gender') || q.includes('jenis kelamin')) {
    return {
      text: `Komposisi gender dari ${total} pegawai: Laki-laki ${male} (${pct(male, total)}), Perempuan ${female} (${pct(female, total)}).`,
      viz: {
        kind: 'gender',
        title: 'Komposisi jenis kelamin',
        data: [
          { name: 'Laki-laki', value: male, color: '#2563eb' },
          { name: 'Perempuan', value: female, color: '#ec4899' },
        ],
      },
    }
  }
  if (q.includes('eselon') || q.includes('jenjang')) {
    const order = ['Eselon I', 'Eselon II', 'Eselon III', 'Eselon IV', 'Fungsional', 'Pelaksana']
    const summary = order.map((k) => `${k}: ${rankMap.get(k) ?? 0}`).join(' · ')
    return {
      text: `Ringkasan jenjang jabatan: ${summary}.`,
      viz: {
        kind: 'rank',
        title: 'Pegawai menurut jenjang jabatan',
        data: order.map((name) => ({ name, value: rankMap.get(name) ?? 0 })),
      },
    }
  }
  if (q.includes('kota') || q.includes('wilayah')) {
    const topList = [...cityMap.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
    const top = topList.map(([name, n]) => `${name} (${n})`).join(', ')
    return {
      text: `Top kota berdasar data frontend: ${top}.`,
      viz: {
        kind: 'city',
        title: 'Top 5 kota',
        data: topList.map(([name, value]) => ({ name, value })),
      },
    }
  }
  if (q.includes('provinsi')) {
    const topProv = [...provinceMap.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8)
    const summary = topProv.map(([name, n]) => `${name} (${n})`).join(', ')
    return {
      text: `Sebaran pegawai per provinsi (teratas): ${summary}.`,
      viz: {
        kind: 'province',
        title: 'Sebaran pegawai per provinsi',
        data: topProv.map(([name, value]) => ({ name, value })),
      },
    }
  }
  if (q.includes('pulau')) {
    const sortedIsland = [...islandMap.entries()].sort((a, b) => b[1] - a[1])
    const summary = sortedIsland.map(([name, n]) => `${name}: ${n}`).join(' · ')
    return {
      text: `Sebaran pegawai per pulau: ${summary}.`,
      viz: {
        kind: 'island',
        title: 'Sebaran pegawai per pulau',
        data: sortedIsland.map(([name, value]) => ({ name, value })),
      },
    }
  }
  if (q.includes('kontrak') || q.includes('pppk') || q.includes('pns')) {
    const pns = rows.filter((r) => r.jenisPegawai === 'PNS').length
    const pppk = rows.filter((r) => r.jenisPegawai === 'PPPK').length
    return {
      text: `Komposisi status pegawai: PNS ${pns}, PPPK ${pppk}, Kontrak ${kontrak} (${pct(kontrak, total)} dari total).`,
      viz: {
        kind: 'status',
        title: 'Komposisi status pegawai',
        data: [
          { name: 'PNS', value: pns, color: '#0369a1' },
          { name: 'PPPK', value: pppk, color: '#0ea5e9' },
          { name: 'Kontrak', value: kontrak, color: '#f59e0b' },
        ],
      },
    }
  }
  if (q.includes('generasi')) {
    const sorted = [...genMap.entries()]
      .sort((a, b) => b[1] - a[1])
    const summary = sorted.map(([k, n]) => `${k}: ${n}`).join(' · ')
    return {
      text: `Distribusi generasi: ${summary}.`,
      viz: {
        kind: 'generation',
        title: 'Distribusi generasi',
        data: sorted.map(([name, value]) => ({ name, value })),
      },
    }
  }
  if (q.includes('konteks') || q.includes('frontend') || q.includes('aktif')) {
    return {
      text: `Konteks data frontend aktif: total ${total} pegawai mock. Anda bisa lanjutkan dengan pertanyaan turunan seperti komposisi gender, distribusi jenjang, top kota, status pegawai, atau generasi untuk melihat chart detail.`,
    }
  }
  return {
    text: `Saya terhubung ke data frontend saat ini (${total} pegawai mock). Coba tanya spesifik seperti "komposisi gender", "top kota", "jenjang eselon", "pegawai kontrak", atau "distribusi generasi".`,
  }
}

function AnswerChart({
  viz,
  onSelectLabel,
}: {
  viz: VizPayload
  onSelectLabel?: (payload: { kind: VizPayload['kind']; label: string }) => void
}) {
  if (viz.kind === 'gender' || viz.kind === 'status') {
    return (
      <div className="mt-2 h-44 rounded-lg border border-slate-200 bg-white p-2">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{viz.title}</p>
        <Chart
          chartType="PieChart"
          width="100%"
          height="88%"
          data={[['Kategori', 'Jumlah'], ...viz.data.map((d) => [d.name, d.value])]}
          options={{
            pieHole: 0.56,
            legend: { position: 'bottom', textStyle: { fontSize: 10 } },
            chartArea: { left: 20, top: 10, width: '88%', height: '78%' },
            colors: viz.data.map((d) => d.color),
            pieSliceText: 'none',
          }}
          chartEvents={
            onSelectLabel
              ? [
                  {
                    eventName: 'select',
                    callback: ({ chartWrapper }) => {
                      if (!chartWrapper) return
                      const s = chartWrapper.getChart().getSelection()
                      if (!s?.length || s[0]?.row == null) return
                      const row = s[0].row
                      const pick = viz.data[row]
                      if (pick) onSelectLabel({ kind: viz.kind, label: pick.name })
                    },
                  },
                ]
              : undefined
          }
        />
      </div>
    )
  }
  if (viz.kind === 'city' || viz.kind === 'province') {
    const rowLabels: string[] = []
    const geoRows: (string | number)[][] = viz.data.map((d) => {
      const code = viz.kind === 'province' ? (PROVINCE_GEO_CODE[d.name] ?? d.name) : (CITY_TO_PROVINCE_GEO_CODE[d.name] ?? d.name)
      rowLabels.push(d.name)
      return [code, d.value]
    })
    const geoEvents: any[] = []
    if (onSelectLabel) {
      geoEvents.push({
        eventName: 'select',
        callback: ({ chartWrapper }: any) => {
          if (!chartWrapper) return
          const s = chartWrapper.getChart().getSelection()
          if (!s?.length || s[0]?.row == null) return
          const row = s[0].row
          const label = rowLabels[row]
          if (label) onSelectLabel({ kind: viz.kind, label })
        },
      })
    }
    return (
      <div className="relative mt-2 h-44 rounded-lg border border-slate-200 bg-white p-2">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{viz.title}</p>
        <Chart
          chartType="GeoChart"
          width="100%"
          height="88%"
          data={[['Province', 'Jumlah'], ...geoRows]}
          options={{
            region: 'ID',
            displayMode: 'regions',
            resolution: 'provinces',
            colorAxis: { colors: ['#dbeafe', '#3b82f6', '#1d4ed8'] },
            datalessRegionColor: '#e2e8f0',
            defaultColor: '#cbd5e1',
            backgroundColor: '#f8fafc',
            legend: 'none',
          }}
          chartEvents={geoEvents}
        />
      </div>
    )
  }
  if (viz.kind === 'island') {
    const rowLabels: string[] = []
    const geoRows: (string | number)[][] = []
    for (const d of viz.data) {
      const codes = ISLAND_TO_PROVINCE_GEO_CODES[d.name] ?? []
      if (codes.length === 0) {
        const c = ISLAND_COORDS[d.name] ?? pseudoIndonesiaCoords(d.name)
        rowLabels.push(d.name)
        geoRows.push([c.lat, c.lng, d.name, d.value])
      } else {
        for (const code of codes) {
          rowLabels.push(d.name)
          geoRows.push([code, d.value])
        }
      }
    }
    return (
      <div className="mt-2 h-44 rounded-lg border border-slate-200 bg-white p-2">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{viz.title}</p>
        <Chart
          chartType="GeoChart"
          width="100%"
          height="88%"
          data={[['Province', 'Jumlah'], ...geoRows]}
          options={{
            region: 'ID',
            displayMode: 'regions',
            resolution: 'provinces',
            colorAxis: { colors: ['#dbeafe', '#3b82f6', '#1d4ed8'] },
            datalessRegionColor: '#e2e8f0',
            defaultColor: '#cbd5e1',
            backgroundColor: '#f8fafc',
            legend: 'none',
          }}
          chartEvents={
            onSelectLabel
              ? [
                  {
                    eventName: 'select',
                    callback: ({ chartWrapper }) => {
                      if (!chartWrapper) return
                      const s = chartWrapper.getChart().getSelection()
                      if (!s?.length || s[0]?.row == null) return
                      const row = s[0].row
                      const label = rowLabels[row]
                      if (label) onSelectLabel({ kind: viz.kind, label })
                    },
                  },
                ]
              : undefined
          }
        />
      </div>
    )
  }
  return (
    <div className="mt-2 h-44 rounded-lg border border-slate-200 bg-white p-2">
      <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{viz.title}</p>
      <Chart
        chartType="BarChart"
        width="100%"
        height="88%"
        data={[['Kategori', 'Jumlah'], ...viz.data.map((d) => [d.name, d.value])]}
        options={{
          legend: 'none',
          colors: ['#2563eb'],
          chartArea: { left: 50, top: 10, width: '80%', height: '72%' },
          hAxis: { minValue: 0, textStyle: { fontSize: 10 } },
          vAxis: { textStyle: { fontSize: 10 } },
        }}
        chartEvents={
          onSelectLabel
            ? [
                {
                  eventName: 'select',
                  callback: ({ chartWrapper }) => {
                    if (!chartWrapper) return
                    const s = chartWrapper.getChart().getSelection()
                    if (!s?.length || s[0]?.row == null) return
                    const row = s[0].row
                    const pick = viz.data[row]
                    if (pick) onSelectLabel({ kind: viz.kind, label: pick.name })
                  },
                },
              ]
            : undefined
        }
      />
    </div>
  )
}

type Props = {
  onBack: () => void
}

export function AIRecommendationsPage({ onBack }: Props) {
  const rows = useMemo(() => getFrontendEmployeeRows(), [])
  const autosave = useMemo(() => loadAutosaveSnapshot(), [])
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      text: `Asisten aktif. Saya membaca dataset frontend (${rows.length} pegawai mock) dan dapat menjawab berdasarkan komposisi data yang sama dengan dashboard.`,
    },
  ])
  const [drillInsight, setDrillInsight] = useState<DrillInsight | null>(null)

  const buildDrillInsight = (kind: VizPayload['kind'], label: string): DrillInsight => {
    const pickRows = rows.filter((r) => {
      if (kind === 'province') return r.provinsi === label
      if (kind === 'city') return r.kota === label
      if (kind === 'island') return r.pulau === label
      if (kind === 'rank') return r.jenjangPegawai === label
      if (kind === 'generation') return r.generasi === label
      if (kind === 'gender') return r.gender === label
      if (kind === 'status') return r.jenisPegawai === label
      return false
    })
    const total = pickRows.length
    const cityMap = new Map<string, number>()
    const rankMap = new Map<string, number>()
    const genMap = new Map<string, number>()
    for (const r of pickRows) {
      cityMap.set(r.kota, (cityMap.get(r.kota) ?? 0) + 1)
      rankMap.set(r.jenjangPegawai, (rankMap.get(r.jenjangPegawai) ?? 0) + 1)
      genMap.set(r.generasi, (genMap.get(r.generasi) ?? 0) + 1)
    }

    if (kind === 'province' || kind === 'island') {
      const detailData = [...cityMap.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6)
        .map(([name, value]) => ({ name, value }))
      return {
        sourceKind: kind,
        sourceLabel: label,
        total,
        summary: `Subset ${label}: ${total} pegawai. Berikut kota dominan di subset terpilih.`,
        detailChartTitle: 'Top kota pada subset terpilih',
        detailData,
      }
    }
    if (kind === 'city') {
      const detailData = [...rankMap.entries()]
        .sort((a, b) => b[1] - a[1])
        .map(([name, value]) => ({ name, value }))
      return {
        sourceKind: kind,
        sourceLabel: label,
        total,
        summary: `Kota ${label}: ${total} pegawai. Distribusi jenjang berikut terhubung dari klik peta.`,
        detailChartTitle: 'Distribusi jenjang pada kota terpilih',
        detailData,
      }
    }
    const detailData = [...genMap.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([name, value]) => ({ name, value }))
    return {
      sourceKind: kind,
      sourceLabel: label,
      total,
      summary: `${label}: ${total} pegawai. Berikut komposisi generasi dari pilihan yang Anda klik.`,
      detailChartTitle: 'Distribusi generasi pada subset terpilih',
      detailData,
    }
  }

  const ask = (question: string) => {
    const trimmed = question.trim()
    if (!trimmed) return
    const answer = buildAssistantResponse(trimmed, rows)
    setMessages((prev) => [
      ...prev,
      { role: 'user', text: trimmed },
      { role: 'assistant', text: answer.text, viz: answer.viz },
    ])
    setInput('')
  }
  const onSelectAnswerPoint = (payload: { kind: VizPayload['kind']; label: string }) => {
    setDrillInsight(buildDrillInsight(payload.kind, payload.label))
  }

  const autosaveSummary = autosave
    ? `Autosave filter aktif: ${autosave.activeDims.length} dimensi dipilih.`
    : 'Belum ada autosave filter dashboard.'

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-start">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
          Kembali ke Dashboard
        </button>
      </div>
      <div className="rounded border border-slate-200 bg-navy-900 px-4 py-5 text-white shadow-card md:px-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-inst-gold-bright">
              <Sparkles className="h-3.5 w-3.5" strokeWidth={2} />
              Modul pendukung keputusan
            </p>
            <h2 className="mt-2 text-lg font-semibold md:text-xl">Rekomendasi AI</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/75">
              Mode simulasi chatbot: jawaban dihasilkan dari data frontend (dataset pegawai, komposisi dimensi, dan
              snapshot filter tersimpan) agar alur tanya-jawab terasa seperti asisten data internal.
            </p>
          </div>
          <div className="shrink-0 rounded border border-white/20 bg-white/5 px-3 py-2 text-xs">
            <p className="text-white/60">Status</p>
            <p className="mt-0.5 font-semibold text-inst-gold-bright">Simulasi chatbot — terhubung data frontend</p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-12">
        <aside className="space-y-4 xl:col-span-4">
          <section className="rounded border border-slate-200 bg-white p-4 shadow-card">
            <p className="inline-flex items-center gap-2 text-xs font-semibold text-navy-900">
              <MessageSquare className="h-4 w-4" />
              Contoh pertanyaan
            </p>
            <div className="mt-3 space-y-2">
              {SAMPLE_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => ask(q)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs text-slate-700 transition hover:border-sky-300 hover:bg-sky-50 hover:text-sky-900"
                >
                  {q}
                </button>
              ))}
            </div>
          </section>
          <section className="rounded border border-slate-200 bg-white p-4 shadow-card">
            <p className="inline-flex items-center gap-2 text-xs font-semibold text-navy-900">
              <Database className="h-4 w-4" />
              Konteks data frontend
            </p>
            <ul className="mt-3 space-y-1.5 text-xs text-slate-700">
              <li>Total pegawai mock: {rows.length}</li>
              <li>
                Laki-laki: {rows.filter((r) => r.gender === 'Laki-laki').length} · Perempuan:{' '}
                {rows.filter((r) => r.gender === 'Perempuan').length}
              </li>
              <li>{autosaveSummary}</li>
            </ul>
          </section>
        </aside>

        <section className="rounded border border-slate-200 bg-white p-4 shadow-card xl:col-span-8">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <p className="text-sm font-semibold text-navy-900">Chat Asisten Data HRIS</p>
            <span className="rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-900">
              Online (simulasi)
            </span>
          </div>
          <div className="mt-3 h-[480px] space-y-3 overflow-y-auto rounded-lg border border-slate-100 bg-slate-50/60 p-3">
            {messages.map((m, idx) => (
              <div
                key={`${m.role}-${idx}`}
                className={`flex items-start gap-2 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {m.role === 'assistant' ? (
                  <span className="mt-0.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-navy-900 text-white">
                    <Bot className="h-3.5 w-3.5" />
                  </span>
                ) : null}
                <div
                  className={
                    m.role === 'assistant'
                      ? 'max-w-[92%] rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700'
                      : 'max-w-[85%] rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-sm text-sky-900'
                  }
                >
                  {m.text}
                  {m.role === 'assistant' && m.viz ? (
                    <AnswerChart viz={m.viz} onSelectLabel={onSelectAnswerPoint} />
                  ) : null}
                </div>
                {m.role === 'user' ? (
                  <span className="mt-0.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-sky-700 text-white">
                    <User className="h-3.5 w-3.5" />
                  </span>
                ) : null}
              </div>
            ))}
          </div>
          <form
            className="mt-3 flex items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              ask(input)
            }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tanya data: contoh 'Top kota pegawai' atau 'komposisi gender'..."
              className="h-10 flex-1 rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none transition focus:border-sky-500"
            />
            <button
              type="submit"
              className="inline-flex h-10 items-center gap-1 rounded-lg bg-navy-900 px-3 text-xs font-semibold text-white transition hover:bg-navy-800"
            >
              <Send className="h-3.5 w-3.5" />
              Kirim
            </button>
          </form>
          {drillInsight ? (
            <div className="mt-3 rounded-lg border border-sky-200 bg-sky-50/60 p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-sky-900">Insight terhubung dari klik chart</p>
              <p className="mt-1 text-xs text-slate-700">{drillInsight.summary}</p>
              <div className="mt-2 h-48 rounded border border-sky-100 bg-white p-2">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                  {drillInsight.detailChartTitle}
                </p>
                {drillInsight.detailData.length > 0 ? (
                  <Chart
                    chartType="BarChart"
                    width="100%"
                    height="88%"
                    data={[['Kategori', 'Jumlah'], ...drillInsight.detailData.map((d) => [d.name, d.value])]}
                    options={{
                      legend: 'none',
                      colors: ['#0284c7'],
                      chartArea: { left: 52, top: 10, width: '80%', height: '72%' },
                      hAxis: { minValue: 0, textStyle: { fontSize: 10 } },
                      vAxis: { textStyle: { fontSize: 10 } },
                    }}
                  />
                ) : (
                  <p className="flex h-[85%] items-center justify-center text-xs text-slate-500">
                    Tidak ada detail lanjutan untuk pilihan ini.
                  </p>
                )}
              </div>
            </div>
          ) : null}
        </section>
      </div>
    </div>
  )
}
