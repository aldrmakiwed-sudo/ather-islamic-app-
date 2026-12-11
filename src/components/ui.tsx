import { createPortal } from 'react-dom'
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'

/* ---------- Icons (stroke icons, drawn for this app) ---------- */
type IP = { className?: string; size?: number }
const S = ({ size = 22, className, children }: IP & { children: ReactNode }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">{children}</svg>
)
export const Icon = {
  home: (p: IP) => <S {...p}><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V20h14V9.5" /><path d="M10 20v-5.5h4V20" /></S>,
  sun: (p: IP) => <S {...p}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></S>,
  moon: (p: IP) => <S {...p}><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z" /></S>,
  beads: (p: IP) => <S {...p}><circle cx="12" cy="12" r="7.5" strokeDasharray="2.2 2.6" /><circle cx="12" cy="4.5" r="1.6" /><path d="M12 19.5v2.5" /><circle cx="12" cy="12" r="2.2" /></S>,
  chart: (p: IP) => <S {...p}><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></S>,
  gear: (p: IP) => <S {...p}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" /></S>,
  back: (p: IP) => <S {...p}><path d="M9 6l6 6-6 6" /></S>,
  chev: (p: IP) => <S {...p}><path d="M15 6l-6 6 6 6" /></S>,
  reset: (p: IP) => <S {...p}><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /></S>,
  check: (p: IP) => <S {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></S>,
  copy: (p: IP) => <S {...p}><rect x="9" y="9" width="11" height="11" rx="2.5" /><path d="M5 15V6a2 2 0 0 1 2-2h8" /></S>,
  share: (p: IP) => <S {...p}><path d="M12 15V3M7.5 7.5 12 3l4.5 4.5" /><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" /></S>,
  sound: (p: IP) => <S {...p}><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" /><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11" /></S>,
  mute: (p: IP) => <S {...p}><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" /><path d="M16.5 9.5l5 5M21.5 9.5l-5 5" /></S>,
  vibrate: (p: IP) => <S {...p}><rect x="8" y="3" width="8" height="18" rx="2" /><path d="M4 8v8M20 8v8M2 10v4M22 10v4" /></S>,
  swap: (p: IP) => <S {...p}><path d="M7 4 3 8l4 4" /><path d="M3 8h13a4 4 0 0 1 4 4" /><path d="m17 20 4-4-4-4" /><path d="M21 16H8a4 4 0 0 1-4-4" /></S>,
  target: (p: IP) => <S {...p}><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.3" /></S>,
  plus: (p: IP) => <S {...p}><path d="M12 5v14M5 12h14" /></S>,
  minus: (p: IP) => <S {...p}><path d="M5 12h14" /></S>,
  trash: (p: IP) => <S {...p}><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" /></S>,
  eye: (p: IP) => <S {...p}><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></S>,
  eyeOff: (p: IP) => <S {...p}><path d="M3 3l18 18M10.6 5.1A10.8 10.8 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.2M6.6 6.6C3.8 8.4 2 12 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" /></S>,
  edit: (p: IP) => <S {...p}><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z" /><path d="M13.5 6.5l4 4" /></S>,
  download: (p: IP) => <S {...p}><path d="M12 3v12M7.5 10.5 12 15l4.5-4.5" /><path d="M5 19h14" /></S>,
  upload: (p: IP) => <S {...p}><path d="M12 15V3M7.5 7.5 12 3l4.5 4.5" /><path d="M5 19h14" /></S>,
  flame: (p: IP) => <S {...p}><path d="M12 22a7 7 0 0 0 7-7c0-4-3-6-4-9-1 2-2 3-4 3 0-2-1-4-1-6-3 3-5 7-5 12a7 7 0 0 0 7 7Z" /></S>,
  star: (p: IP) => <S {...p}><path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z" /></S>,
  font: (p: IP) => <S {...p}><path d="M4 19 9 5l5 14M6 14h6M15 19l3-8 3 8M16 16.5h4" /></S>,
  next: (p: IP) => <S {...p}><path d="M12 5v14M6 13l6 6 6-6" /></S>
}

/* ---------- Ornament divider ---------- */
export function Ornament({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 text-gold ${className}`} aria-hidden="true">
      <span className="h-px w-14 bg-gradient-to-l from-gold/70 to-transparent" />
      <svg width="22" height="22" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" strokeWidth="1.2"><rect x="6" y="6" width="12" height="12" transform="rotate(45 12 12)" /><rect x="6" y="6" width="12" height="12" /></g><circle cx="12" cy="12" r="2" fill="currentColor" /></svg>
      <span className="h-px w-14 bg-gradient-to-r from-gold/70 to-transparent" />
    </div>
  )
}

/* ---------- Circular progress ---------- */
export function Ring({ value, size = 64, stroke = 6, children, track = 'rgb(var(--ink) / .1)' }: { value: number; size?: number; stroke?: number; children?: ReactNode; track?: string }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const v = Math.max(0, Math.min(1, value || 0))
  return (
    <div className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90 absolute inset-0">
        <defs>
          <linearGradient id="ringGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f2d98f" /><stop offset="1" stopColor="#b8893a" /></linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} stroke="url(#ringGold)" strokeWidth={stroke} fill="none" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - v)} style={{ transition: 'stroke-dashoffset .5s cubic-bezier(.2,.7,.2,1)' }} />
      </svg>
      <div className="relative text-center leading-none">{children}</div>
    </div>
  )
}

/* ---------- Toggle switch ---------- */
export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}
      className={`relative h-8 w-14 shrink-0 rounded-full transition-colors ${checked ? 'bg-gold' : 'bg-ink/15'}`}>
      <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${checked ? 'right-7' : 'right-1'}`} />
    </button>
  )
}

