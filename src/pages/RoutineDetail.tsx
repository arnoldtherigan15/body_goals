import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { RangeSelect, TrendChart, rangeStart, type Range } from '../components/Charts'
import { ExerciseThumb } from '../components/ExerciseImage'
import { setNumbers } from '../components/SetRow'
import { RoutineDays } from '../components/WeekPlan'
import { Header, Page, Segmented } from '../components/ui'
import { useActive } from '../lib/active'
import { db } from '../lib/db'
import { useExerciseMap } from '../lib/exercises'
import { SLOT_COLOR, slotLabel, weekSlots } from '../lib/schedule'
import { fmtClock, workoutReps, workoutVolume } from '../lib/stats'

type Metric = 'volume' | 'reps' | 'duration'

export default function RoutineDetail() {
  const { id } = useParams()
  const rid = Number(id)
  const routine = useLiveQuery(() => db.routines.get(rid), [rid])
  const workouts = useLiveQuery(() => db.workouts.where('routineId').equals(rid).sortBy('startedAt'), [rid]) ?? []
  const getEx = useExerciseMap()
  const { start } = useActive()
  const nav = useNavigate()
  const [range, setRange] = useState<Range>('3m')
  const [metric, setMetric] = useState<Metric>('volume')

  if (routine === undefined) return <Header title="Routine" />
  if (routine === null) return <Header title="Not found" />

  const from = rangeStart(range)
  const data = workouts
    .filter((w) => w.startedAt >= from)
    .map((w) => ({
      date: w.startedAt,
      value: metric === 'volume' ? workoutVolume(w) : metric === 'reps' ? workoutReps(w) : Math.round((w.endedAt - w.startedAt) / 60000),
    }))

  return (
    <div>
      <Header title="Routine" />
      <Page>
        <h1 className="text-3xl font-bold mt-2">{routine.name}</h1>
        {routine.notes && <div className="text-muted mt-1">{routine.notes}</div>}
        <div className="text-muted mt-1 text-sm">{workouts.length}× completed</div>
        <button className="btn-primary w-full mt-5 text-lg" onClick={async () => { if (await start({ routine })) nav('/active') }}>
          Start Routine
        </button>

        <div className="card p-4 mt-4">
          <div className="font-semibold mb-3">Hari latihan</div>
          <RoutineDays id={rid} days={routine.days} />
          <div className="mt-3 text-sm space-y-0.5">
            {weekSlots([routine], workouts).map((s, i) => <div key={i} className={SLOT_COLOR[s.status]}>Minggu ini: {slotLabel(s)}</div>)}
          </div>
        </div>

        <div className="flex justify-end mt-6 mb-2"><RangeSelect value={range} onChange={setRange} /></div>
        <TrendChart data={data} unit={metric === 'volume' ? 'kg' : metric === 'reps' ? 'reps' : 'min'} type="bar" />
        <div className="mt-3">
          <Segmented value={metric} onChange={setMetric} options={[{ value: 'volume', label: 'Volume' }, { value: 'reps', label: 'Reps' }, { value: 'duration', label: 'Duration' }]} />
        </div>

        <div className="flex items-center justify-between mt-7 mb-2">
          <h2 className="text-xl font-bold">Exercises</h2>
          <Link to={`/routine/${rid}/edit`} className="text-accent2 font-medium">Edit Routine</Link>
        </div>
        {routine.exercises.map((b, i) => {
          const ex = getEx(b.exerciseId)
          const nums = setNumbers(b.sets)
          return (
            <div key={i} className="py-3">
              <Link to={`/exercise/${encodeURIComponent(b.exerciseId)}`} className="flex items-center gap-3 mb-2">
                <ExerciseThumb ex={ex} size={48} />
                <div className="font-semibold text-accent2 text-lg leading-tight">{ex?.name ?? b.exerciseId}</div>
              </Link>
              {b.notes && <div className="text-sm text-muted mb-1">{b.notes}</div>}
              <div className="text-xs text-muted mb-1">Rest: {b.restSec ? fmtClock(b.restSec) : 'off'}</div>
              <div className="grid grid-cols-3 text-xs text-muted uppercase px-3 py-1"><div>Set</div><div>Kg</div><div>Reps</div></div>
              {b.sets.map((s, j) => (
                <div key={j} className={`grid grid-cols-3 px-3 py-2 font-medium ${j % 2 ? 'bg-card/70' : ''}`}>
                  <div className={s.type === 'warmup' ? 'text-warn' : s.type === 'drop' ? 'text-accent2' : s.type === 'failure' ? 'text-bad' : ''}>
                    {s.type === 'warmup' ? 'W' : s.type === 'drop' ? 'D' : s.type === 'failure' ? 'F' : nums[j]}
                  </div>
                  <div>{s.kg ?? '–'}</div>
                  <div>{s.reps ?? '–'}</div>
                </div>
              ))}
            </div>
          )
        })}
      </Page>
    </div>
  )
}
