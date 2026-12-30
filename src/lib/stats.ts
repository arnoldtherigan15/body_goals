import { isAssisted } from '../data/extras'
import type { ExerciseBlock, SetEntry, Workout } from '../types'

export const setVolume = (s: SetEntry) => (s.kg ?? 0) * (s.reps ?? 0)
export const workSets = (b: ExerciseBlock) => b.sets.filter((s) => s.done !== false && s.type !== 'warmup')

export function workoutVolume(w: { exercises: ExerciseBlock[] }) {
  return w.exercises.reduce((t, b) => (isAssisted(b.exerciseId) ? t : t + b.sets.filter((s) => s.done !== false).reduce((a, s) => a + setVolume(s), 0)), 0)
}
export function workoutSets(w: { exercises: ExerciseBlock[] }) {
  return w.exercises.reduce((t, b) => t + b.sets.filter((s) => s.done !== false).length, 0)
}
export function workoutReps(w: { exercises: ExerciseBlock[] }) {
  return w.exercises.reduce((t, b) => t + b.sets.filter((s) => s.done !== false).reduce((a, s) => a + (s.reps ?? 0), 0), 0)
}

/** Epley estimated one-rep max */
export const oneRepMax = (kg: number, reps: number) => (reps <= 1 ? kg : kg * (1 + reps / 30))

export function fmtDuration(sec: number) {
  sec = Math.max(0, Math.round(sec))
  const h = Math.floor(sec / 3600)
  const m = Math.floor((sec % 3600) / 60)
  const s = sec % 60
  if (h) return `${h}h ${m}min`
  if (m) return `${m}min${s && m < 10 ? ` ${s}s` : ''}`
  return `${s}s`
}
export const fmtClock = (sec: number) => {
  sec = Math.max(0, Math.round(sec))
  const m = Math.floor(sec / 60)
  return `${m}:${String(sec % 60).padStart(2, '0')}`
}
export const fmtKg = (n: number) => `${n.toLocaleString('id-ID', { maximumFractionDigits: 1 })} kg`
export const fmtNum = (n: number) => n.toLocaleString('id-ID', { maximumFractionDigits: 1 })

export function fmtDate(ts: number, opts: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) {
  return new Date(ts).toLocaleDateString('en-GB', opts)
}

export function relDay(ts: number) {
  const d = new Date(ts); d.setHours(0, 0, 0, 0)
  const t = new Date(); t.setHours(0, 0, 0, 0)
  const diff = Math.round((t.getTime() - d.getTime()) / 86400000)
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Yesterday'
  if (diff < 7) return `${diff} days ago`
  return fmtDate(ts, { day: 'numeric', month: 'short', year: d.getFullYear() === t.getFullYear() ? undefined : 'numeric' })
}

export function startOfWeek(ts = Date.now()) {
  const d = new Date(ts); d.setHours(0, 0, 0, 0)
  const day = (d.getDay() + 6) % 7 // monday = 0
  d.setDate(d.getDate() - day)
  return d.getTime()
}

/** consecutive weeks (ending this or last week) with at least one workout */
export function weekStreak(workouts: Workout[]) {
  const weeks = new Set(workouts.map((w) => startOfWeek(w.startedAt)))
  let cur = startOfWeek()
  if (!weeks.has(cur)) cur -= 7 * 86400000
  let n = 0
  while (weeks.has(cur)) { n++; cur = startOfWeek(cur - 3 * 86400000) }
  return n
}

export interface ExerciseSession {
  workoutId: number
  date: number
  sets: SetEntry[]
  /** heaviest working weight; for assisted machines the least assistance used */
  heaviest: number
  best1rm: number
  bestSetVolume: number
  volume: number
  totalReps: number
}

export function exerciseHistory(workouts: Workout[], exerciseId: string): ExerciseSession[] {
  const out: ExerciseSession[] = []
  const assisted = isAssisted(exerciseId)
  for (const w of workouts) {
    for (const b of w.exercises) {
      if (b.exerciseId !== exerciseId) continue
      const sets = b.sets.filter((s) => s.done !== false)
      if (!sets.length) continue
      const ws = sets.filter((s) => s.type !== 'warmup')
      out.push({
        workoutId: w.id!,
        date: w.startedAt,
        sets,
        heaviest: assisted ? (ws.length ? Math.min(...ws.map((s) => s.kg ?? 0)) : 0) : Math.max(0, ...ws.map((s) => s.kg ?? 0)),
        best1rm: Math.max(0, ...ws.map((s) => oneRepMax(s.kg ?? 0, s.reps ?? 0))),
        bestSetVolume: Math.max(0, ...ws.map(setVolume)),
        volume: sets.reduce((a, s) => a + setVolume(s), 0),
        totalReps: sets.reduce((a, s) => a + (s.reps ?? 0), 0),
      })
    }
  }
  return out.sort((a, b) => a.date - b.date)
}

/**
 * Simple double-progression recommendation for beginners:
 * hit the top of the rep range on every working set -> add weight, otherwise add reps.
 */
export function recommendNext(last: ExerciseSession | undefined, targetReps = 12, increment = 2.5, assisted = false): string | null {
  if (!last) return null
  const ws = last.sets.filter((s) => s.type !== 'warmup')
  if (!ws.length) return null
  if (assisted) {
    const help = Math.min(...ws.map((s) => s.kg ?? 0))
    const reps = Math.min(...ws.filter((s) => (s.kg ?? 0) === help).map((s) => s.reps ?? 0))
    if (reps < targetReps) return `Bantuan ${fmtNum(help)} kg × ${reps + 1} reps`
    return help > 0 ? `Kurangi bantuan ke ${fmtNum(Math.max(0, help - 5))} kg 💪` : 'Udah tanpa bantuan! Coba pull-up / dip biasa 🔥'
  }
  const kg = Math.max(...ws.map((s) => s.kg ?? 0))
  const top = ws.filter((s) => (s.kg ?? 0) === kg)
  const minReps = Math.min(...top.map((s) => s.reps ?? 0))
  if (kg === 0) return minReps >= 15 ? `Coba tambah beban / variasi lebih sulit` : `Target ${minReps + 1}+ reps tiap set`
  if (minReps >= targetReps) return `Naik ke ${fmtNum(kg + increment)} kg 💪`
  return `${fmtNum(kg)} kg × ${minReps + 1} reps`
}
