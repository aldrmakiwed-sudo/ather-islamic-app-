import { useState } from 'react'
import { useStore } from '../store'
import { go } from '../App'
import { Icon, Sheet, TopBar, useUI } from '../components/ui'
import { num } from '../lib/util'
import { GLYPH, Medallion } from './Home'

export default function Manage() {
  const { state, allCounters, getCounter, setTarget, toggleHidden, addCustom, updateCustom, removeCustom } = useStore()
  const ui = useUI()
  const digits = state.settings.digits
  const [form, setForm] = useState<{ id?: string; title: string; text: string; target: string } | null>(null)
  const [targetFor, setTargetFor] = useState<string | null>(null)
  const [tval, setTval] = useState('')
  const toInt = (s: string) => parseInt(s.replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))), 10)

  const save = () => {
    if (!form) return
    const t = toInt(form.target) || 100
    if (!form.title.trim() || !form.text.trim()) { ui.toast('اكتب اسم الذكر ونصه'); return }
    if (form.id) { updateCustom(form.id, { title: form.title.trim(), text: form.text.trim(), defaultTarget: t }); setTarget(form.id, t); ui.toast('تم حفظ التعديل') }
    else { const id = addCustom({ title: form.title.trim(), text: form.text.trim(), defaultTarget: t }); setTarget(id, t); ui.toast('تمت إضافة الذكر') }
    setForm(null)
  }

  return (
    <div>
      <TopBar title="إدارة الأذكار" onBack={() => go('settings')} />
      <div className="mx-auto max-w-2xl space-y-3 px-4 pt-4">
        <button className="btn btn-gold w-full" onClick={() => setForm({ title: '', text: '', target: '100' })}><Icon.plus size={18} /> إضافة ذكر جديد للعدّاد</button>
        <p className="px-1 text-sm text-muted">أخفِ ما لا تستخدمه من الأذكار، وعدّل الهدف لكل ذكر. يبقى عدد كل ذكر محفوظاً حتى لو أخفيته.</p>
        {allCounters.map(c => {
          const hidden = state.hidden.includes(c.id)
          const s = getCounter(c.id)
          return (
            <div key={c.id} className={`card flex items-center gap-3 p-3 ${hidden ? 'opacity-55' : ''}`}>
              <Medallion glyph={GLYPH[c.id] || c.title.split(' ')[0]} size={46} />
              <div className="flex-1">
                <h2 className="font-quran text-lg font-bold">{c.title}{c.custom && <span className="mr-2 rounded-full bg-gold/15 px-2 text-[11px] font-semibold text-gold">مُضاف</span>}</h2>
                <button className="text-sm text-muted underline decoration-gold/40 underline-offset-4" onClick={() => { setTval(String(s.target)); setTargetFor(c.id) }}>الهدف: {num(s.target, digits)}</button>
              </div>
              {c.custom && <button className="icon-btn text-muted" aria-label={`تعديل ${c.title}`} onClick={() => setForm({ id: c.id, title: c.title, text: c.text, target: String(s.target) })}><Icon.edit size={19} /></button>}
              <button className="icon-btn text-muted" aria-label={hidden ? `إظهار ${c.title}` : `إخفاء ${c.title}`} onClick={() => toggleHidden(c.id)}>{hidden ? <Icon.eyeOff size={19} /> : <Icon.eye size={19} />}</button>
              {c.custom && <button className="icon-btn text-[rgb(214,102,88)]" aria-label={`حذف ${c.title}`} onClick={async () => { if (await ui.confirm({ title: 'حذف الذكر؟', message: `سيُحذف «${c.title}» وعدّاده.`, confirm: 'حذف', danger: true })) { removeCustom(c.id); ui.toast('تم الحذف') } }}><Icon.trash size={19} /></button>}
            </div>
          )
        })}
      </div>

      <Sheet open={!!form} onClose={() => setForm(null)} title={form?.id ? 'تعديل الذكر' : 'ذكر جديد'}>
        {form && (
          <form className="space-y-3 pb-4" onSubmit={e => { e.preventDefault(); save() }}>
            <label className="block"><span className="mb-1 block text-sm font-semibold">اسم الذكر</span>
              <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="مثال: التسبيح" maxLength={40} className="h-12 w-full rounded-2xl border border-line/60 bg-bg/60 px-4 outline-none focus:border-gold" /></label>
            <label className="block"><span className="mb-1 block text-sm font-semibold">نص الذكر</span>
              <textarea value={form.text} onChange={e => setForm({ ...form, text: e.target.value })} rows={3} placeholder="سُبْحَانَ اللَّهِ" className="w-full rounded-2xl border border-line/60 bg-bg/60 p-3 font-quran text-lg outline-none focus:border-gold" /></label>
            <label className="block"><span className="mb-1 block text-sm font-semibold">الهدف</span>
              <input inputMode="numeric" value={form.target} onChange={e => setForm({ ...form, target: e.target.value })} className="h-12 w-full rounded-2xl border border-line/60 bg-bg/60 px-4 outline-none focus:border-gold" /></label>
            <button className="btn btn-gold w-full" type="submit">حفظ</button>
          </form>
        )}
      </Sheet>

      <Sheet open={!!targetFor} onClose={() => setTargetFor(null)} title="تعديل الهدف">
        <div className="grid grid-cols-3 gap-2">
          {[33, 100, 500, 1000, 3000, 10000].map(p => <button key={p} className="btn btn-ghost" onClick={() => { setTarget(targetFor!, p); setTargetFor(null) }}>{num(p, digits)}</button>)}
        </div>
        <form className="mt-3 flex gap-2 pb-4" onSubmit={e => { e.preventDefault(); const v = toInt(tval); if (v > 0) { setTarget(targetFor!, v); setTargetFor(null) } else ui.toast('أدخل رقماً صحيحاً') }}>
          <input inputMode="numeric" value={tval} onChange={e => setTval(e.target.value)} aria-label="الهدف" className="h-12 flex-1 rounded-full border border-line/60 bg-bg/60 px-4 outline-none focus:border-gold" />
          <button className="btn btn-gold" type="submit">حفظ</button>
        </form>
      </Sheet>
    </div>
  )
}
