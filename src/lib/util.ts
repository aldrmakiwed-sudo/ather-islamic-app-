export const pad = (n: number) => String(n).padStart(2, '0')

/** Local-date key YYYY-MM-DD (never UTC). */
export function dayKey(d: Date = new Date()): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
export function keyToDate(k: string): Date {
  const [y, m, d] = k.split('-').map(Number)
  return new Date(y, m - 1, d)
}
export function addDays(d: Date, n: number): Date {
  const x = new Date(d); x.setDate(x.getDate() + n); return x
}

export function hijriDate(d: Date = new Date()): string {
  try {
    return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-arab', { day: 'numeric', month: 'long', year: 'numeric' }).format(d)
  } catch {
    try { return new Intl.DateTimeFormat('ar-u-ca-islamic', { day: 'numeric', month: 'long', year: 'numeric' }).format(d) } catch { return '' }
  }
}
export function gregDate(d: Date = new Date(), digits: Digits = 'arab'): string {
  try {
    return new Intl.DateTimeFormat(`ar-u-nu-${digits === 'arab' ? 'arab' : 'latn'}`, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(d)
  } catch { return d.toDateString() }
}
export function weekdayShort(d: Date): string {
  try { return new Intl.DateTimeFormat('ar', { weekday: 'short' }).format(d) } catch { return '' }
}

export type Digits = 'arab' | 'latn'
const AR = '٠١٢٣٤٥٦٧٨٩'
export function num(n: number, digits: Digits = 'arab'): string {
  const s = Math.round(n).toLocaleString('en-US').replace(/,/g, '٬')
  return digits === 'arab' ? s.replace(/\d/g, c => AR[+c]) : s.replace(/٬/g, ',')
}

export function greeting(d: Date = new Date()): string {
  const h = d.getHours()
  if (h < 4) return 'ليلة طيبة'
  if (h < 12) return 'صباح الخير والبركة'
  if (h < 17) return 'طاب يومك بذكر الله'
  return 'مساء الخير والطمأنينة'
}
