import { useMemo, useState } from 'react'
import { useStore } from '../store'
import { go } from '../App'
import { Closing, Icon, Ornament, Ring } from '../components/ui'
import { quotes } from '../data/quotes'
import { morningAdhkar, eveningAdhkar } from '../data/adhkar'
import { dayKey, gregDate, greeting, hijriDate, num } from '../lib/util'

export const GLYPH: Record<string, string> = {
  basmala: 'بسم', ibrahimiya: 'صلِّ', baqiyat: 'سبحان', taj: 'تاج', hawqala: 'حول', istighfar: 'غفر'
}

export function Medallion({ glyph, size = 52 }: { glyph: string; size?: number }) {
  return (
    <div className="relative grid shrink-0 place-items-center text-gold" style={{ width: size, height: size }}>
      <svg viewBox="0 0 48 48" className="absolute inset-0" aria-hidden="true">
        <g fill="rgb(var(--gold) / .1)" stroke="currentColor" strokeWidth="1.1">
          <rect x="9" y="9" width="30" height="30" rx="3" transform="rotate(45 24 24)" />
          <rect x="9" y="9" width="30" height="30" rx="3" />
        </g>
      </svg>
      <span className="relative font-quran text-[15px] font-bold leading-none">{glyph}</span>
    </div>
  )
}

function Hero() {
  const { state } = useStore()
  const d = new Date()
  return (
    <section className="safe-top relative overflow-hidden">
      {/* hanging lanterns + crescent */}
      <svg className="pointer-events-none absolute inset-x-0 top-0 mx-auto h-[220px] w-full max-w-3xl" viewBox="0 0 400 220" preserveAspectRatio="xMidYMin meet" aria-hidden="true">
        <defs>
          <linearGradient id="lg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f6e2a6" /><stop offset="1" stopColor="#b68a39" /></linearGradient>
          <radialGradient id="lamp" cx="50%" cy="55%" r="50%"><stop offset="0" stopColor="#ffe9a8" stopOpacity=".95" /><stop offset="1" stopColor="#ffcf6a" stopOpacity="0" /></radialGradient>
          <g id="lantern">
            <path d="M0 0v26" stroke="url(#lg)" strokeWidth="1" />
            <path d="M-7 26h14l-3 6h-8z" fill="url(#lg)" />
            <circle cx="0" cy="48" r="22" fill="url(#lamp)" style={{ animation: 'glow 4s ease-in-out infinite' }} />
            <path d="M-9 32h18l4 10-4 20h-18l-4-20z" fill="rgb(var(--emerald) / .55)" stroke="url(#lg)" strokeWidth="1.3" />
            <path d="M0 32v30M-11 42h22" stroke="url(#lg)" strokeWidth=".8" opacity=".8" />
            <path d="M-8 62h16l-3 6h-10z" fill="url(#lg)" />
            <circle cx="0" cy="71" r="2" fill="url(#lg)" />
          </g>
        </defs>
        <g transform="translate(46 0)"><g className="sway"><use href="#lantern" /></g></g>
        <g transform="translate(92 0) scale(.72)"><g className="sway" style={{ animationDelay: '-2s' }}><path d="M0 0v40" stroke="url(#lg)" /><use href="#lantern" y="40" /></g></g>
        <g transform="translate(354 0) scale(.85)"><g className="sway" style={{ animationDelay: '-1s' }}><path d="M0 0v20" stroke="url(#lg)" /><use href="#lantern" y="20" /></g></g>
        <g transform="translate(310 40)" opacity=".95">
          <mask id="cres"><circle r="20" fill="#fff" /><circle cx="8" cy="-6" r="17.5" fill="#000" /></mask>
          <circle r="20" fill="url(#lg)" mask="url(#cres)" />
          <path d="M-30 -18l1.6 3.6 3.9.4-2.9 2.6.8 3.8-3.4-2-3.4 2 .8-3.8-2.9-2.6 3.9-.4z" fill="url(#lg)" transform="scale(.7)" />
          <circle cx="-36" cy="18" r="1.4" fill="#f2d98f" /><circle cx="30" cy="22" r="1.1" fill="#f2d98f" />
        </g>
      </svg>

      <div className="relative mx-auto max-w-3xl px-5 pb-4 pt-[92px] text-center">
        <p className="text-sm text-muted">{greeting(d)}</p>
        <h1 className="mt-4 font-quran text-[64px] font-bold leading-[1.3]"><span className="gold-text">أَثَر</span></h1>
        <p className="tracking-[.5em] text-[11px] font-semibold text-gold/80" dir="ltr">ATHAR</p>
        <p className="mx-auto mt-2 max-w-xs font-quran text-[1.2rem]">«اجعل لسانك عامراً بذكر الله»</p>
        <div className="mt-4 inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-full border border-gold/30 bg-surface/60 px-4 py-1.5 text-sm backdrop-blur">
          <span className="font-semibold text-gold">{hijriDate(d)}</span>
          <span className="h-3 w-px bg-gold/40" />
          <span className="text-muted">{gregDate(d, state.settings.digits)}</span>
        </div>
      </div>
    </section>
  )
}

