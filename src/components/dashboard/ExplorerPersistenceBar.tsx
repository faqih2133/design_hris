import { useEffect, useId, useRef, useState } from 'react'
import {
  ChevronDown,
  CloudUpload,
  Download,
  Eye,
  FileText,
  Heart,
  Loader2,
  Star,
  Trash2,
} from 'lucide-react'
import type { ExplorerFavoriteV1 } from '../../lib/explorerPersist'

type Props = {
  lastSavedAt: Date | null
  autoSaveEnabled: boolean
  favorites: ExplorerFavoriteV1[]
  onAddFavorite: (name: string) => void
  onApplyFavorite: (id: string) => void
  onRemoveFavorite: (id: string) => void
  onExportJson: () => void
  onExportPdf: () => void | Promise<void>
  onImportJson: (json: string) => { ok: true } | { ok: false; message: string }
  onImportPdf: (file: File) => Promise<{ ok: true } | { ok: false; message: string }>
}

function formatSavedAt(d: Date | null) {
  if (!d) return '—'
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d)
}

export function ExplorerPersistenceBar({
  lastSavedAt,
  autoSaveEnabled,
  favorites,
  onAddFavorite,
  onApplyFavorite,
  onRemoveFavorite,
  onExportJson,
  onExportPdf,
  onImportJson,
  onImportPdf,
}: Props) {
  const menuId = useId()
  const fileRef = useRef<HTMLInputElement>(null)
  const pdfRef = useRef<HTMLInputElement>(null)
  const favWrapRef = useRef<HTMLDivElement>(null)
  const [favOpen, setFavOpen] = useState(false)
  const [importMsg, setImportMsg] = useState<'ok' | 'err' | null>(null)
  const [importDetail, setImportDetail] = useState('')
  const [pdfBusy, setPdfBusy] = useState(false)
  const [exportPdfBusy, setExportPdfBusy] = useState(false)

  useEffect(() => {
    if (!favOpen) return
    const close = (e: MouseEvent) => {
      const el = favWrapRef.current
      if (el && !el.contains(e.target as Node)) setFavOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [favOpen])

  return (
    <div className="flex flex-col gap-2 border-b border-slate-200/80 pb-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3">
      <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
        {autoSaveEnabled ? (
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" aria-hidden />
            <span>
              Penyimpanan otomatis aktif
              <span className="text-slate-400"> · {formatSavedAt(lastSavedAt)}</span>
            </span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-slate-400">
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
            Memuat filter tersimpan…
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            const name = window.prompt('Nama favorit (preset filter saat ini):', '')
            if (name === null) return
            const t = name.trim()
            if (!t) return
            onAddFavorite(t)
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-navy-900 shadow-sm transition hover:border-[#1d6fd6]/40 hover:bg-[#1d6fd6]/5"
        >
          <Star className="h-3.5 w-3.5 text-amber-500" aria-hidden />
          Simpan favorit
        </button>

        <div className="relative" ref={favWrapRef}>
          <button
            type="button"
            aria-expanded={favOpen}
            aria-controls={menuId}
            aria-haspopup="menu"
            onClick={() => setFavOpen((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-navy-900 shadow-sm transition hover:border-[#1d6fd6]/40 hover:bg-[#1d6fd6]/5"
          >
            <Heart className="h-3.5 w-3.5 text-rose-500" aria-hidden />
            Favorit ({favorites.length})
            <ChevronDown className={`h-3.5 w-3.5 transition ${favOpen ? 'rotate-180' : ''}`} aria-hidden />
          </button>
          {favOpen ? (
            <div
              id={menuId}
              className="absolute right-0 z-40 mt-1 max-h-72 min-w-[260px] overflow-y-auto rounded-lg border border-slate-200 bg-white py-1.5 shadow-lg"
              role="menu"
              aria-label="Daftar favorit — ketuk nama untuk memuat preset"
            >
              <p className="border-b border-slate-100 px-3 pb-1.5 pt-0.5 text-[10px] leading-snug text-slate-500">
                Ketuk nama untuk <span className="font-semibold text-slate-600">memuat filter</span> ke layar ini.
              </p>
              {favorites.length === 0 ? (
                <p className="px-3 py-2 text-[11px] text-slate-500">Belum ada favorit.</p>
              ) : (
                favorites.map((f) => (
                  <div
                    key={f.id}
                    className="flex items-stretch gap-0 border-b border-slate-100 last:border-0"
                    role="none"
                  >
                    <button
                      type="button"
                      role="menuitem"
                      title={`Muat preset “${f.name}”`}
                      className="flex min-w-0 flex-1 items-start gap-2 px-2.5 py-2 text-left transition hover:bg-[#1d6fd6]/8"
                      onClick={() => {
                        onApplyFavorite(f.id)
                        setFavOpen(false)
                      }}
                    >
                      <Eye className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1d6fd6]" aria-hidden />
                      <span className="min-w-0">
                        <span className="block truncate text-[11px] font-semibold text-navy-900">{f.name}</span>
                        <span className="mt-0.5 block text-[10px] text-slate-500">Muat ke filter</span>
                      </span>
                    </button>
                    <button
                      type="button"
                      className="shrink-0 border-l border-slate-100 px-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                      aria-label={`Hapus favorit ${f.name}`}
                      onClick={(e) => {
                        e.stopPropagation()
                        onRemoveFavorite(f.id)
                      }}
                    >
                      <Trash2 className="mx-auto h-3.5 w-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          ) : null}
        </div>

        <button
          type="button"
          onClick={onExportJson}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-navy-900 shadow-sm transition hover:border-slate-300"
        >
          <Download className="h-3.5 w-3.5" aria-hidden />
          Ekspor JSON
        </button>

        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0]
            e.target.value = ''
            if (!file) return
            const reader = new FileReader()
            reader.onload = () => {
              const text = typeof reader.result === 'string' ? reader.result : ''
              const res = onImportJson(text)
              if (res.ok) {
                setImportMsg('ok')
                setImportDetail('Filter berhasil diimpor.')
              } else {
                setImportMsg('err')
                setImportDetail(res.message)
              }
              window.setTimeout(() => setImportMsg(null), 4000)
            }
            reader.readAsText(file, 'UTF-8')
          }}
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-navy-900 shadow-sm transition hover:border-[#1d6fd6]/40 hover:bg-[#1d6fd6]/5"
        >
          <CloudUpload className="h-3.5 w-3.5" aria-hidden />
          Impor JSON
        </button>

        <button
          type="button"
          disabled={exportPdfBusy}
          title="Cetak PDF berisi chart per dimensi + chart gabungan (data filter dapat diimpor kembali)."
          onClick={() => {
            setExportPdfBusy(true)
            void Promise.resolve(onExportPdf())
              .catch(() => {
                setImportMsg('err')
                setImportDetail('Gagal membuat berkas PDF.')
                window.setTimeout(() => setImportMsg(null), 4000)
              })
              .finally(() => setExportPdfBusy(false))
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-navy-900 shadow-sm transition hover:border-[#1d6fd6]/40 hover:bg-[#1d6fd6]/5 disabled:opacity-60"
        >
          {exportPdfBusy ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
          ) : (
            <FileText className="h-3.5 w-3.5" aria-hidden />
          )}
          Cetak PDF
        </button>

        <input
          ref={pdfRef}
          type="file"
          accept="application/pdf,.pdf"
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0]
            e.target.value = ''
            if (!file) return
            setPdfBusy(true)
            void onImportPdf(file)
              .then((res) => {
                if (res.ok) {
                  setImportMsg('ok')
                  setImportDetail('Filter berhasil diimpor dari PDF.')
                } else {
                  setImportMsg('err')
                  setImportDetail(res.message)
                }
                window.setTimeout(() => setImportMsg(null), 5000)
              })
              .catch(() => {
                setImportMsg('err')
                setImportDetail('Gagal memproses berkas PDF.')
                window.setTimeout(() => setImportMsg(null), 5000)
              })
              .finally(() => setPdfBusy(false))
          }}
        />
        <button
          type="button"
          disabled={pdfBusy}
          title="Impor preset filter dari PDF hasil Ekspor PDF HRIS atau PDF yang memuat data JSON v1."
          onClick={() => pdfRef.current?.click()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-navy-900 shadow-sm transition hover:border-[#1d6fd6]/40 hover:bg-[#1d6fd6]/5 disabled:opacity-60"
        >
          {pdfBusy ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
          ) : (
            <CloudUpload className="h-3.5 w-3.5" aria-hidden />
          )}
          Impor PDF
        </button>
      </div>

      {importMsg ? (
        <p
          className={`w-full text-[11px] sm:order-last ${importMsg === 'ok' ? 'text-emerald-700' : 'text-rose-700'}`}
          role="status"
        >
          {importDetail}
        </p>
      ) : null}
    </div>
  )
}
