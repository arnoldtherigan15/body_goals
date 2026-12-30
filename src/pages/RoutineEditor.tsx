import { useLiveQuery } from 'dexie-react-hooks'
import { Dumbbell, Plus } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import ExerciseBlockCard from '../components/ExerciseBlockCard'
import ExercisePicker from '../components/ExercisePicker'
import { Header, Page } from '../components/ui'
import { db } from '../lib/db'
import { useExerciseMap } from '../lib/exercises'
import type { ExerciseBlock } from '../types'

/** Unsaved edits, kept so that opening an exercise (or iOS closing the app) doesn't lose them. */
interface Draft { base: number; name: string; notes: string; blocks: ExerciseBlock[] }
const draftKey = (id?: string) => `bg.draft.${id ?? 'new'}`
function readDraft(id?: string): Draft | null {
  try { return JSON.parse(localStorage.getItem(draftKey(id)) ?? 'null') } catch { return null }
}
function writeDraft(id: string | undefined, d: Draft | null) {
  try {
    if (d) localStorage.setItem(draftKey(id), JSON.stringify(d))
    else localStorage.removeItem(draftKey(id))
  } catch { /* ignore */ }
}

export default function RoutineEditor() {
  const { id } = useParams()
  return <Editor key={id ?? 'new'} id={id} />
}

function Editor({ id }: { id?: string }) {
  const nav = useNavigate()
  const existing = useLiveQuery(() => (id ? db.routines.get(Number(id)) : undefined), [id])
  const getEx = useExerciseMap()
  const [draft] = useState(() => readDraft(id))
  const [name, setName] = useState(draft?.name ?? '')
  const [notes, setNotes] = useState(draft?.notes ?? '')
  const [blocks, setBlocks] = useState<ExerciseBlock[]>(draft?.blocks ?? [])
  const [picker, setPicker] = useState<null | { replace?: number }>(null)
  const [init, setInit] = useState(!id)

  useEffect(() => {
    if (existing && !init) {
      // a draft made before the routine was changed elsewhere (e.g. after a workout) is outdated
      if (draft?.base !== existing.updatedAt) {
        setName(existing.name); setNotes(existing.notes ?? ''); setBlocks(existing.exercises)
      }
      setInit(true)
    }
  }, [existing, init, draft])

  const saved = { name: existing?.name ?? '', notes: existing?.notes ?? '', blocks: existing?.exercises ?? [] }
  const dirty = init && (!id || !!existing) && JSON.stringify({ name, notes, blocks }) !== JSON.stringify(saved)
  const base = existing?.updatedAt ?? 0
  const closed = useRef(false) // saved or discarded: don't write the draft back
  useEffect(() => {
    if (init && !closed.current && (!id || base)) writeDraft(id, dirty ? { base, name, notes, blocks } : null)
  }, [id, init, dirty, base, name, notes, blocks])

  const close = () => {
    if (dirty && !confirm('Perubahan belum disimpan. Buang perubahan?')) return
    closed.current = true
    writeDraft(id, null)
    nav(-1)
  }

  const save = async () => {
    closed.current = true
    writeDraft(id, null)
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
        onBack={close}
        right={<button className="bg-accent px-4 py-1.5 rounded-lg font-semibold text-sm" onClick={save}>Save</button>}
      />
      <Page>
        {dirty && <div className="text-sm text-warn mt-1">Belum disimpan. Tap Save kalau sudah selesai.</div>}
        <input className="w-full bg-transparent text-2xl! font-bold outline-none placeholder:text-muted/60 mt-2" placeholder="Routine title" value={name} onChange={(e) => setName(e.target.value)} autoFocus={!id && !draft} />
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
