import { useLiveQuery } from 'dexie-react-hooks'
import { MACHINES, type Machine } from '../data/machines'
import type { Exercise } from '../types'
import { db, setSetting } from './db'
import { BUILTIN } from './exercises'

export type GymStatus = Record<string, boolean | undefined>
const KEY = 'gymMachines'

const byExercise = new Map(MACHINES.flatMap((m) => m.exercises.map((id) => [id, m] as const)))
const smith = MACHINES.find((m) => m.id === 'smith')!
const cable = MACHINES.find((m) => m.id === 'cable')!

/** Which machine an exercise needs; undefined for free weights, bodyweight and custom exercises. */
export function machineOf(ex?: Exercise): Machine | undefined {
  if (!ex || ex.custom) return undefined
  return byExercise.get(ex.id) ?? (ex.id.startsWith('Smith_') ? smith : ex.equipment === 'cable' ? cable : undefined)
}

export const machineExercises = (m: Machine) =>
  BUILTIN.filter((e) => machineOf(e) === m).sort((a, b) => (m.exercises.indexOf(a.id) + 999) % 999 - (m.exercises.indexOf(b.id) + 999) % 999)

/** true = in my gym, false = not there, undefined = not checked yet */
export function useGym() {
  const status = useLiveQuery(async () => ((await db.settings.get(KEY))?.value as GymStatus) ?? {}, []) ?? {}
  const setMachine = (id: string, value: boolean | undefined) =>
    db.transaction('rw', db.settings, async () => {
      const cur = ((await db.settings.get(KEY))?.value as GymStatus) ?? {}
      await setSetting(KEY, { ...cur, [id]: value })
    })
  const missing = (ex?: Exercise) => { const m = machineOf(ex); return !!m && status[m.id] === false }
  return { status, setMachine, missing }
}
