import raw from '../data/exercises.json'
import { EXTRAS } from '../data/extras'
import type { Exercise } from '../types'
import { db } from './db'
import { useLiveQuery } from 'dexie-react-hooks'

export const BUILTIN: Exercise[] = [...EXTRAS, ...(raw as Exercise[])]
const byId = new Map(BUILTIN.map((e) => [e.id, e]))

const IMG_BASE = 'https://cdn.jsdelivr.net/gh/yuhonas/free-exercise-db@main/exercises/'
export const imgUrl = (path: string) => IMG_BASE + path

export const MUSCLES = [
  'chest', 'shoulders', 'biceps', 'triceps', 'forearms', 'lats', 'middle back', 'lower back', 'traps',
  'abdominals', 'quadriceps', 'hamstrings', 'glutes', 'calves', 'adductors', 'abductors', 'neck',
]
export const EQUIPMENT = [
  'barbell', 'dumbbell', 'machine', 'cable', 'body only', 'kettlebells', 'bands', 'e-z curl bar',
  'medicine ball', 'exercise ball', 'foam roll', 'other',
]

export const cap = (s: string) => s.replace(/\b\w/g, (c) => c.toUpperCase())

/** Exercises that use no external load – KG column becomes optional */
export const isBodyweight = (e?: Exercise) => e?.equipment === 'body only'

export function useAllExercises(): Exercise[] {
  const custom = useLiveQuery(() => db.customExercises.toArray(), []) ?? []
  return custom.length ? [...custom, ...BUILTIN] : BUILTIN
}

export function useExerciseMap() {
  const custom = useLiveQuery(() => db.customExercises.toArray(), []) ?? []
  return (id: string): Exercise | undefined => byId.get(id) ?? custom.find((c) => c.id === id)
}

export const getBuiltin = (id: string) => byId.get(id)

// --- body map (react-body-highlighter) <-> dataset muscles ---
export const MAP_TO_DB: Record<string, string[]> = {
  chest: ['chest'],
  abs: ['abdominals'],
  obliques: ['abdominals'],
  biceps: ['biceps'],
  triceps: ['triceps'],
  forearm: ['forearms'],
  'front-deltoids': ['shoulders'],
  'back-deltoids': ['shoulders'],
  trapezius: ['traps'],
  'upper-back': ['lats', 'middle back'],
  'lower-back': ['lower back'],
  quadriceps: ['quadriceps'],
  hamstring: ['hamstrings'],
  gluteal: ['glutes'],
  calves: ['calves'],
  'left-soleus': ['calves'],
  'right-soleus': ['calves'],
  adductor: ['adductors'],
  abductors: ['abductors'],
  neck: ['neck'],
  knees: ['quadriceps'],
}

export const DB_TO_MAP: Record<string, string[]> = {
  chest: ['chest'],
  abdominals: ['abs', 'obliques'],
  biceps: ['biceps'],
  triceps: ['triceps'],
  forearms: ['forearm'],
  shoulders: ['front-deltoids', 'back-deltoids'],
  traps: ['trapezius'],
  lats: ['upper-back'],
  'middle back': ['upper-back'],
  'lower back': ['lower-back'],
  quadriceps: ['quadriceps'],
  hamstrings: ['hamstring'],
  glutes: ['gluteal'],
  calves: ['calves', 'left-soleus', 'right-soleus'],
  adductors: ['adductor'],
  abductors: ['abductors'],
  neck: ['neck'],
}

export const MUSCLE_LABEL: Record<string, string> = {
  chest: 'Chest', abs: 'Abs', obliques: 'Obliques', biceps: 'Biceps', triceps: 'Triceps', forearm: 'Forearms',
  'front-deltoids': 'Shoulders (front)', 'back-deltoids': 'Shoulders (rear)', trapezius: 'Traps',
  'upper-back': 'Upper Back / Lats', 'lower-back': 'Lower Back', quadriceps: 'Quads', hamstring: 'Hamstrings',
  gluteal: 'Glutes', calves: 'Calves', 'left-soleus': 'Calves', 'right-soleus': 'Calves', adductor: 'Adductors',
  abductors: 'Abductors', neck: 'Neck', knees: 'Quads',
}
