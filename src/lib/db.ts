import Dexie, { type EntityTable } from 'dexie'
import { PROGRAMS } from '../data/programs'
import type { ActiveWorkout, BodyWeight, Exercise, Photo, Routine, Setting, Workout } from '../types'

export const db = new Dexie('body_goals') as Dexie & {
  routines: EntityTable<Routine, 'id'>
  workouts: EntityTable<Workout, 'id'>
  customExercises: EntityTable<Exercise, 'id'>
  bodyweights: EntityTable<BodyWeight, 'id'>
  active: EntityTable<ActiveWorkout, 'key'>
  settings: EntityTable<Setting, 'key'>
  photos: EntityTable<Photo, 'id'>
}

db.version(1).stores({
  routines: '++id, name, updatedAt',
  workouts: '++id, startedAt, routineId',
  customExercises: 'id, name',
  bodyweights: '++id, date',
  active: 'key',
  settings: 'key',
})

// v2: the program schedule moved from the notes text to editable routine.days
db.version(2).upgrade((tx) =>
  tx.table<Routine>('routines').toCollection().modify((r) => {
    const p = PROGRAMS.find((x) => r.notes === `${x.name} · ${x.schedule}`)
    if (!p) return
    r.notes = p.name
    r.days ??= p.routines.find((x) => x.name === r.name)?.days
  }),
)

db.version(3).stores({ photos: 'id' })

// Ask the browser not to evict our data (important on iOS PWAs)
if (navigator.storage?.persist) navigator.storage.persist().catch(() => {})

export async function getSetting<T>(key: string, fallback: T): Promise<T> {
  const s = await db.settings.get(key)
  return (s?.value as T) ?? fallback
}
export const setSetting = (key: string, value: unknown) => db.settings.put({ key, value })

export async function exportAll() {
  return {
    app: 'body_goals',
    version: 1,
    exportedAt: new Date().toISOString(),
    routines: await db.routines.toArray(),
    workouts: await db.workouts.toArray(),
    customExercises: await db.customExercises.toArray(),
    bodyweights: await db.bodyweights.toArray(),
    settings: await db.settings.toArray(),
    photos: await db.photos.toArray(),
  }
}

export async function importAll(data: Awaited<ReturnType<typeof exportAll>>) {
  if (data?.app !== 'body_goals') throw new Error('Not a Body Goals backup file')
  await db.transaction('rw', [db.routines, db.workouts, db.customExercises, db.bodyweights, db.settings, db.photos], async () => {
    await Promise.all([db.routines.clear(), db.workouts.clear(), db.customExercises.clear(), db.bodyweights.clear(), db.settings.clear(), db.photos.clear()])
    await db.routines.bulkAdd(data.routines ?? [])
    await db.workouts.bulkAdd(data.workouts ?? [])
    await db.customExercises.bulkAdd(data.customExercises ?? [])
    await db.bodyweights.bulkAdd(data.bodyweights ?? [])
    await db.settings.bulkAdd(data.settings ?? [])
    await db.photos.bulkAdd(data.photos ?? [])
  })
}
