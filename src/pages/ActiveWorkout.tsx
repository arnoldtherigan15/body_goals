import { useLiveQuery } from 'dexie-react-hooks'
import { ChevronDown, Plus, Timer, Trophy } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ExerciseBlockCard from '../components/ExerciseBlockCard'
import ExercisePicker from '../components/ExercisePicker'
import { Sheet, Stat } from '../components/ui'
import { isAssisted } from '../data/extras'
import { restDoneAlert, useActive } from '../lib/active'
import { db } from '../lib/db'
import { useExerciseMap } from '../lib/exercises'
import { exerciseHistory, fmtClock, fmtDuration, fmtKg, oneRepMax, recommendNext, workoutSets, workoutVolume } from '../lib/stats'
import type { ExerciseBlock, Workout } from '../types'

export default function ActiveWorkoutPage() {
  const { active, loaded, update, clear } = useActive()
  const nav = useNavigate()
  const getEx = useExerciseMap()
  const workouts = useLiveQuery(() => db.workouts.orderBy('startedAt').toArray(), []) ?? []
  const routine = useLiveQuery(() => (active?.routineId ? db.routines.get(active.routineId) : undefined), [active?.routineId])
  const [picker, setPicker] = useState<null | { replace?: number }>(null)
  const [finishing, setFinishing] = useState(false)
  const [now, setNow] = useState(Date.now())

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])

  // rest timer end alert
  const alerted = useRef<number | undefined>(undefined)
  useEffect(() => {
    if (active?.restEndsAt && now >= active.restEndsAt && alerted.current !== active.restEndsAt) {
      alerted.current = active.restEndsAt
      restDoneAlert()
      update((a) => ({ ...a, restEndsAt: undefined, restTotal: undefined }))
    }
  }, [now, active?.restEndsAt, update])

  const history = useMemo(() => {
    const m = new Map<string, ReturnType<typeof exerciseHistory>>()
    for (const b of active?.exercises ?? []) if (!m.has(b.exerciseId)) m.set(b.exerciseId, exerciseHistory(workouts, b.exerciseId))
    return m
  }, [workouts, active?.exercises])

  useEffect(() => {
    if (loaded && !active) nav('/workout', { replace: true })
  }, [loaded, active, nav])
  if (!active) return null

  const setBlocks = (fn: (b: ExerciseBlock[]) => ExerciseBlock[]) => update((a) => ({ ...a, exercises: fn(a.exercises) }))
  const restLeft = active.restEndsAt ? Math.max(0, Math.ceil((active.restEndsAt - now) / 1000)) : 0

  const onPick = (ids: string[]) => {
    if (picker?.replace !== undefined) {
      const i = picker.replace
      setBlocks((bs) => bs.map((b, j) => (j === i ? { ...b, exerciseId: ids[0] } : b)))
    } else {
      setBlocks((bs) => [
        ...bs,
        ...ids.map((eid) => {
          const last = exerciseHistory(workouts, eid).at(-1)
          const ex = getEx(eid)
          return {
            exerciseId: eid,
            restSec: ex?.mechanic === 'compound' ? 120 : 90,
            sets: last
              ? last.sets.map((s) => ({ kg: s.kg, reps: s.reps, type: s.type, done: false }))
              : Array.from({ length: 3 }, () => ({ kg: null, reps: null, type: 'normal' as const, done: false })),
          }
        }),
      ])
    }
    setPicker(null)
  }

  return (
    <div className="pb-48">
      <div className="sticky top-0 z-30 bg-bg/95 backdrop-blur pt-safe border-b border-line">
        <div className="flex items-center justify-between px-4 h-14">
          <button className="icon-btn" onClick={() => nav(-1)} aria-label="Minimize"><ChevronDown size={22} /></button>
          <div className="font-semibold">Log Workout</div>
          <button className="bg-accent px-4 py-1.5 rounded-lg font-semibold text-sm" onClick={() => setFinishing(true)}>Finish</button>
        </div>
        <div className="grid grid-cols-3 px-4 pb-3 gap-2">
          <Stat label="Duration" value={fmtClock((now - active.startedAt) / 1000)} accent />
          <Stat label="Volume" value={fmtKg(workoutVolume({ exercises: active.exercises.map((b) => ({ ...b, sets: b.sets.filter((s) => s.done) })) }))} />
          <Stat label="Sets" value={active.exercises.reduce((t, b) => t + b.sets.filter((s) => s.done).length, 0)} />
        </div>
      </div>

      <div className="px-4">
        <input
          className="w-full bg-transparent text-xl! font-bold outline-none mt-3"
          value={active.name}
          onChange={(e) => update((a) => ({ ...a, name: e.target.value }))}
        />
        {active.exercises.length === 0 && (
          <div className="text-center text-muted py-14">
            <div className="text-lg font-semibold text-ink mb-1">Get started</div>
            Add an exercise to start your workout
          </div>
        )}
        <div className="divide-y divide-line">
          {active.exercises.map((b, i) => {
            const hist = history.get(b.exerciseId) ?? []
            const last = hist.at(-1)
            const tmplReps = routine?.exercises.find((x) => x.exerciseId === b.exerciseId)?.sets.map((s) => s.reps ?? 0)
            const target = tmplReps?.length ? Math.max(...tmplReps) : 12
            return (
              <ExerciseBlockCard
                key={`${b.exerciseId}-${i}`}
                live
                block={b}
                previous={last?.sets}
                hint={recommendNext(last, Math.max(target, 8), 2.5, isAssisted(b.exerciseId))}
                onChange={(nb) => setBlocks((bs) => bs.map((x, j) => (j === i ? nb : x)))}
                onRemove={() => setBlocks((bs) => bs.filter((_, j) => j !== i))}
                onMove={(d) => setBlocks((bs) => { const a = [...bs]; const t = i + d; if (t < 0 || t >= a.length) return a; [a[i], a[t]] = [a[t], a[i]]; return a })}
                onReplace={() => setPicker({ replace: i })}
                onSetDone={() => {
                  if (b.restSec > 0) update((a) => ({ ...a, restEndsAt: Date.now() + b.restSec * 1000, restTotal: b.restSec }))
                }}
              />
            )
          })}
        </div>
        <button className="btn-primary w-full mt-4 flex items-center justify-center gap-2" onClick={() => setPicker({})}>
          <Plus size={18} /> Add Exercise
        </button>
        <button
          className="w-full mt-3 py-3 rounded-xl bg-bad/15 text-bad font-semibold"
          onClick={async () => { if (confirm('Buang workout ini? Data set yang sudah dicatat akan hilang.')) { await clear(); nav('/workout', { replace: true }) } }}
        >
          Discard Workout
        </button>
      </div>

      {restLeft > 0 && (
        <div className="fixed bottom-0 inset-x-0 z-40 pb-safe">
          <div className="max-w-lg mx-auto m-3 card bg-card2 p-3 shadow-2xl border border-edge">
            <div className="h-1.5 bg-line rounded-full overflow-hidden mb-3">
              <div className="h-full bg-accent transition-all duration-1000 ease-linear" style={{ width: `${(restLeft / (active.restTotal || 1)) * 100}%` }} />
            </div>
            <div className="flex items-center justify-between gap-2">
              <button className="btn-secondary py-2 px-4" onClick={() => update((a) => ({ ...a, restEndsAt: (a.restEndsAt ?? Date.now()) - 15000 }))}>−15</button>
              <div className="flex items-center gap-2 font-mono text-2xl font-bold"><Timer size={20} className="text-accent2" />{fmtClock(restLeft)}</div>
              <button className="btn-secondary py-2 px-4" onClick={() => update((a) => ({ ...a, restEndsAt: (a.restEndsAt ?? Date.now()) + 15000, restTotal: (a.restTotal ?? 0) + 15 }))}>+15</button>
              <button className="btn-primary py-2 px-4" onClick={() => update((a) => ({ ...a, restEndsAt: undefined, restTotal: undefined }))}>Skip</button>
            </div>
          </div>
        </div>
      )}

      <ExercisePicker open={!!picker} single={picker?.replace !== undefined} onClose={() => setPicker(null)} onPick={onPick} />
      <FinishSheet open={finishing} onClose={() => setFinishing(false)} workouts={workouts} />
    </div>
  )
}

