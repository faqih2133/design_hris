import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { Bell, CalendarDays, PanelLeft, Search, UserCircle } from 'lucide-react'
import { LS_EXPLORER_AUTOSAVE, LS_EXPLORER_FAVORITES } from '../lib/explorerPersist'

type Props = {
  sidebarOpen: boolean
  onToggleSidebar: () => void
  searchQuery: string
  onSearchQueryChange: (value: string) => void
  onSearchSubmit: () => void
}

type NotifItem = {
  id: string
  title: string
  detail: string
}

const LS_APP_DRAFT = 'hris:app:draft:v1'
const LS_NOTIF_SEEN_STAMP = 'hris:topbar:notif:seen:v1'

export function TopBar({
  sidebarOpen,
  onToggleSidebar,
  searchQuery,
  onSearchQueryChange,
  onSearchSubmit,
}: Props) {
  const [notifOpen, setNotifOpen] = useState(false)
  const [seenStamp, setSeenStamp] = useState('')
  const notifRef = useRef<HTMLDivElement | null>(null)

  const today = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date())

  const onKeyDown = useCallback(
    (e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
        e.preventDefault()
        onSearchSubmit()
      }
    },
    [onSearchSubmit],
  )

  useEffect(() => {
    try {
      setSeenStamp(localStorage.getItem(LS_NOTIF_SEEN_STAMP) ?? '')
    } catch {
      setSeenStamp('')
    }
  }, [])

  useEffect(() => {
    if (!notifOpen) return
    const onPointerDown = (e: MouseEvent) => {
      const t = e.target as Node
      if (notifRef.current && !notifRef.current.contains(t)) setNotifOpen(false)
    }
    window.addEventListener('mousedown', onPointerDown)
    return () => window.removeEventListener('mousedown', onPointerDown)
  }, [notifOpen])

  const notifications = useMemo<NotifItem[]>(() => {
    const out: NotifItem[] = []
    try {
      const autosaveRaw = localStorage.getItem(LS_EXPLORER_AUTOSAVE)
      if (autosaveRaw) {
        const j = JSON.parse(autosaveRaw) as { activeDims?: unknown; genderPicked?: unknown }
        const dimCount = Array.isArray(j.activeDims) ? j.activeDims.length : 0
        const gender = typeof j.genderPicked === 'string' ? j.genderPicked : 'belum disetel'
        out.push({
          id: 'autosave',
          title: 'Filter dashboard diperbarui',
          detail: `${dimCount} dimensi aktif · preferensi gender: ${gender}`,
        })
      }
    } catch {
      /* ignore */
    }
    try {
      const favRaw = localStorage.getItem(LS_EXPLORER_FAVORITES)
      if (favRaw) {
        const fav = JSON.parse(favRaw) as unknown[]
        out.push({
          id: 'favorites',
          title: 'Favorit filter tersimpan',
          detail: `${Array.isArray(fav) ? fav.length : 0} preset favorit tersedia`,
        })
      }
    } catch {
      /* ignore */
    }
    try {
      const draftRaw = localStorage.getItem(LS_APP_DRAFT)
      if (draftRaw) {
        const d = JSON.parse(draftRaw) as { query?: unknown; filter?: unknown }
        const q = typeof d.query === 'string' && d.query.trim() ? d.query.trim() : 'tanpa kata kunci'
        const f = typeof d.filter === 'string' ? d.filter : 'Semua'
        out.push({
          id: 'search',
          title: 'Draft pencarian tersimpan',
          detail: `Kata kunci: "${q}" · Filter: ${f}`,
        })
      }
    } catch {
      /* ignore */
    }
    out.push({
      id: 'ai',
      title: 'Modul AI siap digunakan',
      detail: 'Chatbot data frontend aktif untuk analisis komposisi dan wilayah',
    })
    return out
  }, [searchQuery])

  const notificationStamp = useMemo(
    () => notifications.map((n) => `${n.id}:${n.detail}`).join('|'),
    [notifications],
  )
  const unreadCount = seenStamp === notificationStamp ? 0 : notifications.length

  const openNotifications = () => {
    setNotifOpen((v) => !v)
    try {
      localStorage.setItem(LS_NOTIF_SEEN_STAMP, notificationStamp)
      setSeenStamp(notificationStamp)
    } catch {
      /* ignore */
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white shadow-header">
      <div className="grid w-full min-w-0 grid-cols-1 gap-2.5 px-3 py-2.5 sm:px-4 sm:gap-3 md:grid-cols-[minmax(0,auto)_minmax(0,1fr)_auto] md:items-center md:gap-4 md:px-6">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onToggleSidebar}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded border border-slate-300 bg-white text-navy-800 transition hover:border-inst-gold hover:bg-amber-50/60"
            aria-label={sidebarOpen ? 'Sembunyikan sidebar' : 'Tampilkan sidebar'}
            title={sidebarOpen ? 'Sembunyikan sidebar' : 'Tampilkan sidebar'}
          >
            <PanelLeft className="h-[17px] w-[17px]" />
          </button>
          <div className="min-w-0">
            <p className="truncate text-[10px] font-semibold uppercase tracking-wide text-slate-500 sm:text-[11px]">
              Kementerian Keuangan RI
            </p>
            <p className="line-clamp-2 text-xs font-semibold leading-snug text-navy-900 sm:line-clamp-1 sm:truncate sm:text-sm">
              Sistem Informasi Satu Pegawai
            </p>
          </div>
        </div>

        <div className="min-w-0 md:max-w-2xl lg:max-w-3xl">
          <label className="sr-only" htmlFor="global-search">
            Cari di sini
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden
            />
            <input
              id="global-search"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchQueryChange(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder="Cari di sini: nama, NIP, unit, atau dokumen…"
              className="w-full min-w-0 rounded border border-slate-300 bg-slate-50 py-2 pl-9 pr-3 text-sm text-ink transition placeholder:text-slate-400 focus:border-inst-gold focus:bg-white focus:outline-none focus:ring-1 focus:ring-inst-gold"
            />
          </div>
        </div>

        <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-2 gap-y-1.5 sm:justify-end sm:gap-2 md:justify-end">
          <div className="hidden min-w-0 items-center gap-1.5 text-xs text-slate-600 sm:flex">
            <CalendarDays className="h-4 w-4 shrink-0 text-inst-gold" aria-hidden />
            <span className="max-w-[12rem] truncate capitalize md:max-w-[18rem] lg:max-w-none">
              {today}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={openNotifications}
                className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded border border-slate-300 bg-white text-navy-800 transition hover:border-inst-gold hover:bg-amber-50/50"
                aria-label="Notifikasi"
              >
                <Bell className="h-[17px] w-[17px]" />
                {unreadCount > 0 ? (
                  <span className="absolute -right-1 -top-1 inline-flex min-w-[16px] items-center justify-center rounded-full bg-inst-gold px-1 text-[10px] font-bold text-navy-900 ring-2 ring-white">
                    {unreadCount}
                  </span>
                ) : null}
              </button>
              {notifOpen ? (
                <div className="absolute right-0 z-50 mt-2 w-[320px] rounded-lg border border-slate-200 bg-white p-2 shadow-lg">
                  <p className="px-2 pb-1 text-[10px] font-bold uppercase tracking-wide text-slate-500">
                    Update terbaru sistem
                  </p>
                  <ul className="max-h-72 space-y-1 overflow-y-auto">
                    {notifications.map((n) => (
                      <li key={n.id} className="rounded-md border border-slate-100 bg-slate-50/70 px-2 py-1.5">
                        <p className="text-[11px] font-semibold text-navy-900">{n.title}</p>
                        <p className="mt-0.5 text-[10px] leading-relaxed text-slate-600">{n.detail}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>

            <div className="flex min-w-0 items-center gap-2 rounded border border-slate-200 bg-slate-50 py-1 pl-1.5 pr-2.5">
              <UserCircle className="h-8 w-8 shrink-0 text-navy-700" aria-hidden />
              <div className="hidden min-w-0 text-left sm:block">
                <p className="truncate text-xs font-semibold text-navy-900">Pengguna</p>
                <p className="truncate text-[10px] leading-tight text-slate-500">Biro Kepegawaian</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
