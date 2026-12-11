import { useStore } from '../store'
import { go } from '../App'
import { Closing, Icon, Ring, TopBar } from '../components/ui'
import { dayKey, num } from '../lib/util'
import { GLYPH, Medallion } from './Home'

export default function CounterList() {
  const { state, visibleCounters, getCounter } = useStore()
  const digits = state.settings.digits
  const today = state.log[dayKey()] || {}
  return (
    <div>
      <TopBar title="المسبحة الإلكترونية" sub="اختر ذكراً لتبدأ التسبيح" onBack={() => go('home')}
        right={<button className="icon-btn text-gold" onClick={() => go('manage')} aria-label="إدارة الأذكار"><Icon.edit size={20} /></button>} />
      <div className="mx-auto max-w-2xl space-y-3 px-4 pt-4">
        {visibleCounters.map(c => {
          const s = getCounter(c.id)
          return (
            <button key={c.id} onClick={() => go('c-' + c.id)} className="card flex w-full items-center gap-4 p-4 text-right transition-transform active:scale-[.99]">
              <Medallion glyph={GLYPH[c.id] || c.title.split(' ')[0]} size={54} />
              <div className="flex-1">
                <h2 className="font-quran text-xl font-bold">{c.title}</h2>
                <p className="line-clamp-1 font-quran text-[15px] text-muted">{c.text}</p>
                <p className="mt-1 text-xs text-muted">اليوم {num(today[c.id] || 0, digits)} · المجموع {num(s.total, digits)}</p>
              </div>
              <Ring value={s.count / s.target} size={58} stroke={5}>
                <span className="text-sm font-bold">{num(s.count, digits)}</span>
              </Ring>
            </button>
          )
        })}
        <button className="btn btn-ghost w-full" onClick={() => go('manage')}><Icon.plus size={18} /> إضافة ذكر أو إدارة القائمة</button>
        <Closing />
      </div>
    </div>
  )
}
