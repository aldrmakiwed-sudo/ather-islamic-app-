import { useEffect, useState } from 'react'
import { useStore } from './store'
import { Icon } from './components/ui'
import Home from './pages/Home'
import AdhkarPage from './pages/Adhkar'
import CounterList from './pages/CounterList'
import Counter from './pages/Counter'
import Stats from './pages/Stats'
import Settings from './pages/Settings'
import Manage from './pages/Manage'

const ROUTES = ['home', 'morning', 'evening', 'tasbih', 'stats', 'settings', 'manage']

function readHash(): string {
  return decodeURIComponent(location.hash.replace(/^#/, ''))
}

export function go(route: string) {
  if (readHash() === route) return
  location.hash = route
}

export default function App() {
  const { state, setLast, allCounters } = useStore()
  const [route, setRoute] = useState<string>(() => {
    const h = readHash()
    if (h) return h
    // Resume exactly where the user left off (last dhikr & count)
    const l = state.last
    if (state.settings.resume && l) {
      if (l.route === 'counter' && l.counterId) return 'c-' + l.counterId
      if (ROUTES.includes(l.route)) return l.route
    }
    return 'home'
  })

  useEffect(() => {
    if (readHash() !== route) history.replaceState(null, '', '#' + route)
    const on = () => { setRoute(readHash() || 'home'); window.scrollTo({ top: 0 }) }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // theme + font scale
  const { theme, fontScale } = state.settings
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const dark = theme === 'dark' || (theme === 'system' && mq.matches)
      document.documentElement.classList.toggle('dark', dark)
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0b231c' : '#f7f1e2')
    }
    apply(); mq.addEventListener?.('change', apply)
    return () => mq.removeEventListener?.('change', apply)
  }, [theme])
  useEffect(() => { document.documentElement.style.setProperty('--fs', String(fontScale)) }, [fontScale])

  const counterId = route.startsWith('c-') ? route.slice(2) : null
  const validCounter = counterId && allCounters.some(c => c.id === counterId)

  useEffect(() => {
    if (validCounter) setLast('counter', counterId!)
    else if (ROUTES.includes(route)) setLast(route)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route])

  let page
  if (validCounter) page = <Counter id={counterId!} />
  else if (route === 'morning' || route === 'evening') page = <AdhkarPage period={route} />
  else if (route === 'tasbih') page = <CounterList />
  else if (route === 'stats') page = <Stats />
  else if (route === 'settings') page = <Settings />
  else if (route === 'manage') page = <Manage />
  else page = <Home />

  const tab = validCounter ? 'tasbih' : route === 'evening' ? 'morning' : route === 'manage' ? 'settings' : route
  const showNav = !validCounter

  return (
    <div className="pattern min-h-[100dvh]">
      <main key={route} className={`page-enter ${showNav ? 'pb-28' : ''}`}>{page}</main>
      {showNav && <BottomNav tab={tab} />}
    </div>
  )
}

function BottomNav({ tab }: { tab: string }) {
  const items = [
    { r: 'home', label: 'الرئيسية', icon: Icon.home },
    { r: 'morning', label: 'الأذكار', icon: Icon.sun },
    { r: 'tasbih', label: 'المسبحة', icon: Icon.beads },
    { r: 'stats', label: 'إنجازاتي', icon: Icon.chart },
    { r: 'settings', label: 'الإعدادات', icon: Icon.gear }
  ]
  return (
    <nav className="safe-bottom fixed inset-x-0 bottom-0 z-40 px-3" aria-label="التنقل الرئيسي">
      <div className="mx-auto flex max-w-md items-stretch justify-between rounded-[26px] border border-gold/30 bg-surface/90 px-1.5 py-1.5 shadow-[0_18px_40px_-18px_rgba(0,0,0,.6)] backdrop-blur-xl">
        {items.map(({ r, label, icon: I }) => {
          const active = tab === r
          return (
            <button key={r} onClick={() => go(r)} aria-current={active ? 'page' : undefined}
              className={`relative flex flex-1 flex-col items-center gap-0.5 rounded-2xl py-1.5 text-[11.5px] transition-colors ${active ? 'text-gold' : 'text-muted hover:text-ink'}`}>
              {active && <span className="absolute inset-0 rounded-2xl bg-gold/10" />}
              <I size={23} />
              <span className="relative font-semibold">{label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
