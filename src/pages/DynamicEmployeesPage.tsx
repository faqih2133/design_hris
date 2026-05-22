import { useMemo, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Chart } from 'react-google-charts'
import type {
  DynamicEmployeesPayload,
  EmployeeProfile,
  EmployeeRow,
} from '../components/dashboard/NeedBasedSearchExplorer'

type Props = {
  payload: DynamicEmployeesPayload
  onBack: () => void
  onOpenProfile: (profile: EmployeeProfile) => void
}

function hashIndex(value: string, mod: number) {
  let h = 0
  for (let i = 0; i < value.length; i += 1) h = (h * 31 + value.charCodeAt(i)) % 100000
  return h % mod
}

function buildMetrics(emp: EmployeeRow) {
  return [
    { name: 'Kinerja', value: 70 + (hashIndex(`${emp.key}-kin`, 25) % 25) },
    { name: 'Kehadiran', value: 75 + (hashIndex(`${emp.key}-att`, 23) % 23) },
    { name: 'Kompetensi', value: 68 + (hashIndex(`${emp.key}-cmp`, 28) % 28) },
    { name: 'Kepatuhan', value: 72 + (hashIndex(`${emp.key}-kpt`, 24) % 24) },
  ]
}

function toProfile(row: EmployeeRow): EmployeeProfile {
  const idx = hashIndex(`${row.name}-${row.unit}`, 1000)
  const tahun = 1984 + (idx % 13)
  const bulan = ((idx % 12) + 1).toString().padStart(2, '0')
  const tanggal = ((idx % 27) + 1).toString().padStart(2, '0')
  const nip = `${tahun}${bulan}${tanggal} 2010${(idx % 9) + 1} 1 ${(idx % 4) + 1}${(idx % 90) + 10}`
  return {
    name: row.name,
    nip,
    gender: row.gender,
    unit: row.unit,
    jabatan: 'Analis Kepegawaian Ahli Madya',
    eselon: idx % 2 === 0 ? 'Eselon III' : 'Eselon IV',
    pangkatGol: idx % 2 === 0 ? 'Penata Tk. I (III/d)' : 'Penata (III/c)',
    statusPegawai: `ASN (${row.jenisPegawai})`,
    agama: ['Islam', 'Kristen', 'Katolik', 'Hindu', 'Buddha'][idx % 5],
    tempatTanggalLahir: `Bandung, ${tanggal}-${bulan}-${tahun}`,
    alamatDomisili: `Jl. Pegawai Negeri No. ${(idx % 88) + 1}, Jakarta`,
    emailDinas: `${row.name.toLowerCase().replace(/\s+/g, '.')}@kemenkeu.go.id`,
    teleponDinas: `021-${(300000 + idx).toString().slice(0, 6)}`,
    tmtCpns: `${tanggal}-${bulan}-${2008 + (idx % 8)}`,
    tmtJabatan: `${tanggal}-${bulan}-${2018 + (idx % 6)}`,
    pendidikanTerakhir: ['S1 Administrasi Negara', 'S1 Akuntansi', 'S2 Manajemen SDM', 'S1 Hukum', 'S2 Kebijakan Publik'][idx % 5],
    riwayat: [
      `2014–2018 · Pelaksana pada ${row.unit}`,
      `2018–2022 · Analis Kepegawaian pada ${row.unit}`,
      '2022–sekarang · Analis Kepegawaian Ahli Madya',
    ],
  }
}

export function DynamicEmployeesPage({ payload, onBack, onOpenProfile }: Props) {
  const [selectedKey, setSelectedKey] = useState<string | null>(
    payload.rows[0]?.key ?? null,
  )
  const selected = payload.rows.find((x) => x.key === selectedKey) ?? null
  const metrics = useMemo(() => (selected ? buildMetrics(selected) : []), [selected])

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
      >
        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
        Kembali ke Dashboard
      </button>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card sm:p-5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">{payload.title}</p>
        <h2 className="mt-1 text-lg font-bold text-navy-900">{payload.summary}</h2>
        <p className="mt-2 text-xs leading-relaxed text-slate-600">
          <span className="font-semibold text-slate-700">Filter aktif: </span>
          {payload.filtersLabel}
        </p>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-card sm:p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Daftar pegawai hasil filter ({payload.rows.length})
          </p>
          <ul className="mt-3 grid max-h-[60vh] gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
            {payload.rows.map((emp) => {
              const active = selectedKey === emp.key
              return (
                <li key={emp.key}>
                  <button
                    type="button"
                    onClick={() => setSelectedKey(emp.key)}
                    className={[
                      'w-full rounded-lg border px-2.5 py-2 text-left transition',
                      active
                        ? 'border-navy-800 bg-navy-900/5 ring-1 ring-navy-800/20'
                        : 'border-slate-200 bg-slate-50/60 hover:border-slate-300 hover:bg-white',
                    ].join(' ')}
                  >
                    <p className="text-sm font-semibold text-navy-900">{emp.name}</p>
                    <p className="mt-0.5 text-[11px] text-slate-600">{emp.unit}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-1">
                      <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{emp.gender}</span>
                      <span className="rounded-full border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                        {emp.jenisPegawai}
                      </span>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenProfile(toProfile(emp))}
                    className="mt-1 w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-[10px] font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50"
                  >
                    Buka biodata
                  </button>
                </li>
              )
            })}
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-card sm:p-4">
          {selected ? (
            <div className="space-y-3">
              <div className="rounded-lg border border-slate-200 bg-slate-50/60 px-2.5 py-2">
                <p className="text-sm font-bold text-navy-900">{selected.name}</p>
                <p className="text-[11px] text-slate-600">{selected.unit}</p>
                <div className="mt-1 flex flex-wrap items-center gap-1">
                  <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{selected.gender}</span>
                  <span className="rounded-full border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                    {selected.jenisPegawai}
                  </span>
                </div>
              </div>
              <div className="h-52 rounded-lg border border-slate-200 bg-white p-2">
                <Chart
                  chartType="BarChart"
                  width="100%"
                  height="100%"
                  data={[['Metrik', 'Skor'], ...metrics.map((m) => [m.name, m.value])]}
                  options={{
                    legend: 'none',
                    chartArea: { left: 40, top: 16, width: '85%', height: '68%' },
                    colors: [selected.gender === 'Perempuan' ? '#ec4899' : '#2563eb'],
                    hAxis: { minValue: 0, maxValue: 100, textStyle: { fontSize: 10 } },
                    vAxis: { textStyle: { fontSize: 10 } },
                  }}
                />
              </div>
            </div>
          ) : (
            <p className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-4 text-center text-xs text-slate-500">
              Tidak ada data pegawai untuk filter ini.
            </p>
          )}
        </div>
      </section>
    </div>
  )
}
