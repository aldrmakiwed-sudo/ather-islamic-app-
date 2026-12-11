import { useRef, useState, type ReactNode } from 'react'
import { normalise, useStore, type Theme } from '../store'
import { go } from '../App'
import { Closing, Icon, Sheet, Switch, TopBar, useUI } from '../components/ui'
import { buzz, copyText, shareText, tick } from '../lib/feedback'
import { dayKey, num } from '../lib/util'

function Row({ icon, title, sub, children, onClick }: { icon: ReactNode; title: string; sub?: string; children?: ReactNode; onClick?: () => void }) {
  const Tag = onClick ? 'button' : 'div'
  return (
    <Tag onClick={onClick} className={`flex w-full items-center gap-3 px-4 py-3.5 text-right ${onClick ? 'transition-colors hover:bg-ink/5' : ''}`}>
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gold/10 text-gold">{icon}</span>
      <span className="flex-1"><span className="block font-semibold">{title}</span>{sub && <span className="block text-xs text-muted">{sub}</span>}</span>
      {children ?? (onClick && <Icon.chev size={18} className="text-muted" />)}
    </Tag>
  )
}
const Group = ({ title, children }: { title: string; children: ReactNode }) => (
  <section>
    <h2 className="mb-2 px-2 text-sm font-semibold text-gold">{title}</h2>
    <div className="card divide-y divide-line/35 overflow-hidden p-0">{children}</div>
  </section>
)

