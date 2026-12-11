import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { counterAdhkar, type CounterDhikr } from './data/counterAdhkar'
import { dayKey, type Digits } from './lib/util'

export type Theme = 'dark' | 'light' | 'system'

export interface Settings {
  theme: Theme
  fontScale: number
  sound: boolean
  vibrate: boolean
  dailyGoal: number
  digits: Digits
  resume: boolean
}

export interface CounterState { count: number; target: number; total: number; reachedAt?: number }

export interface AppState {
  v: 1
  settings: Settings
  counters: Record<string, CounterState>
  custom: CounterDhikr[]
  hidden: string[]
  /** dayKey -> dhikrId -> taps that day */
  log: Record<string, Record<string, number>>
  /** dayKey -> { m: morning ids done, e: evening ids done } */
  checks: Record<string, { m: string[]; e: string[] }>
  last: { route: string; counterId?: string; at?: number }
}

const KEY = 'athar:v1'

export const defaultSettings: Settings = {
  theme: 'dark', fontScale: 1, sound: true, vibrate: true, dailyGoal: 300, digits: 'arab', resume: true
}

function fresh(): AppState {
  return { v: 1, settings: { ...defaultSettings }, counters: {}, custom: [], hidden: [], log: {}, checks: {}, last: { route: 'home' } }
}

/** Accepts older or partial saves (and imported backups) and fills any gap. */
export function normalise(raw: unknown): AppState {
  const base = fresh()
  if (!raw || typeof raw !== 'object') return base
  const r = raw as Partial<AppState>
  return {
    v: 1,
    settings: { ...base.settings, ...(r.settings || {}) },
    counters: r.counters && typeof r.counters === 'object' ? r.counters : {},
    custom: Array.isArray(r.custom) ? r.custom.filter(c => c && c.id && c.title && c.text) : [],
    hidden: Array.isArray(r.hidden) ? r.hidden : [],
    log: r.log && typeof r.log === 'object' ? r.log : {},
    checks: r.checks && typeof r.checks === 'object' ? r.checks : {},
    last: r.last && typeof r.last === 'object' ? r.last : base.last
  }
}

function load(): AppState {
  try { return normalise(JSON.parse(localStorage.getItem(KEY) || 'null')) } catch { return fresh() }
}

function prune(s: AppState): AppState {
  // keep 400 days of daily logs and 40 days of morning/evening ticks
  const keys = Object.keys(s.log)
  if (keys.length > 400) {
    const keep = keys.sort().slice(-400)
    s.log = Object.fromEntries(keep.map(k => [k, s.log[k]]))
  }
  const ck = Object.keys(s.checks)
  if (ck.length > 40) {
    const keep = ck.sort().slice(-40)
    s.checks = Object.fromEntries(keep.map(k => [k, s.checks[k]]))
  }
  return s
}

interface Store {
  state: AppState
  allCounters: CounterDhikr[]
  visibleCounters: CounterDhikr[]
  getCounter: (id: string) => CounterState
  increment: (id: string) => CounterState
  resetCounter: (id: string) => void
  resetAllCounters: () => void
  resetStats: () => void
  setTarget: (id: string, target: number) => void
  setSettings: (patch: Partial<Settings>) => void
  toggleCheck: (period: 'm' | 'e', id: string) => void
  clearChecks: (period: 'm' | 'e') => void
  addCustom: (d: Omit<CounterDhikr, 'id' | 'custom'>) => string
  updateCustom: (id: string, patch: Partial<CounterDhikr>) => void
  removeCustom: (id: string) => void
  toggleHidden: (id: string) => void
  setLast: (route: string, counterId?: string) => void
  replaceAll: (s: AppState) => void
}

