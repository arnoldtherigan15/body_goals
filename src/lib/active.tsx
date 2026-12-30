import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import type { ActiveWorkout, ExerciseBlock, Routine } from '../types'
import { db } from './db'

interface Ctx {
  active: ActiveWorkout | null
  loaded: boolean
  update: (fn: (a: ActiveWorkout) => ActiveWorkout) => void
  start: (opts?: { routine?: Routine; name?: string; exercises?: ExerciseBlock[]; routineId?: number }) => Promise<boolean>
  clear: () => Promise<void>
}

const ActiveCtx = createContext<Ctx>(null as unknown as Ctx)
export const useActive = () => useContext(ActiveCtx)

export function ActiveWorkoutProvider({ children }: { children: ReactNode }) {
  const [active, setActive] = useState<ActiveWorkout | null>(null)
  const [loaded, setLoaded] = useState(false)
  const ref = useRef<ActiveWorkout | null>(null)

  useEffect(() => {
    db.active.get('active').then((a) => {
      ref.current = a ?? null
      setActive(a ?? null)
      setLoaded(true)
    })
  }, [])

  const update = useCallback((fn: (a: ActiveWorkout) => ActiveWorkout) => {
    if (!ref.current) return
    const next = fn(ref.current)
    ref.current = next
    setActive(next)
    db.active.put(next)
  }, [])

  const start: Ctx['start'] = useCallback(async (opts = {}) => {
    if (ref.current && !confirm('Ada workout yang sedang berjalan. Buang dan mulai yang baru?')) return false
    const a: ActiveWorkout = {
      key: 'active',
      name: opts.routine?.name ?? opts.name ?? defaultName(),
      routineId: opts.routine?.id ?? opts.routineId,
      startedAt: Date.now(),
      exercises: structuredClone(opts.routine?.exercises ?? opts.exercises ?? []).map((b) => ({
        ...b,
        sets: b.sets.map((s) => ({ ...s, done: false })),
      })),
    }
    ref.current = a
    setActive(a)
    await db.active.put(a)
    return true
  }, [])

  const clear = useCallback(async () => {
    ref.current = null
    setActive(null)
    await db.active.delete('active')
  }, [])

  return <ActiveCtx.Provider value={{ active, loaded, update, start, clear }}>{children}</ActiveCtx.Provider>
}

function defaultName() {
  const h = new Date().getHours()
  if (h < 11) return 'Morning Workout'
  if (h < 15) return 'Afternoon Workout'
  if (h < 19) return 'Evening Workout'
  return 'Night Workout'
}

/** short beep + vibration for rest timer end */
export function restDoneAlert() {
  try { navigator.vibrate?.([200, 100, 200]) } catch { /* ignore */ }
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    const ctx = new AC()
    ;[0, 0.25].forEach((t) => {
      const o = ctx.createOscillator(); const g = ctx.createGain()
      o.frequency.value = 880; o.connect(g); g.connect(ctx.destination)
      g.gain.setValueAtTime(0.25, ctx.currentTime + t)
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + 0.2)
      o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + 0.2)
    })
  } catch { /* ignore */ }
}
