import { useLiveQuery } from 'dexie-react-hooks'
import { Dumbbell, Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import ExerciseBlockCard from '../components/ExerciseBlockCard'
import ExercisePicker from '../components/ExercisePicker'
import { Header, Page } from '../components/ui'
import { db } from '../lib/db'
import { useExerciseMap } from '../lib/exercises'
import type { ExerciseBlock } from '../types'

export default function RoutineEditor() {
  const { id } = useParams()
  const nav = useNavigate()
  const existing = useLiveQuery(() => (id ? db.routines.get(Number(id)) : undefined), [id])
  const getEx = useExerciseMap()
  const [name, setName] = useState('')
  const [notes, setNotes] = useState('')
  const [blocks, setBlocks] = useState<ExerciseBlock[]>([])
  const [picker, setPicker] = useState<null | { replace?: number }>(null)
  const [init, setInit] = useState(!id)

  useEffect(() => {
    if (existing && !init) {
      setName(existing.name); setNotes(existing.notes ?? ''); setBlocks(existing.exercises); setInit(true)
    }
  }, [existing, init])

  const save = async () => {
    const data = { name: name.trim() || 'My Routine', notes, exercises: blocks.map((b) => ({ ...b, sets: b.sets.map(({ done: _d, ...s }) => (void _d, s)) })), updatedAt: Date.now() }
    if (id) { await db.routines.update(Number(id), data); nav(-1) }
    else { const nid = await db.routines.add({ ...data, createdAt: Date.now() }); nav(`/routine/${nid}`, { replace: true }) }
  }

  const onPick = (ids: string[]) => {
    if (picker?.replace !== undefined) {
      const i = picker.replace
      setBlocks((bs) => bs.map((b, j) => (j === i ? { ...b, exerciseId: ids[0] } : b)))
    } else {
      setBlocks((bs) => [
        ...bs,
        ...ids.map((eid) => {
          const ex = getEx(eid)
          return {
            exerciseId: eid,
            restSec: ex?.mechanic === 'compound' ? 120 : 90,
            sets: Array.from({ length: 3 }, () => ({ kg: null, reps: 10, type: 'normal' as const })),
          }
        }),
      ])
    }
    setPicker(null)
  }

  return (
    <div>
      <Header
        title={id ? 'Edit Routine' : 'Create Routine'}
        right={<button className="bg-accent px-4 py-1.5 rounded-lg font-semibold text-sm" onClick={save}>Save</button>}
      />
      <Page>
        <input className="w-full bg-transparent text-2xl! font-bold outline-none placeholder:text-muted/60 mt-2" placeholder="Routine title" value={name} onChange={(e) => setName(e.target.value)} autoFocus={!id} />
        <textarea className="w-full bg-transparent text-muted outline-none mt-2 resize-none" rows={1} placeholder="Notes (optional)" value={notes} onChange={(e) => setNotes(e.target.value)} />

        {blocks.length === 0 && (
          <div className="flex flex-col items-center text-muted py-12 gap-2">
            <Dumbbell size={40} />
            <div>Get started by adding an exercise to your routine.</div>
          </div>
        )}
        <div className="divide-y divide-line">
          {blocks.map((b, i) => (
            <ExerciseBlockCard
              key={`${b.exerciseId}-${i}`}
              block={b}
              onChange={(nb) => setBlocks((bs) => bs.map((x, j) => (j === i ? nb : x)))}
              onRemove={() => setBlocks((bs) => bs.filter((_, j) => j !== i))}
              onMove={(d) => setBlocks((bs) => { const a = [...bs]; const t = i + d; if (t < 0 || t >= a.length) return a; [a[i], a[t]] = [a[t], a[i]]; return a })}
              onReplace={() => setPicker({ replace: i })}
            />
          ))}
        </div>
        <button className="btn-primary w-full mt-4 flex items-center justify-center gap-2" onClick={() => setPicker({})}>
          <Plus size={18} /> Add exercise
        </button>
      </Page>
      <ExercisePicker open={!!picker} single={picker?.replace !== undefined} onClose={() => setPicker(null)} onPick={onPick} />
    </div>
  )
}
