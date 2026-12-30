import type { Routine, Workout } from '../types'
import { startOfWeek } from './stats'

/** Monday = 0, matching startOfWeek() */
export const DAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']
export const dayIndex = (ts = Date.now()) => (new Date(ts).getDay() + 6) % 7

export type SlotStatus = 'done' | 'missed' | 'today' | 'upcoming' | 'unplanned'
export interface Slot {
  routine: Routine
  day: number | null
  status: SlotStatus
  /** weekday it was actually done on */
  doneDay?: number
}

/**
 * This week's checklist: one slot per planned day (or a single slot when no day is chosen).
 * A session counts whichever day it was done on, filling the routine's earliest slot first.
 */
export function weekSlots(routines: Routine[], workouts: Workout[], now = Date.now()): Slot[] {
  const from = startOfWeek(now)
  const today = dayIndex(now)
  const slots = routines.flatMap((routine) => {
    const done = workouts.filter((w) => w.routineId === routine.id && w.startedAt >= from).sort((a, b) => a.startedAt - b.startedAt)
    const days: (number | null)[] = routine.days?.length ? [...routine.days].sort((a, b) => a - b) : [null]
    return days.map((day, i): Slot => {
      if (done[i]) return { routine, day, status: 'done', doneDay: dayIndex(done[i].startedAt) }
      if (day === null) return { routine, day, status: 'unplanned' }
      return { routine, day, status: day < today ? 'missed' : day === today ? 'today' : 'upcoming' }
    })
  })
  return slots.sort((a, b) => (a.day ?? 7) - (b.day ?? 7))
}

export function slotLabel(s: Slot) {
  if (s.status === 'done') return s.day !== null && s.doneDay !== s.day ? `Sudah · dikerjain ${DAYS[s.doneDay!]}` : 'Sudah'
  if (s.status === 'missed') return `Belum · harusnya ${DAYS[s.day!]}`
  if (s.status === 'today') return 'Hari ini'
  if (s.status === 'upcoming') return `Belum · ${DAYS[s.day!]}`
  return 'Belum · pilih hari'
}
export const SLOT_COLOR: Record<SlotStatus, string> = {
  done: 'text-good', missed: 'text-warn', today: 'text-accent2', upcoming: 'text-muted', unplanned: 'text-muted',
}