function FinishSheet({ open, onClose, workouts }: { open: boolean; onClose: () => void; workouts: Workout[] }) {
  const { active, clear } = useActive()
  const nav = useNavigate()
  const getEx = useExerciseMap()
  const [notes, setNotes] = useState('')
  if (!active) return null

  const doneExercises = active.exercises
    .map((b) => ({ ...b, sets: b.sets.filter((s) => s.done && (s.reps ?? 0) > 0) }))
    .filter((b) => b.sets.length)
  const draft = { exercises: doneExercises }
  const durationSec = (Date.now() - active.startedAt) / 1000

  // personal records vs history
  const prs: string[] = []
  for (const b of doneExercises) {
    const hist = exerciseHistory(workouts, b.exerciseId)
    if (!hist.length) continue
    if (isAssisted(b.exerciseId)) {
      const work = b.sets.filter((s) => s.type !== 'warmup')
      const help = Math.min(...work.map((s) => s.kg ?? 0))
      if (work.length && help < Math.min(...hist.map((h) => h.heaviest))) prs.push(`${getEx(b.exerciseId)?.name}: bantuan tinggal ${help} kg`)
      continue
    }
    const prevHeaviest = Math.max(...hist.map((h) => h.heaviest))
    const prev1rm = Math.max(...hist.map((h) => h.best1rm))
    const heaviest = Math.max(...b.sets.map((s) => s.kg ?? 0))
    const best1rm = Math.max(...b.sets.map((s) => oneRepMax(s.kg ?? 0, s.reps ?? 0)))
    const name = getEx(b.exerciseId)?.name ?? b.exerciseId
    if (heaviest > prevHeaviest) prs.push(`${name}: Heaviest ${heaviest} kg`)
    else if (best1rm > prev1rm + 0.01) prs.push(`${name}: Best 1RM ${best1rm.toFixed(1)} kg`)
  }

  const save = async () => {
    if (!doneExercises.length) {
      if (!confirm('Belum ada set yang dicentang ✓. Simpan workout kosong?')) return
    }
    const w: Workout = {
      name: active.name,
      routineId: active.routineId,
      startedAt: active.startedAt,
      endedAt: Date.now(),
      exercises: doneExercises.map((b) => ({ ...b, sets: b.sets.map(({ done: _d, ...s }) => (void _d, s)) })),
      notes: notes || undefined,
    }
    const id = await db.workouts.add(w)
    if (active.routineId && doneExercises.length) {
      const r = await db.routines.get(active.routineId)
      if (r && confirm(`Update routine "${r.name}" dengan beban & reps terbaru?`)) {
        await db.routines.update(r.id!, {
          updatedAt: Date.now(),
          exercises: active.exercises.map((b) => ({ ...b, sets: b.sets.map(({ done: _d, ...s }) => (void _d, s)) })),
        })
      }
    }
    await clear()
    nav(`/history/${id}?new=1`, { replace: true })
  }

  return (
    <Sheet open={open} onClose={onClose} title="Finish workout?">
      <div className="grid grid-cols-3 gap-2 mb-4">
        <Stat label="Duration" value={fmtDuration(durationSec)} />
        <Stat label="Volume" value={fmtKg(workoutVolume(draft))} />
        <Stat label="Sets" value={workoutSets(draft)} />
      </div>
      {prs.length > 0 && (
        <div className="bg-gold/10 border border-gold/30 rounded-xl p-3 mb-4">
          <div className="flex items-center gap-2 font-semibold text-gold mb-1"><Trophy size={18} /> New Personal Records!</div>
          {prs.map((p) => <div key={p} className="text-sm">{p}</div>)}
        </div>
      )}
      <textarea className="field mb-4" rows={2} placeholder="How did it go? (notes)" value={notes} onChange={(e) => setNotes(e.target.value)} />
      <button className="btn-primary w-full" onClick={save}>Save Workout</button>
      <button className="w-full py-3 mt-2 text-muted" onClick={onClose}>Resume</button>
    </Sheet>
  )
}
