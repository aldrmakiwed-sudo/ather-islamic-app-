let ctx: AudioContext | null = null

/** Soft wooden "tick" synthesised on the fly — no audio files, works offline. */
export function tick(strong = false) {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!AC) return
    ctx = ctx || new AC()
    if (ctx.state === 'suspended') void ctx.resume()
    const t = ctx.currentTime
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.type = 'sine'
    o.frequency.setValueAtTime(strong ? 660 : 880, t)
    o.frequency.exponentialRampToValueAtTime(strong ? 440 : 520, t + 0.08)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(strong ? 0.22 : 0.12, t + 0.005)
    g.gain.exponentialRampToValueAtTime(0.0001, t + (strong ? 0.35 : 0.09))
    o.connect(g).connect(ctx.destination)
    o.start(t); o.stop(t + 0.4)
  } catch { /* audio unavailable */ }
}

export function buzz(ms: number | number[] = 12) {
  try { if ('vibrate' in navigator) navigator.vibrate(ms) } catch { /* ignore */ }
}

export async function copyText(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true } catch {
    try {
      const ta = document.createElement('textarea')
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'
      document.body.appendChild(ta); ta.select()
      const ok = document.execCommand('copy'); ta.remove(); return ok
    } catch { return false }
  }
}

/** Web Share when available, otherwise copy. Returns what happened. */
export async function shareText(text: string, title = 'أَثَر'): Promise<'shared' | 'copied' | 'failed'> {
  try {
    if (navigator.share) { await navigator.share({ title, text }); return 'shared' }
  } catch (e) {
    if ((e as DOMException)?.name === 'AbortError') return 'shared'
  }
  return (await copyText(text)) ? 'copied' : 'failed'
}
