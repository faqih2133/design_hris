import { ArrowLeft, Mail, Phone } from 'lucide-react'
import type { EmployeeProfile } from '../components/dashboard/NeedBasedSearchExplorer'

type Props = {
  profile: EmployeeProfile
  onBack: () => void
}

function InfoCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-2.5 py-2">
      <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-0.5 text-sm font-medium text-navy-900">{value}</p>
    </div>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5">
      <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="text-sm text-slate-700">{value}</p>
    </div>
  )
}

function ProfilePhoto({ gender }: { gender: EmployeeProfile['gender'] }) {
  const isFemale = gender === 'Perempuan'
  return (
    <div
      className={[
        'flex h-14 w-14 items-center justify-center rounded-xl border text-xl font-semibold',
        isFemale
          ? 'border-rose-200/80 bg-rose-100/70 text-rose-700'
          : 'border-sky-200/80 bg-sky-100/70 text-sky-700',
      ].join(' ')}
      aria-hidden
    >
      {isFemale ? '♀' : '♂'}
    </div>
  )
}

export function EmployeeProfilePage({ profile, onBack }: Props) {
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

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
        <div className="border-b border-slate-200 bg-gradient-to-r from-navy-900 to-navy-800 px-4 py-3 text-white sm:px-5 sm:py-4">
          <div className="flex items-start gap-3">
            <ProfilePhoto gender={profile.gender} />
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-inst-gold-bright">Biodata pegawai</p>
              <h2 className="mt-1 text-base font-semibold">{profile.name}</h2>
              <p className="mt-0.5 text-xs text-white/75">{profile.unit} · {profile.jabatan}</p>
            </div>
          </div>
        </div>

        <div className="space-y-4 p-4 sm:p-5">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <InfoCell label="NIP" value={profile.nip} />
            <InfoCell label="Status" value={profile.statusPegawai} />
            <InfoCell label="Pangkat/Gol" value={profile.pangkatGol} />
            <InfoCell label="Eselon" value={profile.eselon} />
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 lg:col-span-2">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Identitas pribadi</p>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                <InfoRow label="Nama lengkap" value={profile.name} />
                <InfoRow label="Jenis kelamin" value={profile.gender} />
                <InfoRow label="Tempat/Tgl lahir" value={profile.tempatTanggalLahir} />
                <InfoRow label="Agama" value={profile.agama} />
                <InfoRow label="Alamat domisili" value={profile.alamatDomisili} />
                <InfoRow label="Pendidikan terakhir" value={profile.pendidikanTerakhir} />
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Kontak dinas</p>
              <div className="mt-2 space-y-2">
                <InfoRow label="Email dinas" value={profile.emailDinas} />
                <InfoRow label="Telepon" value={profile.teleponDinas} />
                <InfoRow label="TMT CPNS" value={profile.tmtCpns} />
                <InfoRow label="TMT jabatan" value={profile.tmtJabatan} />
              </div>
              <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                <p className="inline-flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" /> Kontak aktif internal</p>
                <p className="inline-flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" /> Jalur komunikasi dinas</p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Riwayat singkat jabatan (dummy)</p>
            <ul className="mt-2 space-y-1.5">
              {profile.riwayat.map((r) => (
                <li key={r} className="rounded-lg border border-slate-200 bg-slate-50/50 px-2.5 py-1.5 text-sm text-slate-700">
                  {r}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  )
}