/* ---------- Toasts & confirm dialogs (browser alert/confirm are not used) ---------- */
interface ConfirmOpts { title: string; message?: string; confirm?: string; danger?: boolean }
interface UI { toast: (msg: string) => void; confirm: (o: ConfirmOpts) => Promise<boolean> }
const UICtx = createContext<UI | null>(null)
export const useUI = () => useContext(UICtx)!

export function UIProvider({ children }: { children: ReactNode }) {
  const [toastMsg, setToast] = useState<{ id: number; msg: string } | null>(null)
  const [dlg, setDlg] = useState<(ConfirmOpts & { resolve: (v: boolean) => void }) | null>(null)
  const t = useRef<number>()
  const toast = useCallback((msg: string) => {
    setToast({ id: Date.now(), msg }); window.clearTimeout(t.current)
    t.current = window.setTimeout(() => setToast(null), 2200)
  }, [])
  const confirm = useCallback((o: ConfirmOpts) => new Promise<boolean>(resolve => setDlg({ ...o, resolve })), [])
  const close = (v: boolean) => { dlg?.resolve(v); setDlg(null) }
  useEffect(() => {
    if (!dlg) return
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') close(false) }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  })
  return (
    <UICtx.Provider value={{ toast, confirm }}>
      {children}
      {toastMsg && (
        <div key={toastMsg.id} role="status" className="pointer-events-none fixed inset-x-0 bottom-28 z-[70] flex justify-center px-4" style={{ animation: 'rise .3s ease both' }}>
          <div className="rounded-full bg-[#0e2c23] px-5 py-2.5 text-sm text-[#f4ecd6] shadow-xl ring-1 ring-[#d6b262]/40">{toastMsg.msg}</div>
        </div>
      )}
      {dlg && (
        <div className="fixed inset-0 z-[80] grid place-items-end bg-black/50 p-3 backdrop-blur-sm sm:place-items-center" style={{ animation: 'fade .2s ease both' }} onClick={() => close(false)}>
          <div role="alertdialog" aria-modal="true" aria-labelledby="dlg-t" className="card w-full max-w-sm p-6 text-center" style={{ animation: 'sheetUp .28s cubic-bezier(.2,.7,.2,1) both' }} onClick={e => e.stopPropagation()}>
            <Ornament className="mb-3" />
            <h2 id="dlg-t" className="font-quran text-2xl font-bold">{dlg.title}</h2>
            {dlg.message && <p className="mt-2 text-muted">{dlg.message}</p>}
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button className="btn btn-ghost" onClick={() => close(false)}>إلغاء</button>
              <button autoFocus className={`btn ${dlg.danger ? 'btn-danger' : 'btn-gold'}`} onClick={() => close(true)}>{dlg.confirm || 'تأكيد'}</button>
            </div>
          </div>
        </div>
      )}
    </UICtx.Provider>
  )
}

/* ---------- Bottom sheet ---------- */
export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  }, [open, onClose])
  if (!open) return null
  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/45 backdrop-blur-[2px]" style={{ animation: 'fade .2s ease both' }} onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} className="card safe-bottom max-h-[82vh] w-full max-w-xl overflow-y-auto rounded-b-none px-5 pt-3" style={{ animation: 'sheetUp .3s cubic-bezier(.2,.7,.2,1) both' }} onClick={e => e.stopPropagation()}>
        <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-ink/20" />
        <h2 className="mb-3 text-center font-quran text-2xl font-bold text-gold">{title}</h2>
        {children}
      </div>
    </div>,
    document.body
  )
}

/* ---------- Page header ---------- */
export function TopBar({ title, onBack, right, sub }: { title: string; onBack?: () => void; right?: ReactNode; sub?: string }) {
  return (
    <header className="safe-top sticky top-0 z-30 bg-bg/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-3xl items-center gap-2 px-3 py-2">
        {onBack ? <button className="icon-btn" onClick={onBack} aria-label="رجوع"><Icon.back /></button> : <span className="w-11" />}
        <div className="flex-1 text-center">
          <h1 className="font-quran text-[1.55rem] font-bold leading-tight">{title}</h1>
          {sub && <p className="text-xs text-muted">{sub}</p>}
        </div>
        <div className="flex min-w-11 justify-end">{right}</div>
      </div>
      <div className="h-px bg-gradient-to-l from-transparent via-gold/40 to-transparent" />
    </header>
  )
}

/* ---------- Closing phrase ---------- */
export function Closing() {
  return (
    <footer className="mx-auto mt-10 max-w-md px-6 pb-6 text-center">
      <Ornament />
      <p className="mt-4 font-quran text-xl text-gold">صُمِّمَ بِكُلِّ حُبّ</p>
      <p className="mt-1 font-quran text-2xl font-bold">«اذكروني بدعوة صادقة»</p>
      <svg className="mx-auto mt-3 text-gold/70" width="120" height="14" viewBox="0 0 120 14" aria-hidden="true"><path d="M0 7h44M76 7h44" stroke="currentColor" strokeWidth=".8" /><path d="M60 1l6 6-6 6-6-6z" fill="none" stroke="currentColor" /><circle cx="48" cy="7" r="1.5" fill="currentColor" /><circle cx="72" cy="7" r="1.5" fill="currentColor" /></svg>
    </footer>
  )
}
