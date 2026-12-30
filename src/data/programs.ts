import type { ExerciseBlock } from '../types'

export interface ProgramRoutine { name: string; days: number[]; exercises: ExerciseBlock[] }
export interface Program {
  id: string
  name: string
  level: string
  daysPerWeek: string
  goal: string
  recommended?: boolean
  description: string
  schedule: string
  routines: ProgramRoutine[]
}

/** [exerciseId, sets, reps, restSec, kg?] */
type Row = [string, number, number, number?, number?]
const ex = (rows: Row[]): ExerciseBlock[] =>
  rows.map(([exerciseId, sets, reps, restSec = 90, kg = null]) => ({
    exerciseId,
    restSec,
    sets: Array.from({ length: sets }, () => ({ kg, reps, type: 'normal' as const })),
  }))

export const PROGRAMS: Program[] = [
  {
    id: 'fullbody-ab',
    name: 'Full Body A/B',
    level: 'Beginner',
    daysPerWeek: '3x / week',
    goal: 'Muscle + strength',
    recommended: true,
    description:
      'Paling cocok buat pemula. Tiap otot dilatih 3x seminggu, jadi teknik cepat jago dan otot cepat tumbuh. Selang-seling A dan B.',
    schedule: 'Sen: A · Rab: B · Jum: A → minggu depan B · A · B',
    routines: [
      {
        name: 'Full Body A',
        days: [0, 4],
        exercises: ex([
          ['Leg_Press', 3, 10, 120],
          ['Dumbbell_Bench_Press', 3, 10, 120],
          ['Wide-Grip_Lat_Pulldown', 3, 10, 90],
          ['Dumbbell_Shoulder_Press', 3, 10, 90],
          ['Lying_Leg_Curls', 3, 12, 60],
          ['Plank', 3, 1, 60],
        ]),
      },
      {
        name: 'Full Body B',
        days: [2],
        exercises: ex([
          ['Goblet_Squat', 3, 10, 120],
          ['Incline_Dumbbell_Press', 3, 10, 120],
          ['Seated_Cable_Rows', 3, 10, 90],
          ['Romanian_Deadlift', 3, 10, 120],
          ['Side_Lateral_Raise', 3, 12, 60],
          ['Cable_Crunch', 3, 12, 60],
        ]),
      },
    ],
  },
  {
    id: 'upper-lower',
    name: 'Upper / Lower',
    level: 'Beginner → Intermediate',
    daysPerWeek: '4x / week',
    goal: 'Hypertrophy',
    description:
      'Naik level setelah 2–3 bulan full body. Tiap otot 2x seminggu dengan volume lebih banyak.',
    schedule: 'Sen: Upper A · Sel: Lower A · Kam: Upper B · Jum: Lower B',
    routines: [
      {
        name: 'Upper A',
        days: [0],
        exercises: ex([
          ['Barbell_Bench_Press_-_Medium_Grip', 3, 8, 150],
          ['Bent_Over_Barbell_Row', 3, 8, 120],
          ['Dumbbell_Shoulder_Press', 3, 10, 90],
          ['Wide-Grip_Lat_Pulldown', 3, 10, 90],
          ['Triceps_Pushdown', 3, 12, 60],
          ['Dumbbell_Bicep_Curl', 3, 12, 60],
        ]),
      },
      {
        name: 'Lower A',
        days: [1],
        exercises: ex([
          ['Barbell_Squat', 3, 8, 150],
          ['Romanian_Deadlift', 3, 10, 120],
          ['Leg_Extensions', 3, 12, 60],
          ['Lying_Leg_Curls', 3, 12, 60],
          ['Standing_Calf_Raises', 4, 12, 60],
          ['Cable_Crunch', 3, 12, 60],
        ]),
      },
      {
        name: 'Upper B',
        days: [3],
        exercises: ex([
          ['Incline_Dumbbell_Press', 3, 10, 120],
          ['Seated_Cable_Rows', 3, 10, 90],
          ['Machine_Shoulder_Military_Press', 3, 10, 90],
          ['Butterfly', 3, 12, 60],
          ['Face_Pull', 3, 15, 60],
          ['Hammer_Curls', 3, 12, 60],
          ['Cable_Rope_Overhead_Triceps_Extension', 3, 12, 60],
        ]),
      },
      {
        name: 'Lower B',
        days: [4],
        exercises: ex([
          ['Leg_Press', 3, 10, 120],
          ['Barbell_Hip_Thrust', 3, 10, 120],
          ['Dumbbell_Lunges', 3, 10, 90],
          ['Seated_Leg_Curl', 3, 12, 60],
          ['Seated_Calf_Raise', 4, 15, 60],
          ['Plank', 3, 1, 60],
        ]),
      },
    ],
  },
  {
    id: 'ppl',
    name: 'Push / Pull / Legs',
    level: 'Intermediate',
    daysPerWeek: '3–6x / week',
    goal: 'Hypertrophy',
    description:
      'Split klasik. 3x seminggu (sekali putaran) atau 6x seminggu (2 putaran) kalau sudah konsisten.',
    schedule: 'Push · Pull · Legs · (Rest) · ulangi',
    routines: [
      {
        name: 'Push',
        days: [0],
        exercises: ex([
          ['Barbell_Bench_Press_-_Medium_Grip', 4, 8, 150],
          ['Incline_Dumbbell_Press', 3, 10, 120],
          ['Dumbbell_Shoulder_Press', 3, 10, 90],
          ['Side_Lateral_Raise', 4, 12, 60],
          ['Triceps_Pushdown', 3, 12, 60],
          ['Cable_Rope_Overhead_Triceps_Extension', 3, 12, 60],
        ]),
      },
      {
        name: 'Pull',
        days: [2],
        exercises: ex([
          ['Wide-Grip_Lat_Pulldown', 4, 10, 120],
          ['Seated_Cable_Rows', 3, 10, 90],
          ['Bent_Over_Two-Dumbbell_Row', 3, 10, 90],
          ['Face_Pull', 3, 15, 60],
          ['Barbell_Curl', 3, 10, 60],
          ['Hammer_Curls', 3, 12, 60],
        ]),
      },
      {
        name: 'Legs',
        days: [4],
        exercises: ex([
          ['Barbell_Squat', 4, 8, 150],
          ['Romanian_Deadlift', 3, 10, 120],
          ['Leg_Press', 3, 12, 120],
          ['Lying_Leg_Curls', 3, 12, 60],
          ['Standing_Calf_Raises', 4, 12, 60],
          ['Cable_Crunch', 3, 15, 60],
        ]),
      },
    ],
  },
  {
    id: 'my-split',
    name: 'My Old Split',
    level: 'Beginner',
    daysPerWeek: '4x / week',
    goal: 'Dari routine lama kamu',
    description:
      'Rekonstruksi 4 routine lama kamu (Chest+Tricep, Bicep+Tricep, Shoulder+Chest, Back+Bicep). Sesuaikan lagi gerakannya via Edit Routine.',
    schedule: 'Bebas – 4 hari / minggu',
    routines: [
      {
        name: 'Chest + Tricep',
        days: [0],
        exercises: ex([
          ['Butterfly', 3, 8, 90, 36],
          ['Dumbbell_Bench_Press', 3, 10, 120],
          ['Incline_Dumbbell_Press', 3, 10, 120],
          ['Triceps_Pushdown', 3, 12, 60],
          ['Cable_Rope_Overhead_Triceps_Extension', 3, 12, 60],
        ]),
      },
      {
        name: 'Bicep + Tricep',
        days: [1],
        exercises: ex([
          ['Incline_Dumbbell_Curl', 3, 10, 60],
          ['Hammer_Curls', 3, 10, 60],
          ['EZ-Bar_Curl', 3, 10, 60],
          ['Triceps_Pushdown_-_Rope_Attachment', 3, 12, 60],
          ['Dips_-_Triceps_Version', 3, 10, 90],
        ]),
      },
      {
        name: 'Shoulder + Chest',
        days: [3],
        exercises: ex([
          ['Side_Lateral_Raise', 3, 12, 60],
          ['Dumbbell_Shoulder_Press', 3, 10, 90],
          ['Machine_Shoulder_Military_Press', 3, 10, 90],
          ['Machine_Bench_Press', 3, 10, 120],
          ['Butterfly', 3, 10, 60],
        ]),
      },
      {
        name: 'Back + Bicep',
        days: [4],
        exercises: ex([
          ['Seated_Cable_Rows', 3, 10, 90],
          ['x_assisted_chin_up', 3, 8, 120],
          ['x_assisted_pull_up', 3, 8, 120],
          ['Wide-Grip_Lat_Pulldown', 3, 10, 90],
          ['Dumbbell_Bicep_Curl', 3, 10, 60],
        ]),
      },
    ],
  },
]
