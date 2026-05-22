import type { ReactNode } from 'react'

type Tag = 'div' | 'section' | 'article' | 'aside'

type Props = {
  children: ReactNode
  /** Aksen animasi */
  variant?: 'reveal' | 'reveal-scale' | 'reveal-tilt'
  /** Jangkauan scroll lebih lebar (blok tinggi) */
  wide?: boolean
  /** Penundaan urut (hanya jika peramban mendukung view timeline) */
  stagger?: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7
  className?: string
  as?: Tag
}

/**
 * Membungkus blok dashboard dengan animasi scroll-driven (CSS `animation-timeline: view()`).
 * Tanpa dukungan: konten tetap tampil normal (lapisan bawah `index.css`).
 */
export function DashboardScrollSection({
  children,
  variant = 'reveal',
  wide = false,
  stagger = 0,
  className = '',
  as: Tag = 'div',
}: Props) {
  const v =
    variant === 'reveal-scale' ? 'dsb-scroll--scale' : variant === 'reveal-tilt' ? 'dsb-scroll--tilt' : 'dsb-scroll--reveal'
  const w = wide ? ' dsb-scroll--wide' : ''
  const st = stagger > 0 ? ` dsb-scroll-stagger-${stagger}` : ''
  return <Tag className={[v, w, st, className].filter(Boolean).join(' ')}>{children}</Tag>
}