export default function Home() {
  const { state, visibleCounters, getCounter, allCounters } = useStore()
  const digits = state.settings.digits
  const today = dayKey()
  const startQ = useMemo(() => {
    const d = new Date(); const s = new Date(d.getFullYear(), 0, 0)
    return Math.floor((d.getTime() - s.getTime()) / 864e5) % quotes.length
  }, [])
  const [qi, setQi] = useState(startQ)
  const q = quotes[qi % quotes.length]

  const todayLog = state.log[today] || {}
  const todayTotal = Object.values(todayLog).reduce((a, b) => a + b, 0)
  const goal = state.settings.dailyGoal
  const checks = state.checks[today] ?? { m: [], e: [] }
  const mPct = checks.m.filter(id => morningAdhkar.some(a => a.id === id)).length / morningAdhkar.length
  const ePct = checks.e.filter(id => eveningAdhkar.some(a => a.id === id)).length / eveningAdhkar.length

  const lastId = state.last.counterId
  const last = lastId ? allCounters.find(c => c.id === lastId) : undefined
  const lastC = last ? getCounter(last.id) : undefined
  const hour = new Date().getHours()

  return (
    <div>
      <Hero />
      <div className="mx-auto max-w-3xl space-y-5 px-4">
        {/* Continue where you left off */}
        {last && lastC ? (
          <section className="card relative overflow-hidden p-5">
            <div className="absolute -left-10 -top-10 h-40 w-40 rounded-full bg-gold/10 blur-2xl" />
            <div className="relative flex items-center gap-4">
              <Ring value={lastC.count / lastC.target} size={76} stroke={6}>
                <span className="font-quran text-xl font-bold">{num(lastC.count, digits)}</span>
              </Ring>
              <div className="flex-1">
                <p className="text-xs text-muted">آخر ذكر</p>
                <h2 className="font-quran text-2xl font-bold">{last.title}</h2>
                <p className="text-sm text-muted">الهدف {num(lastC.target, digits)} · المجموع {num(lastC.total, digits)}</p>
              </div>
            </div>
            <button className="btn btn-gold relative mt-4 w-full text-base" onClick={() => go('c-' + last.id)}>
              <Icon.beads size={20} /> متابعة الذكر
            </button>
          </section>
        ) : (
          <section className="card p-5 text-center">
            <p className="font-quran text-xl">ابدأ رحلتك مع الذكر</p>
            <button className="btn btn-gold mt-3 w-full" onClick={() => go('tasbih')}><Icon.beads size={20} /> ابدأ التسبيح</button>
          </section>
        )}

        {/* Daily faith phrase */}
        <button className="card block w-full p-5 text-center" onClick={() => setQi(i => i + 1)} aria-label="عبارة إيمانية — اضغط لعبارة أخرى">
          <Ornament className="mb-2" />
          <p className="font-quran text-[calc(1.28rem*var(--fs))] leading-[2]">{q.text}</p>
          <p className="mt-1 text-xs text-gold">{q.ref}</p>
        </button>

        {/* Today stats */}
        <section className="card flex items-center gap-4 p-5">
          <Ring value={todayTotal / goal} size={88} stroke={7}>
            <span className="block font-quran text-2xl font-bold">{num(Math.min(100, Math.round(todayTotal / goal * 100)), digits)}٪</span>
          </Ring>
          <div className="flex-1">
            <p className="text-xs text-muted">تسبيحات اليوم</p>
            <p className="font-quran text-[2rem] font-bold leading-tight text-gold">{num(todayTotal, digits)}</p>
            <p className="text-sm text-muted">من هدف يومي {num(goal, digits)}</p>
          </div>
          <button className="icon-btn text-gold" onClick={() => go('stats')} aria-label="إنجازاتي"><Icon.chev /></button>
        </section>

        {/* Morning / evening */}
        <section className="grid grid-cols-2 gap-3">
          {([['morning', 'أذكار الصباح', Icon.sun, mPct, hour >= 4 && hour < 12], ['evening', 'أذكار المساء', Icon.moon, ePct, hour >= 15 || hour < 4]] as const).map(([r, t, I, p, now]) => (
            <button key={r} onClick={() => go(r)} className="card relative overflow-hidden p-4 text-right transition-transform active:scale-[.98]">
              {now && <span className="absolute left-3 top-3 rounded-full bg-gold/15 px-2 py-0.5 text-[11px] font-semibold text-gold">وقتها الآن</span>}
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gold/10 text-gold ring-1 ring-gold/30"><I size={26} /></span>
              <h3 className="mt-3 font-quran text-xl font-bold">{t}</h3>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink/10"><div className="h-full rounded-full bg-gradient-to-l from-[#f2d98f] to-[#b8893a] transition-all" style={{ width: `${p * 100}%` }} /></div>
              <p className="mt-1 text-xs text-muted">{p >= 1 ? 'أتممتها اليوم، تقبّل الله' : `أنجزت ${num(Math.round(p * 100), digits)}٪`}</p>
            </button>
          ))}
        </section>

        {/* Counter adhkar */}
        <section>
          <div className="mb-2 flex items-center justify-between px-1">
            <h2 className="font-quran text-2xl font-bold">المسبحة</h2>
            <button className="text-sm font-semibold text-gold" onClick={() => go('tasbih')}>عرض الكل</button>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {visibleCounters.map(c => {
              const st = getCounter(c.id)
              return (
                <button key={c.id} onClick={() => go('c-' + c.id)} className="card flex flex-col items-center gap-2 p-4 text-center transition-transform active:scale-[.98]">
                  <Medallion glyph={GLYPH[c.id] || c.title.split(' ')[0]} />
                  <h3 className="font-quran text-lg font-bold leading-snug">{c.title}</h3>
                  <p className="text-xs text-muted"><span className="font-semibold text-gold">{num(st.count, digits)}</span> / {num(st.target, digits)}</p>
                </button>
              )
            })}
          </div>
        </section>

        <Closing />
      </div>
    </div>
  )
}
