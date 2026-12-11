import { useEffect, useRef } from 'react'
import { useStore } from '../store'
import { go } from '../App'
import { Closing, Icon, Ornament, Ring, TopBar, useUI } from '../components/ui'
import { eveningAdhkar, morningAdhkar, type Dhikr } from '../data/adhkar'
import { copyText, shareText, buzz } from '../lib/feedback'
import { dayKey, num, type Digits } from '../lib/util'

function times(n: number, d: Digits) {
  if (n === 1) return 'مرة واحدة'
  if (n === 2) return 'مرتان'
  if (n >= 3 && n <= 10) return `${num(n, d)} مرات`
  return `${num(n, d)} مرة`
}

export default function AdhkarPage({ period }: { period: 'morning' | 'evening' }) {
  const { state, toggleCheck, clearChecks } = useStore()
  const ui = useUI()
  const p = period === 'morning' ? 'm' : 'e'
  const list = period === 'morning' ? morningAdhkar : eveningAdhkar
  const done = (state.checks[dayKey()] ?? { m: [], e: [] })[p]
  const doneCount = list.filter(a => done.includes(a.id)).length
  const pct = doneCount / list.length
  const digits = state.settings.digits
  const refs = useRef<Record<string, HTMLElement | null>>({})
  const title = period === 'morning' ? 'أذكار الصباح' : 'أذكار المساء'

  const scrollTo = (id: string) => refs.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  const nextUndone = (after?: string) => {
    const start = after ? list.findIndex(a => a.id === after) + 1 : 0
    return [...list.slice(start), ...list.slice(0, start)].find(a => !done.includes(a.id) && a.id !== after)
  }

  const onCheck = (a: Dhikr) => {
    const was = done.includes(a.id)
    toggleCheck(p, a.id)
    if (state.settings.vibrate) buzz(10)
    if (!was) {
      const n = nextUndone(a.id)
      if (n) window.setTimeout(() => scrollTo(n.id), 260)
      else window.setTimeout(() => document.getElementById('finish')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 260)
    }
  }

  const fmt = (a: Dhikr) => `${a.text}\n\n(${times(a.count, 'arab')})\n— من ${title}، تطبيق أَثَر`

  useEffect(() => { refs.current = {} }, [period])

  return (
    <div>
      <TopBar title={title} onBack={() => go('home')} sub={`${num(doneCount, digits)} من ${num(list.length, digits)} · ${num(Math.round(pct * 100), digits)}٪`}
        right={<button className="icon-btn text-gold" aria-label="انتقل إلى أول ذكر لم يُقرأ" onClick={() => { const n = nextUndone(); if (n) scrollTo(n.id) }}><Icon.next /></button>} />
      <div className="sticky top-[calc(env(safe-area-inset-top)+61px)] z-20 h-1 bg-ink/5">
        <div className="h-full bg-gradient-to-l from-[#f2d98f] to-[#b8893a] transition-all duration-500" style={{ width: `${pct * 100}%` }} />
      </div>

      <div className="mx-auto max-w-2xl px-4 pt-4">
        <div className="mb-4 grid grid-cols-2 gap-2 rounded-full bg-ink/5 p-1">
          {(['morning', 'evening'] as const).map(r => (
            <button key={r} onClick={() => go(r)} className={`btn min-h-[40px] ${r === period ? 'btn-gold' : 'text-muted'}`}>
              {r === 'morning' ? <Icon.sun size={18} /> : <Icon.moon size={18} />} {r === 'morning' ? 'الصباح' : 'المساء'}
            </button>
          ))}
        </div>

        <ol className="space-y-4">
          {list.map((a, i) => {
            const isDone = done.includes(a.id)
            return (
              <li key={a.id} ref={el => { refs.current[a.id] = el }} className={`card relative scroll-mt-24 p-5 transition-all duration-300 ${isDone ? 'opacity-70 ring-1 ring-gold/50' : ''}`}>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="grid h-8 min-w-8 place-items-center rounded-full border border-gold/40 px-2 text-sm font-semibold text-gold">{num(i + 1, digits)}</span>
                  {a.note && <span className="font-quran text-base font-bold text-gold">{a.note}</span>}
                  <span className="rounded-full bg-gold/15 px-3 py-0.5 text-sm font-semibold text-gold">{times(a.count, digits)}</span>
                </div>
                <p className="dhikr-text">{a.text}</p>
                <div className="mt-4 flex items-center justify-between gap-2 border-t border-line/40 pt-3">
                  <div className="flex gap-1">
                    <button className="icon-btn text-muted" aria-label="نسخ الذكر" onClick={async () => ui.toast((await copyText(fmt(a))) ? 'تم نسخ الذكر' : 'تعذّر النسخ')}><Icon.copy size={20} /></button>
                    <button className="icon-btn text-muted" aria-label="مشاركة الذكر" onClick={async () => { const r = await shareText(fmt(a)); if (r === 'copied') ui.toast('تم نسخ الذكر للمشاركة') }}><Icon.share size={20} /></button>
                  </div>
                  <button onClick={() => onCheck(a)} aria-pressed={isDone}
                    className={`btn ${isDone ? 'btn-gold' : 'btn-ghost'} min-w-[124px]`}>
                    <span className={`grid h-6 w-6 place-items-center rounded-full ${isDone ? 'bg-[#1c2a1f]/15' : 'border border-gold/60 text-gold'}`}>{isDone && <Icon.check size={16} />}</span>
                    {isDone ? 'تمّت القراءة' : 'أتممته'}
                  </button>
                </div>
              </li>
            )
          })}
        </ol>

        <section id="finish" className="card mt-6 p-6 text-center">
          <Ornament className="mb-3" />
          <Ring value={pct} size={120} stroke={9}>
            <span className="font-quran text-3xl font-bold">{num(Math.round(pct * 100), digits)}٪</span>
          </Ring>
          <h2 className="mt-3 font-quran text-2xl font-bold">{pct >= 1 ? `أتممت ${title}` : 'نسبة الإنجاز'}</h2>
          <p className="mt-1 text-muted">{pct >= 1 ? 'حفظك الله ورعاك، وجعلها في ميزان حسناتك.' : `قرأت ${num(doneCount, digits)} من ${num(list.length, digits)} ذكراً`}</p>
          {doneCount > 0 && (
            <button className="btn btn-ghost mt-4" onClick={async () => { if (await ui.confirm({ title: 'إعادة البدء؟', message: 'ستُزال علامات الإتمام لهذا اليوم.', confirm: 'إعادة البدء' })) clearChecks(p) }}>
              <Icon.reset size={18} /> إعادة البدء
            </button>
          )}
        </section>
        <Closing />
      </div>
    </div>
  )
}
