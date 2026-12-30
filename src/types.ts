export type SetType = 'normal' | 'warmup' | 'drop' | 'failure'

export interface SetEntry {
  kg: number | null
  reps: number | null
  type: SetType
  done?: boolean
}

export interface ExerciseBlock {
  exerciseId: string
  notes?: string
  restSec: number
  sets: SetEntry[]
}

export interface Routine {
  id?: number
  name: string
  notes?: string
  /** planned weekdays, Monday = 0 */
  days?: number[]
  exercises: ExerciseBlock[]
  createdAt: number
  updatedAt: number
}

export interface Workout {
  id?: number
  name: string
  routineId?: number
  startedAt: number
  endedAt: number
  exercises: ExerciseBlock[]
  notes?: string
}

export interface ActiveWorkout {
  key: 'active'
  name: string
  routineId?: number
  startedAt: number
  exercises: ExerciseBlock[]
  restEndsAt?: number
  restTotal?: number
}

export interface Exercise {
  id: string
  name: string
  primary: string[]
  secondary: string[]
  equipment: string
  category: string
  level: string
  mechanic: string | null
  force: string | null
  instructions: string[]
  images: string[]
  custom?: boolean
}

export interface BodyWeight {
  id?: number
  date: number
  kg: number
}

export interface Photo {
  id: string
  /** JPEG data URL */
  data: string
}

export interface Setting {
  key: string
  value: unknown
}
