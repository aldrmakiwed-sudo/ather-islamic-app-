import { useCallback, useEffect, useRef, useState } from 'react'
import { useStore } from '../store'
import { go } from '../App'
import { Icon, Sheet, useUI } from '../components/ui'
import { buzz, tick } from '../lib/feedback'
import { dayKey, num } from '../lib/util'
import { GLYPH, Medallion } from './Home'

const PRESETS = [33, 99, 100, 500, 1000]
const CHEERS = ['ما شاء الله، بلغتَ هدفك!', 'بارك الله فيك، أتممتَ وِردك', 'أحسنت! جعله الله في ميزان حسناتك', 'تقبّل الله منك، واصل بارك الله فيك']

export default function Counter({ id }: { id: string }) {
  const { state, allCounters, visibleCounters, getCounter, increment, resetCounter, setTarget, setSettings } = useStore()
  const ui = useUI()
  const dhikr = allCounters.find(c => c.id === id)!
  const c = getCounter(id)
  const { digits, sound, vibrate } = state.settings
  const todayHere = state.log[dayKey()]?.[id] || 0

  const [pulse, setPulse] = useState(0)
  const [celebrate, setCelebrate] = useState<string | null>(null)
  const [pickOpen, setPickOpen] = useState(false)
  const [targetOpen, setTargetOpen] = useState(false)
  const [custom, setCustom] = useState('')
  const lastTap = useRef(0)

  const progress = Math.min(1, c.count / c.target)
  const over = c.count - c.target

  const tap = useCallback(() => {
    const now = performance.now()
    if (now - lastTap.current < 45) return // guard against ghost double events
    lastTap.current = now
    const n = increment(id)
    setPulse(p => p + 1)
    const hit = n.count === n.target
    if (sound) tick(hit)
    if (vibrate) buzz(hit ? [30, 60, 30] : 9)
    if (hit) setCelebrate(CHEERS[Math.floor(Math.random() * CHEERS.length)])
  }, [id, increment, sound, vibrate])

  // keyboard: Space / Enter / ArrowUp count
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (pickOpen || targetOpen || (e.target as HTMLElement)?.closest?.('input,textarea,button')) return
      if (e.code === 'Space' || e.key === 'Enter' || e.key === 'ArrowUp') { e.preventDefault(); tap() }
    }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  }, [tap, pickOpen, targetOpen])

  useEffect(() => { setCelebrate(null) }, [id])

  const onReset = async () => {
    if (c.count === 0) return
    const ok = await ui.confirm({ title: 'تصفير العدّاد؟', message: `سيعود عدّاد «${dhikr.title}» إلى الصفر. تبقى إحصائياتك محفوظة.`, confirm: 'تصفير', danger: true })
    if (ok) { resetCounter(id); setCelebrate(null); ui.toast('تم التصفير') }
  }

  const ringSize = 'min(86vw, 52dvh, 380px)'
  const R = 140, C = 2 * Math.PI * R

  return (
    <div className="relative flex min-h-[100dvh] flex-col overflow-hidden">
      {/* top bar */}
      <header className="safe-top relative z-20">
        <div className="mx-auto flex max-w-xl items-center gap-1 px-2 py-2">
          <button className="icon-btn" onClick={() => go('tasbih')} aria-label="رجوع إلى قائمة الأذكار"><Icon.back /></button>
          <button className="flex flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-1.5 hover:bg-ink/5" onClick={() => setPickOpen(true)} aria-label="تبديل الذكر">
            <h1 className="font-quran text-2xl font-bold">{dhikr.title}</h1>
            <Icon.swap size={18} className="text-gold" />
          </button>
          <button className={`icon-btn ${sound ? 'text-gold' : 'text-muted'}`} onClick={() => setSettings({ sound: !sound })} aria-label={sound ? 'إيقاف الصوت' : 'تشغيل الصوت'} aria-pressed={sound}>{sound ? <Icon.sound size={21} /> : <Icon.mute size={21} />}</button>
          <button className={`icon-btn ${vibrate ? 'text-gold' : 'text-muted'}`} onClick={() => { setSettings({ vibrate: !vibrate }); if (!vibrate) buzz(15) }} aria-label={vibrate ? 'إيقاف الاهتزاز' : 'تشغيل الاهتزاز'} aria-pressed={vibrate}><Icon.vibrate size={20} className={vibrate ? '' : 'opacity-50'} /></button>
        </div>
      </header>

      {/* dhikr text */}
      <div className="relative z-10 mx-auto w-full max-w-xl px-6">
        <div className="mx-auto max-h-[22dvh] overflow-y-auto no-scrollbar rounded-3xl border border-gold/25 bg-surface/50 px-4 py-3 backdrop-blur-sm">
          <p className="dhikr-text !leading-[2]" style={{ fontSize: `calc(${dhikr.text.length > 120 ? 1.12 : dhikr.text.length > 50 ? 1.35 : 1.7}rem * var(--fs))` }}>{dhikr.text}</p>
        </div>
      </div>

      {/* the ring */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center gap-3 py-4">
        <div className="relative" style={{ width: ringSize, height: ringSize }}>
          {/* ripple on tap */}
          <span key={'r' + pulse} className="pointer-events-none absolute inset-[8%] rounded-full border-2 border-gold/60" style={{ animation: pulse ? 'ripple .55s ease-out both' : 'none', opacity: 0 }} />
          <svg viewBox="0 0 320 320" className="absolute inset-0 h-full w-full" aria-hidden="true">
            <defs>
              <linearGradient id="goldRim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f7e3a3" /><stop offset=".45" stopColor="#d2aa55" /><stop offset="1" stopColor="#8f6824" /></linearGradient>
              <linearGradient id="goldArc" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff0bd" /><stop offset="1" stopColor="#c9993f" /></linearGradient>
              <radialGradient id="face" cx="50%" cy="38%" r="70%"><stop offset="0" stopColor="#1f5a47" /><stop offset=".7" stopColor="#0f3529" /><stop offset="1" stopColor="#0a261e" /></radialGradient>
            </defs>
            {/* bead dots around the rim (33 beads like a misbaha) */}
            {Array.from({ length: 33 }, (_, i) => {
              const a = (i / 33) * Math.PI * 2 - Math.PI / 2
              const lit = i < Math.round(((c.count % 33) || (c.count ? 33 : 0)))
              return <circle key={i} cx={160 + 154 * Math.cos(a)} cy={160 + 154 * Math.sin(a)} r={lit ? 3.4 : 2.4} fill={lit ? '#f2d98f' : 'rgb(var(--gold) / .35)'} />
            })}
            <circle cx="160" cy="160" r="146" fill="none" stroke="url(#goldRim)" strokeWidth="3" />
            <circle cx="160" cy="160" r={R} fill="none" stroke="rgb(var(--ink) / .1)" strokeWidth="11" />
            <circle cx="160" cy="160" r={R} fill="none" stroke="url(#goldArc)" strokeWidth="11" strokeLinecap="round"
              strokeDasharray={C} strokeDashoffset={C * (1 - progress)} transform="rotate(-90 160 160)" style={{ transition: 'stroke-dashoffset .35s cubic-bezier(.2,.7,.2,1)' }} />
            <circle cx="160" cy="160" r="128" fill="none" stroke="url(#goldRim)" strokeWidth="1.2" opacity=".8" />
          </svg>
          <button
            onPointerDown={e => { if (e.button === 0 || e.pointerType !== 'mouse') tap() }}
            onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); tap() } }}
            aria-label={`سبّح — العدد ${c.count}`}
            className="absolute inset-[11.5%] grid select-none place-items-center rounded-full outline-none [touch-action:manipulation] focus-visible:ring-2 focus-visible:ring-gold"
            style={{ WebkitUserSelect: 'none', WebkitTouchCallout: 'none' }}>
            <span key={'p' + pulse} className="absolute inset-0 rounded-full shadow-[inset_0_2px_0_rgba(255,255,255,.12),inset_0_-14px_30px_rgba(0,0,0,.35),0_20px_50px_-20px_rgba(0,0,0,.7)]"
              style={{ background: 'radial-gradient(circle at 50% 35%, #1f5a47, #0f3529 70%, #0a261e)', animation: pulse ? 'pop .22s ease-out' : 'none' }} />
            <svg viewBox="0 0 100 100" className="absolute inset-[14%] opacity-[.13]" aria-hidden="true"><g fill="none" stroke="#e9cf86" strokeWidth=".6"><rect x="18" y="18" width="64" height="64" transform="rotate(45 50 50)" /><rect x="18" y="18" width="64" height="64" /><circle cx="50" cy="50" r="30" /><circle cx="50" cy="50" r="44" /></g></svg>
            <span className="relative flex flex-col items-center">
              <span key={'n' + pulse} className="font-quran font-bold leading-none text-[#f6e7bf]" style={{ fontSize: 'clamp(56px, 19vw, 96px)', animation: pulse ? 'bump .25s ease-out' : 'none', textShadow: '0 2px 18px rgba(214,178,98,.35)' }}>{num(c.count, digits)}</span>
              <span className="mt-2 text-sm text-[#e9cf86]/80">{c.count >= c.target ? (over > 0 ? `+${num(over, digits)} بعد الهدف` : 'بلغتَ الهدف') : `${num(Math.round(progress * 100), digits)}٪`}</span>
            </span>
          </button>
        </div>
      </div>

      {/* hint */}
      <p className={`relative z-10 -mt-2 mb-2 text-center text-sm text-muted transition-opacity ${c.count === 0 ? 'opacity-100' : 'opacity-0'}`} aria-hidden={c.count !== 0}>اضغط على الخاتم للتسبيح</p>

      {/* bottom controls — within thumb reach */}
      <div className="safe-bottom relative z-10 mx-auto w-full max-w-xl px-5">
        <div className="mb-3 flex items-center justify-center gap-6 text-sm text-muted">
          <span>اليوم: <b className="text-gold">{num(todayHere, digits)}</b></span>
          <span>المجموع: <b className="text-gold">{num(c.total, digits)}</b></span>
        </div>
        <div className="flex items-center justify-between gap-3 pb-2">
          <button className="btn btn-ghost px-4" onClick={onReset} aria-label="إعادة التصفير" disabled={c.count === 0}><Icon.reset size={19} /> تصفير</button>
          <button className="btn btn-ghost flex-1 justify-center" onClick={() => { setCustom(''); setTargetOpen(true) }}>
            <Icon.target size={19} className="text-gold" /> الهدف: <b className="text-gold">{num(c.target, digits)}</b>
          </button>
          <button className="btn btn-ghost px-4" onClick={() => setPickOpen(true)} aria-label="تبديل الذكر"><Icon.swap size={19} /> تبديل</button>
        </div>
      </div>

      {/* celebration */}
      {celebrate && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/35 p-6 backdrop-blur-[2px]" style={{ animation: 'fade .3s ease both' }} onClick={() => setCelebrate(null)}>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-full overflow-hidden" aria-hidden="true">
            {Array.from({ length: 22 }, (_, i) => (
              <span key={i} className="absolute bottom-[-20px] text-[#f2d98f]"
                style={{ left: `${(i * 47) % 100}%`, ['--x' as string]: `${((i % 5) - 2) * 14}px`, fontSize: 10 + (i % 4) * 5, animation: `floatUp ${2.6 + (i % 5) * .4}s ${(i % 7) * .18}s ease-out both` }}>✦</span>
            ))}
          </div>
          <div className="card relative max-w-sm p-7 text-center" style={{ animation: 'rise .4s ease both' }} onClick={e => e.stopPropagation()}>
            <Medallion glyph={GLYPH[id] || '✦'} size={64} />
            <h2 className="mt-3 font-quran text-[1.9rem] font-bold leading-tight text-gold">{celebrate}</h2>
            <p className="mt-2 text-muted">أتممت {num(c.target, digits)} من «{dhikr.title}»</p>
            <div className="mt-5 grid gap-2">
              <button className="btn btn-gold" onClick={() => setCelebrate(null)}>متابعة التسبيح</button>
              <button className="btn btn-ghost" onClick={() => { setCelebrate(null); resetCounter(id) }}>بدء دورة جديدة</button>
            </div>
          </div>
        </div>
      )}

      {/* switch dhikr */}
      <Sheet open={pickOpen} onClose={() => setPickOpen(false)} title="اختر الذكر">
        <ul className="space-y-2 pb-3">
          {visibleCounters.map(d => {
            const s = getCounter(d.id)
            return (
              <li key={d.id}>
                <button onClick={() => { setPickOpen(false); go('c-' + d.id) }}
                  className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-right transition-colors ${d.id === id ? 'border-gold bg-gold/10' : 'border-line/40 hover:bg-ink/5'}`}>
                  <Medallion glyph={GLYPH[d.id] || d.title.split(' ')[0]} size={44} />
                  <span className="flex-1 font-quran text-lg font-bold">{d.title}</span>
                  <span className="text-sm text-muted"><b className="text-gold">{num(s.count, digits)}</b> / {num(s.target, digits)}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </Sheet>

      {/* target */}
      <Sheet open={targetOpen} onClose={() => setTargetOpen(false)} title="هدفك لهذا الذكر">
        <div className="grid grid-cols-3 gap-2">
          {PRESETS.map(p => (
            <button key={p} className={`btn ${c.target === p ? 'btn-gold' : 'btn-ghost'}`} onClick={() => { setTarget(id, p); setTargetOpen(false); ui.toast(`الهدف الجديد: ${num(p, digits)}`) }}>{num(p, digits)}</button>
          ))}
        </div>
        <form className="mt-4 flex gap-2 pb-4" onSubmit={e => { e.preventDefault(); const v = parseInt(custom.replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))), 10); if (v > 0 && v <= 1000000) { setTarget(id, v); setTargetOpen(false); ui.toast(`الهدف الجديد: ${num(v, digits)}`) } else ui.toast('أدخل رقماً صحيحاً') }}>
          <input inputMode="numeric" value={custom} onChange={e => setCustom(e.target.value)} placeholder="هدف مخصص، مثل ٢٥٠" aria-label="هدف مخصص"
            className="h-12 flex-1 rounded-full border border-line/60 bg-bg/60 px-4 outline-none focus:border-gold" />
          <button className="btn btn-gold" type="submit">حفظ</button>
        </form>
      </Sheet>
    </div>
  )
}
