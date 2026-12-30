import { Check, Plus, Search, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { EQUIPMENT, MUSCLES, cap, useAllExercises } from '../lib/exercises'
import { ExerciseThumb } from './ExerciseImage'

interface Props {
  open: boolean
  onClose: () => void
  onPick: (ids: string[]) => void
  single?: boolean
}

export default function ExercisePicker({ open, onClose, onPick, single }: Props) {
  const all = useAllExercises()
  const [q, setQ] = useState('')
  const [muscle, setMuscle] = useState('')
  const [equip, setEquip] = useState('')
  const [sel, setSel] = useState<string[]>([])
  const [showAll, setShowAll] = useState(false)

  const list = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean)
    return all.filter(
      (e) =>
        (showAll || q || !['stretching', 'cardio', 'plyometrics', 'strongman', 'olympic weightlifting'].includes(e.category)) &&
        (!muscle || e.primary.includes(muscle)) &&
        (!equip || e.equipment === equip) &&
        words.every((w) => e.name.toLowerCase().includes(w)),
    )
  }, [all, q, muscle, equip, showAll])

  if (!open) return null
  const toggle = (id: string) => {
    if (single) { onPick([id]); reset(); return }
    setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))
  }
  const reset = () => { setSel([]); setQ('') }

  return (
    <div className="fixed inset-0 z-50 bg-bg flex flex-col">
      <div className="pt-safe px-4 bg-bg">
        <div className="flex items-center justify-between h-14">
          <button className="text-accent2 font-medium" onClick={() => { reset(); onClose() }}>Cancel</button>
          <div className="font-semibold">Add Exercise</div>
          <span className="w-12" />
        </div>
        <div className="relative">
          <Search size={18} className="absolute left-3 top-3 text-muted" />
          <input className="field pl-10" placeholder="Search exercise" value={q} onChange={(e) => setQ(e.target.value)} />
          {q && <button className="absolute right-3 top-3 text-muted" onClick={() => setQ('')}><X size={18} /></button>}
        </div>
        <div className="flex gap-2 mt-3 pb-3">
          <select className="field py-2 text-sm" value={equip} onChange={(e) => setEquip(e.target.value)}>
            <option value="">All Equipment</option>
            {EQUIPMENT.map((x) => <option key={x} value={x}>{cap(x)}</option>)}
          </select>
          <select className="field py-2 text-sm" value={muscle} onChange={(e) => setMuscle(e.target.value)}>
            <option value="">All Muscles</option>
            {MUSCLES.map((x) => <option key={x} value={x}>{cap(x)}</option>)}
          </select>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto px-4 pb-32">
        <div className="text-xs text-muted py-2 flex justify-between">
          <span>{list.length} exercises</span>
          <button className="text-accent2" onClick={() => setShowAll((s) => !s)}>{showAll ? 'Strength only' : 'Show stretching & cardio'}</button>
        </div>
        {list.slice(0, 300).map((e) => {
          const on = sel.includes(e.id)
          return (
            <button key={e.id} onClick={() => toggle(e.id)} className="w-full flex items-center gap-3 py-2.5 border-b border-line/60 text-left">
              <div className={`w-1 self-stretch rounded-full ${on ? 'bg-accent' : 'bg-transparent'}`} />
              <ExerciseThumb ex={e} size={46} />
              <div className="flex-1 min-w-0">
                <div className="font-medium truncate">{e.name}</div>
                <div className="text-sm text-muted truncate">{cap(e.primary.join(', '))} · {cap(e.equipment)}</div>
              </div>
              {on && <Check size={20} className="text-accent" />}
            </button>
          )
        })}
        {list.length > 300 && <div className="text-center text-muted text-sm py-4">Ketik untuk mencari lebih spesifik…</div>}
      </div>
      {!single && sel.length > 0 && (
        <div className="fixed bottom-0 inset-x-0 p-4 pb-safe bg-gradient-to-t from-bg via-bg to-transparent">
          <button className="btn-primary w-full flex items-center justify-center gap-2 mb-2" onClick={() => { onPick(sel); reset() }}>
            <Plus size={18} /> Add {sel.length} exercise{sel.length > 1 ? 's' : ''}
          </button>
        </div>
      )}
    </div>
  )
}
