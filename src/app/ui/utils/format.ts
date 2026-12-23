import { localeTag } from '@/app/preferences'

/** Valor monetário em MZN com locale activo (pt-PT / en-GB). */
export function money(value: number | string | null | undefined) {
  const amount = typeof value === 'string' ? Number(value.replace(/\s/g, '').replace(',', '.')) : Number(value)
  return `${new Intl.NumberFormat(localeTag(), {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0)} MZN`
}

/** Data ISO `aaaa-mm-dd` → `dd/mm/aaaa`. */
export function formatDate(iso: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso)
  return match ? `${match[3]}/${match[2]}/${match[1]}` : iso
}

export function todayIso() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

/** Data longa localizada, com a primeira letra maiúscula. */
export function longDate(date = new Date()) {
  const text = new Intl.DateTimeFormat(localeTag(), {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date)
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export function ratio(used: number, ceiling: number) {
  if (!ceiling) return 0
  return Math.round((used / ceiling) * 100)
}