export default function Settings() {
  const store = useStore()
  const { state, setSettings, resetAllCounters, resetStats, replaceAll } = store
  const st = state.settings
  const ui = useUI()
  const [backupOpen, setBackupOpen] = useState(false)
  const [paste, setPaste] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)
  const json = () => JSON.stringify({ app: 'athar', exportedAt: new Date().toISOString(), data: state }, null, 1)

  const doImport = async (text: string) => {
    try {
      const parsed = JSON.parse(text)
      const data = normalise(parsed.data ?? parsed)
      const ok = await ui.confirm({ title: 'استعادة النسخة؟', message: 'ستُستبدل بياناتك الحالية بالبيانات الموجودة في النسخة الاحتياطية.', confirm: 'استعادة' })
      if (!ok) return
      replaceAll(data); setBackupOpen(false); setPaste(''); ui.toast('تمت استعادة بياناتك')
    } catch { ui.toast('الملف غير صالح') }
  }

  const download = () => {
    try {
      const blob = new Blob([json()], { type: 'application/json' })
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob); a.download = `athar-backup-${dayKey()}.json`
      document.body.appendChild(a); a.click(); a.remove()
      window.setTimeout(() => URL.revokeObjectURL(a.href), 4000)
      ui.toast('تم تجهيز ملف النسخة الاحتياطية')
    } catch { ui.toast('تعذّر التنزيل، استخدم النسخ') }
  }

  const themes: [Theme, string][] = [['dark', 'ليلي'], ['light', 'نهاري'], ['system', 'تلقائي']]

  return (
    <div>
      <TopBar title="الإعدادات" onBack={() => go('home')} />
      <div className="mx-auto max-w-2xl space-y-6 px-4 pt-4">
        <Group title="المظهر">
          <div className="px-4 py-3.5">
            <div className="mb-2 flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-gold/10 text-gold"><Icon.moon size={20} /></span><span className="font-semibold">الوضع</span></div>
            <div className="grid grid-cols-3 gap-1 rounded-full bg-ink/5 p-1">
              {themes.map(([v, l]) => <button key={v} className={`btn min-h-[40px] ${st.theme === v ? 'btn-gold' : 'text-muted'}`} onClick={() => setSettings({ theme: v })}>{l}</button>)}
            </div>
          </div>
          <div className="px-4 py-3.5">
            <div className="mb-2 flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-gold/10 text-gold"><Icon.font size={20} /></span><span className="flex-1 font-semibold">حجم خط الأذكار</span><span className="text-sm text-muted">{num(Math.round(st.fontScale * 100), st.digits)}٪</span></div>
            <div className="flex items-center gap-3">
              <button className="icon-btn btn-ghost" aria-label="تصغير الخط" onClick={() => setSettings({ fontScale: Math.max(.8, +(st.fontScale - .1).toFixed(2)) })}><Icon.minus size={18} /></button>
              <input type="range" min={.8} max={1.6} step={.05} value={st.fontScale} onChange={e => setSettings({ fontScale: +e.target.value })} className="flex-1 accent-[#c9a35a]" aria-label="حجم الخط" />
              <button className="icon-btn btn-ghost" aria-label="تكبير الخط" onClick={() => setSettings({ fontScale: Math.min(1.6, +(st.fontScale + .1).toFixed(2)) })}><Icon.plus size={18} /></button>
            </div>
            <p className="dhikr-text mt-2 rounded-2xl bg-ink/5 py-2">سُبْحَانَ اللَّهِ وَبِحَمْدِهِ</p>
          </div>
          <Row icon={<span className="font-bold">١٢</span>} title="شكل الأرقام" sub={st.digits === 'arab' ? 'عربية مشرقية ١٢٣' : 'عربية غربية 123'}>
            <div className="grid grid-cols-2 gap-1 rounded-full bg-ink/5 p-1">
              <button className={`btn min-h-[36px] px-3 ${st.digits === 'arab' ? 'btn-gold' : 'text-muted'}`} onClick={() => setSettings({ digits: 'arab' })}>١٢٣</button>
              <button className={`btn min-h-[36px] px-3 ${st.digits === 'latn' ? 'btn-gold' : 'text-muted'}`} onClick={() => setSettings({ digits: 'latn' })}>123</button>
            </div>
          </Row>
        </Group>

        <Group title="العدّاد">
          <Row icon={<Icon.sound size={20} />} title="صوت العدّاد" sub="نقرة خفيفة عند كل تسبيحة">
            <Switch checked={st.sound} label="صوت العدّاد" onChange={v => { setSettings({ sound: v }); if (v) tick() }} />
          </Row>
          <Row icon={<Icon.vibrate size={20} />} title="الاهتزاز" sub="اهتزاز خفيف جداً (على الأجهزة الداعمة)">
            <Switch checked={st.vibrate} label="الاهتزاز" onChange={v => { setSettings({ vibrate: v }); if (v) buzz(20) }} />
          </Row>
          <Row icon={<Icon.beads size={20} />} title="المتابعة من حيث توقفت" sub="يفتح التطبيق على آخر ذكر وآخر رقم">
            <Switch checked={st.resume} label="المتابعة من حيث توقفت" onChange={v => setSettings({ resume: v })} />
          </Row>
          <Row icon={<Icon.target size={20} />} title="الهدف اليومي" sub={`${num(st.dailyGoal, st.digits)} تسبيحة يومياً`} onClick={() => go('stats')} />
          <Row icon={<Icon.edit size={20} />} title="إدارة الأذكار" sub="إضافة ذكر، إخفاء، تعديل الأهداف" onClick={() => go('manage')} />
        </Group>

        <Group title="البيانات">
          <Row icon={<Icon.download size={20} />} title="النسخ الاحتياطي والاستعادة" sub="احفظ بياناتك أو انقلها لجهاز آخر" onClick={() => setBackupOpen(true)} />
          <Row icon={<Icon.reset size={20} />} title="تصفير جميع العدّادات" sub="تبقى الإحصائيات محفوظة" onClick={async () => { if (await ui.confirm({ title: 'تصفير جميع العدّادات؟', message: 'ستعود كل العدّادات إلى الصفر.', confirm: 'تصفير الكل', danger: true })) { resetAllCounters(); ui.toast('تم تصفير جميع العدّادات') } }} />
          <Row icon={<Icon.trash size={20} />} title="إعادة ضبط الإحصائيات" sub="حذف السجل اليومي والمجاميع" onClick={async () => { if (await ui.confirm({ title: 'حذف الإحصائيات؟', message: 'سيُحذف السجل اليومي وجميع المجاميع وعلامات الأذكار. لا يمكن التراجع.', confirm: 'حذف', danger: true })) { resetStats(); ui.toast('تمت إعادة ضبط الإحصائيات') } }} />
        </Group>

        <Group title="عن التطبيق">
          <Row icon={<Icon.share size={20} />} title="مشاركة التطبيق" sub="انشر الخير، والدال على الخير كفاعله" onClick={async () => {
            const url = location.href.split('#')[0]
            const r = await shareText(`تطبيق أَثَر للأذكار والتسبيح — اجعل لسانك عامراً بذكر الله\n${url}`)
            if (r === 'copied') ui.toast('تم نسخ رابط التطبيق')
          }} />
          <div className="px-4 py-4 text-sm text-muted">
            <p className="font-semibold text-ink">تثبيت التطبيق على هاتفك</p>
            <p className="mt-1">آيفون: افتح الرابط في Safari ← زر المشاركة ← «إضافة إلى الشاشة الرئيسية».</p>
            <p>أندرويد: افتح الرابط في Chrome ← القائمة ⋮ ← «تثبيت التطبيق».</p>
            <p className="mt-2">يعمل التطبيق دون إنترنت بعد أول تحميل، وتُحفظ بياناتك على جهازك فقط.</p>
          </div>
        </Group>
        <Closing />
      </div>

      <Sheet open={backupOpen} onClose={() => setBackupOpen(false)} title="النسخ الاحتياطي">
        <div className="space-y-3 pb-4">
          <div className="grid grid-cols-2 gap-2">
            <button className="btn btn-gold" onClick={download}><Icon.download size={18} /> تنزيل ملف</button>
            <button className="btn btn-ghost" onClick={async () => ui.toast((await copyText(json())) ? 'تم نسخ البيانات' : 'تعذّر النسخ')}><Icon.copy size={18} /> نسخ البيانات</button>
          </div>
          <div className="h-px bg-line/40" />
          <p className="text-sm font-semibold">استعادة نسخة</p>
          <input ref={fileRef} type="file" accept="application/json,.json,text/plain" className="hidden" onChange={async e => { const f = e.target.files?.[0]; if (f) await doImport(await f.text()); e.target.value = '' }} />
          <button className="btn btn-ghost w-full" onClick={() => fileRef.current?.click()}><Icon.upload size={18} /> اختيار ملف النسخة</button>
          <textarea value={paste} onChange={e => setPaste(e.target.value)} rows={3} dir="ltr" placeholder="أو الصق البيانات المنسوخة هنا" className="w-full rounded-2xl border border-line/60 bg-bg/60 p-3 text-sm outline-none focus:border-gold" />
          <button className="btn btn-ghost w-full" disabled={!paste.trim()} onClick={() => doImport(paste)}>استعادة من النص</button>
        </div>
      </Sheet>
    </div>
  )
}
