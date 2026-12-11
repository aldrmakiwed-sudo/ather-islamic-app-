import { useMemo, useState } from 'react'
import { useStore } from '../store'
import { go } from '../App'
import { Closing, Icon, Ring, Sheet, TopBar, useUI } from '../components/ui'
import { morningAdhkar, eveningAdhkar } from '../data/adhkar'
import { addDays, dayKey, keyToDate, num, weekdayShort } from '../lib/util'

const GOALS = [100, 300, 500, 1000, 2000]

export default function Stats() {
  const { state, allCounters, setSettings } = useStore()
  const ui = useUI()
  const digits = state.settings.digits
  const goal = state.settings.dailyGoal
  const [goalOpen, setGoalOpen] = useState(false)
  const [custom, setCustom] = useState('')

  const s = useMemo(() => {
    const sum = (k: string) => Object.values(state.log[k] || {}).reduce((a, b) => a + b, 0)
    const now = new Date()
    const today = sum(dayKey(now))
    const days7 = Array.from({ length: 7 }, (_, i) => { const d = addDays(now, i - 6); return { d, k: dayKey(d), v: sum(dayKey(d)) } })
    const week = days7.reduce((a, b) => a + b.v, 0)
    const mPrefix = dayKey(now).slice(0, 7)
    let month = 0
    const per: Record<string, number> = {}
    for (const [k, day] of Object.entries(state.log)) {
      if (k.startsWith(mPrefix)) month += Object.values(day).reduce((a, b) => a + b, 0)
      for (const [id, n] of Object.entries(day)) per[id] = (per[id] || 0) + n
    }
    const ranking = Object.entries(per).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1])
    const allTime = ranking.reduce((a, [, n]) => a + n, 0)
    // streak: consecutive days with at least one tasbih, counting back from today (or yesterday)
    let streak = 0
    let d = sum(dayKey(now)) > 0 ? now : addDays(now, -1)
    while (sum(dayKey(d)) > 0) { streak++; d = addDays(d, -1) }
    const history = Object.keys(state.log).filter(k => sum(k) > 0).sort().reverse().slice(0, 30).map(k => ({ k, v: sum(k), by: state.log[k] }))
    return { today, days7, week, month, ranking, allTime, streak, history }
  }, [state.log])

  const name = (id: string) => allCounters.find(c => c.id === id)?.title || 'ذكر محذوف'
  const top = s.ranking[0]
  const max7 = Math.max(goal, ...s.days7.map(x => x.v), 1)
  const ck = state.checks[dayKey()] ?? { m: [], e: [] }
  const mDone = ck.m.filter(id => morningAdhkar.some(a => a.id === id)).length
  const eDone = ck.e.filter(id => eveningAdhkar.some(a => a.id === id)).length

  const stat = (label: string, v: string, sub?: string, small = false) => (
    <div className="card p-4">
      <p className="text-xs text-muted">{label}</p>
      <p className={`mt-1 font-quran font-bold text-gold ${small ? 'text-xl leading-snug' : 'text-[1.9rem] leading-none'}`}>{v}</p>
      {sub && <p className="mt-1 text-xs text-muted">{sub}</p>}
    </div>
  )

  return (
    <div>
      <TopBar title="إنجازاتي" onBack={() => go('home')} />
      <div className="mx-auto max-w-2xl space-y-4 px-4 pt-4">
        {/* Today vs goal */}
        <section className="card flex items-center gap-5 p-5">
          <Ring value={s.today / goal} size={118} stroke={9}>
            <span className="block font-quran text-3xl font-bold">{num(s.today, digits)}</span>
            <span className="mt-1 block text-[11px] text-muted">من {num(goal, digits)}</span>
          </Ring>
          <div className="flex-1">
            <h2 className="font-quran text-2xl font-bold">أذكار اليوم</h2>
            <p className="text-sm text-muted">{s.today >= goal ? 'حققت هدفك اليومي، زادك الله من فضله.' : `بقي ${num(goal - s.today, digits)} لتحقيق هدفك اليومي`}</p>
            <button className="btn btn-ghost mt-3 min-h-[40px] text-sm" onClick={() => { setCustom(''); setGoalOpen(true) }}><Icon.target size={17} className="text-gold" /> تعديل الهدف اليومي</button>
          </div>
        </section>

        <section className="grid grid-cols-2 gap-3">
          {stat('هذا الأسبوع', num(s.week, digits), 'آخر ٧ أيام')}
          {stat('هذا الشهر', num(s.month, digits), new Intl.DateTimeFormat('ar', { month: 'long' }).format(new Date()))}
          {stat('أيام متتالية', num(s.streak, digits), s.streak ? 'واصل، لا تقطع وِردك' : 'ابدأ سلسلتك اليوم')}
          {stat('أكثر ذكر', top ? name(top[0]) : '—', top ? `${num(top[1], digits)} مرة` : 'لا توجد بيانات بعد', !!top)}
        </section>

        {/* 7-day chart */}
        <section className="card p-5">
          <div className="mb-4 flex items-baseline justify-between">
            <h2 className="font-quran text-xl font-bold">آخر سبعة أيام</h2>
            <span className="flex items-center gap-1.5 text-xs text-muted"><span className="inline-block h-0 w-4 border-t border-dashed border-gold" /> الهدف اليومي</span>
          </div>
          <div className="relative mt-6 flex h-36 items-end gap-2" role="img" aria-label="رسم بياني لعدد التسبيحات في آخر سبعة أيام">
            <div className="pointer-events-none absolute inset-x-0 z-10 border-t border-dashed border-gold/80" style={{ bottom: `${(goal / max7) * 100}%` }} />
            {s.days7.map(({ k, v }) => (
              <div key={k} className="relative flex h-full flex-1 items-end justify-center">
                <div className={`relative w-full max-w-[38px] rounded-t-xl transition-all duration-700 ${k === dayKey() ? 'bg-gradient-to-t from-[#b8893a] to-[#f2d98f]' : v >= goal ? 'bg-gold/70' : 'bg-gold/30'}`} style={{ height: `${(v / max7) * 100}%`, minHeight: 3 }}>
                  {v > 0 && <span className="absolute inset-x-[-8px] -top-5 text-center text-[11px] font-semibold text-muted">{num(v, digits)}</span>}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-1.5 flex gap-2 border-t border-line/50 pt-1.5">
            {s.days7.map(({ d, k }) => <span key={k} className={`flex-1 text-center text-[11px] ${k === dayKey() ? 'font-bold text-gold' : 'text-muted'}`}>{k === dayKey() ? 'اليوم' : weekdayShort(d)}</span>)}
          </div>
        </section>

        {/* Morning / evening today */}
        <section className="grid grid-cols-2 gap-3">
          {[['أذكار الصباح', mDone, morningAdhkar.length, 'morning'], ['أذكار المساء', eDone, eveningAdhkar.length, 'evening']].map(([t, d, n, r]) => (
            <button key={r as string} onClick={() => go(r as string)} className="card flex items-center gap-3 p-4 text-right">
              <Ring value={(d as number) / (n as number)} size={52} stroke={5}><span className="text-xs font-bold">{num(Math.round((d as number) / (n as number) * 100), digits)}٪</span></Ring>
              <span><span className="block font-quran text-lg font-bold">{t}</span><span className="text-xs text-muted">{num(d as number, digits)} / {num(n as number, digits)} اليوم</span></span>
            </button>
          ))}
        </section>

        {/* Per-dhikr breakdown */}
        <section className="card p-5">
          <h2 className="mb-3 font-quran text-xl font-bold">توزيع الأذكار</h2>
          {s.ranking.length === 0 ? <p className="py-4 text-center text-muted">ابدأ التسبيح لتظهر إحصائياتك هنا.</p> : (
            <ul className="space-y-3">
              {s.ranking.map(([id, n]) => (
                <li key={id}>
                  <div className="mb-1 flex justify-between text-sm"><span className="font-semibold">{name(id)}</span><span className="text-muted">{num(n, digits)} · {num(Math.round(n / s.allTime * 100), digits)}٪</span></div>
                  <div className="h-2 overflow-hidden rounded-full bg-ink/10"><div className="h-full rounded-full bg-gradient-to-l from-[#f2d98f] to-[#b8893a]" style={{ width: `${(n / s.ranking[0][1]) * 100}%` }} /></div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Daily log */}
        <section className="card p-5">
          <h2 className="mb-2 font-quran text-xl font-bold">السجل اليومي</h2>
          {s.history.length === 0 ? <p className="py-4 text-center text-muted">لا يوجد سجل بعد.</p> : (
            <ul className="divide-y divide-line/40">
              {s.history.map(({ k, v, by }) => (
                <li key={k}>
                  <details className="group py-2.5">
                    <summary className="flex cursor-pointer list-none items-center gap-3">
                      <span className={`grid h-8 w-8 place-items-center rounded-full ${v >= goal ? 'bg-gold text-[#1c2a1f]' : 'bg-ink/10 text-muted'}`}>{v >= goal ? <Icon.check size={16} /> : <Icon.star size={15} />}</span>
                      <span className="flex-1">{new Intl.DateTimeFormat(`ar-u-nu-${digits}`, { weekday: 'long', day: 'numeric', month: 'long' }).format(keyToDate(k))}</span>
                      <b className="text-gold">{num(v, digits)}</b>
                      <Icon.chev size={16} className="text-muted transition-transform group-open:-rotate-90" />
                    </summary>
                    <ul className="mt-2 space-y-1 pr-11 text-sm text-muted">
                      {Object.entries(by).sort((a, b) => b[1] - a[1]).map(([id, n]) => <li key={id} className="flex justify-between"><span>{name(id)}</span><span>{num(n, digits)}</span></li>)}
                    </ul>
                  </details>
                </li>
              ))}
            </ul>
          )}
        </section>
        <Closing />
      </div>

      <Sheet open={goalOpen} onClose={() => setGoalOpen(false)} title="الهدف اليومي">
        <p className="mb-3 text-center text-sm text-muted">مجموع التسبيحات التي تطمح إليها كل يوم</p>
        <div className="grid grid-cols-3 gap-2">
          {GOALS.map(g => <button key={g} className={`btn ${goal === g ? 'btn-gold' : 'btn-ghost'}`} onClick={() => { setSettings({ dailyGoal: g }); setGoalOpen(false); ui.toast('تم حفظ الهدف') }}>{num(g, digits)}</button>)}
        </div>
        <form className="mt-4 flex gap-2 pb-4" onSubmit={e => { e.preventDefault(); const v = parseInt(custom.replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))), 10); if (v > 0) { setSettings({ dailyGoal: v }); setGoalOpen(false); ui.toast('تم حفظ الهدف') } else ui.toast('أدخل رقماً صحيحاً') }}>
          <input inputMode="numeric" value={custom} onChange={e => setCustom(e.target.value)} placeholder="هدف مخصص" aria-label="هدف يومي مخصص" className="h-12 flex-1 rounded-full border border-line/60 bg-bg/60 px-4 outline-none focus:border-gold" />
          <button className="btn btn-gold" type="submit">حفظ</button>
        </form>
      </Sheet>
    </div>
  )
}