const Ctx = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(load)
  const latest = useRef(state)
  latest.current = state
  const timer = useRef<number | undefined>()

  const flush = useCallback(() => {
    window.clearTimeout(timer.current)
    try { localStorage.setItem(KEY, JSON.stringify(prune(latest.current))) } catch { /* storage full or blocked */ }
  }, [])

  // Save shortly after every change, and immediately when the app is hidden or closed.
  useEffect(() => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(flush, 250)
  }, [state, flush])
  useEffect(() => {
    const onHide = () => { if (document.visibilityState === 'hidden') flush() }
    document.addEventListener('visibilitychange', onHide)
    window.addEventListener('pagehide', flush)
    return () => { document.removeEventListener('visibilitychange', onHide); window.removeEventListener('pagehide', flush) }
  }, [flush])

  const allCounters = useMemo(() => [...counterAdhkar, ...state.custom.map(c => ({ ...c, custom: true }))], [state.custom])
  const visibleCounters = useMemo(() => allCounters.filter(c => !state.hidden.includes(c.id)), [allCounters, state.hidden])

  const defTarget = useCallback((id: string) => allCounters.find(c => c.id === id)?.defaultTarget ?? 100, [allCounters])

  const getCounter = useCallback((id: string): CounterState =>
    state.counters[id] ?? { count: 0, target: defTarget(id), total: 0 }, [state.counters, defTarget])

  const increment = useCallback((id: string) => {
    const s = latest.current
    const cur = s.counters[id] ?? { count: 0, target: defTarget(id), total: 0 }
    const next: CounterState = { ...cur, count: cur.count + 1, total: cur.total + 1 }
    if (next.count === next.target) next.reachedAt = Date.now()
    const d = dayKey()
    const day = { ...(s.log[d] || {}) }
    day[id] = (day[id] || 0) + 1
    const ns: AppState = { ...s, counters: { ...s.counters, [id]: next }, log: { ...s.log, [d]: day }, last: { route: 'counter', counterId: id, at: Date.now() } }
    latest.current = ns
    setState(ns)
    return next
  }, [defTarget])

  const update = useCallback((fn: (s: AppState) => AppState) => {
    setState(s => { const n = fn(s); latest.current = n; return n })
  }, [])

  const store: Store = {
    state,
    allCounters,
    visibleCounters,
    getCounter,
    increment,
    resetCounter: id => update(s => ({ ...s, counters: { ...s.counters, [id]: { ...(s.counters[id] ?? { target: defTarget(id), total: 0 }), count: 0, reachedAt: undefined } } })),
    resetAllCounters: () => update(s => ({ ...s, counters: Object.fromEntries(Object.entries(s.counters).map(([k, v]) => [k, { ...v, count: 0, reachedAt: undefined }])) })),
    resetStats: () => update(s => ({ ...s, log: {}, checks: {}, counters: Object.fromEntries(Object.entries(s.counters).map(([k, v]) => [k, { ...v, total: 0 }])) })),
    setTarget: (id, target) => update(s => ({ ...s, counters: { ...s.counters, [id]: { ...(s.counters[id] ?? { count: 0, total: 0 }), target: Math.max(1, Math.round(target)), reachedAt: undefined } } })),
    setSettings: patch => update(s => ({ ...s, settings: { ...s.settings, ...patch } })),
    toggleCheck: (p, id) => update(s => {
      const d = dayKey()
      const day = s.checks[d] ?? { m: [], e: [] }
      const list = day[p].includes(id) ? day[p].filter(x => x !== id) : [...day[p], id]
      return { ...s, checks: { ...s.checks, [d]: { ...day, [p]: list } } }
    }),
    clearChecks: p => update(s => {
      const d = dayKey()
      const day = s.checks[d] ?? { m: [], e: [] }
      return { ...s, checks: { ...s.checks, [d]: { ...day, [p]: [] } } }
    }),
    addCustom: d => {
      const id = 'u' + Date.now().toString(36)
      update(s => ({ ...s, custom: [...s.custom, { ...d, id, custom: true }] }))
      return id
    },
    updateCustom: (id, patch) => update(s => ({ ...s, custom: s.custom.map(c => c.id === id ? { ...c, ...patch } : c) })),
    removeCustom: id => update(s => {
      const counters = { ...s.counters }; delete counters[id]
      return { ...s, custom: s.custom.filter(c => c.id !== id), counters, hidden: s.hidden.filter(h => h !== id) }
    }),
    toggleHidden: id => update(s => ({ ...s, hidden: s.hidden.includes(id) ? s.hidden.filter(h => h !== id) : [...s.hidden, id] })),
    setLast: (route, counterId) => update(s => (s.last.route === route && s.last.counterId === (counterId ?? s.last.counterId)) ? s : ({ ...s, last: { route, counterId: counterId ?? s.last.counterId, at: Date.now() } })),
    replaceAll: ns => { latest.current = ns; setState(ns); window.setTimeout(flush, 0) }
  }

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>
}

export function useStore(): Store {
  const s = useContext(Ctx)
  if (!s) throw new Error('StoreProvider missing')
  return s
}

export const STORAGE_KEY = KEY
