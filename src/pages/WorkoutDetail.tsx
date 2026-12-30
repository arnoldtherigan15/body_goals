import { useLiveQuery } from 'dexie-react-hooks'
import { PartyPopper, Trash2 } from 'lucide-react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import BodyMap from '../components/BodyMap'
import { ExerciseThumb } from '../components/ExerciseImage'
import { Header, Page, Stat } from '../components/ui'
import { useActive } from '../lib/active'
import { db } from '../lib/db'
import { DB_TO_MAP, useExerciseMap } from '../lib/exercises'
import { fmtDate, fmtDuration, fmtKg, workoutSets, workoutVolume } from '../lib/stats'

export default function WorkoutDetail() {
  const { id } = useParams()
  const [sp] = useSearchParams()
  const w = useLiveQuery(() => db.workouts.get(Number(id)), [id])
  const count = useLiveQuery(() => db.workouts.count(), [])
  const getEx = useExerciseMap()
  const nav = useNavigate()
  const { start } = useActive()
  if (!w) return <Header title="Workout" />

  const highlight: Record<string, number> = {}
  for (const b of w.exercises) {
    const ex = getEx(b.exerciseId)
    for (const m of ex?.primary ?? []) for (const k of DB_TO_MAP[m] ?? []) highlight[k] = Math.min(3, (highlight[k] ?? 0) + b.sets.length)
  }

  return (
    <div>
      <Header
        title="Workout Detail"
        onBack={sp.get('new') ? () => nav('/', { replace: true }) : undefined}
        right={<button className="icon-btn" onClick={async () => { if (confirm('Hapus workout ini dari history?')) { await db.workouts.delete(w.id!); nav(-1) } }}><Trash2 size={18} /></button>}
      />
      <Page>
        {sp.get('new') && (
          <div className="card p-4 mb-4 bg-gradient-to-br from-accent/30 to-card text-center">
            <PartyPopper className="mx-auto text-gold" size={32} />
            <div className="font-bold text-lg mt-1">Great job! Workout #{count}</div>
            <div className="text-sm text-muted">Satu langkah lebih dekat ke body goals 2027 🔥</div>
          </div>
        )}
        <h1 className="text-2xl font-bold">{w.name}</h1>
        <div className="text-muted text-sm">{fmtDate(w.startedAt)} · {new Date(w.startedAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</div>
        {w.notes && <div className="mt-2">{w.notes}</div>}
        <div className="grid grid-cols-3 gap-2 mt-4">
          <Stat label="Duration" value={fmtDuration((w.endedAt - w.startedAt) / 1000)} />
          <Stat label="Volume" value={fmtKg(workoutVolume(w))} />
          <Stat label="Sets" value={workoutSets(w)} />
        </div>
        <div className="card p-3 mt-4"><BodyMap highlight={highlight} colors={['var(--color-map1)', 'var(--color-map2)', 'var(--color-map3)']} bothSides height={200} /></div>

        {w.exercises.map((b, i) => {
          const ex = getEx(b.exerciseId)
          return (
            <div key={i} className="mt-5">
              <Link to={`/exercise/${encodeURIComponent(b.exerciseId)}`} className="flex items-center gap-3 mb-2">
                <ExerciseThumb ex={ex} size={40} />
                <div className="font-semibold text-accent2">{ex?.name ?? b.exerciseId}</div>
              </Link>
              {b.notes && <div className="text-sm text-muted mb-1">{b.notes}</div>}
              {b.sets.map((s, j) => (
                <div key={j} className={`flex justify-between px-3 py-1.5 rounded ${j % 2 ? 'bg-card/70' : ''}`}>
                  <span className="text-muted">{s.type === 'warmup' ? 'W' : s.type === 'drop' ? 'D' : s.type === 'failure' ? 'F' : `Set ${j + 1}`}</span>
                  <span className="font-medium">{s.kg ?? 0} kg × {s.reps}</span>
                </div>
              ))}
            </div>
          )
        })}

        <button
          className="btn-secondary w-full mt-6"
          onClick={async () => { if (await start({ name: w.name, exercises: w.exercises, routineId: w.routineId })) nav('/active') }}
        >
          Repeat this workout
        </button>
      </Page>
    </div>
  )
}
