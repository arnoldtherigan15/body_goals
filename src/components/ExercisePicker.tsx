import { Check, PersonStanding, Plus, Search, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { DB_TO_MAP, EQUIPMENT, MAP_TO_DB, MUSCLE_LABEL, cap, useAllExercises } from '../lib/exercises'
import { machineOf, useGym } from '../lib/gym'
import type { Exercise } from '../types'
import { ExerciseAnimation, ExercisePhoto } from './ExerciseImage'
import { PhotoButton } from '../lib/photos'
import BodyMap from './BodyMap'
import GymToggle from './GymToggle'
import { Sheet } from './ui'

interface Props {
  open: boolean
  onClose: () => void
  onPick: (ids: string[]) => void
  single?: boolean
}

export default function ExercisePicker({ open, onClose, onPick, single }: Props) {
  const all = useAllExercises()
  const [q, setQ] = useState('')
  const [muscle, setMuscle] = useState('') // body map part, e.g. 'upper-back'
  const [mapOpen, setMapOpen] = useState(true)
  const [equip, setEquip] = useState('')
  const [sel, setSel] = useState<string[]>([])
  const [showAll, setShowAll] = useState(false)

  const [preview, setPreview] = useState<Exercise | null>(null)
  const [showMissing, setShowMissing] = useState(false)
  const { missing } = useGym()

  const matches = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean)
    return all.filter(
      (e) =>
        (showAll || q || !['stretching', 'cardio', 'plyometrics', 'strongman', 'olympic weightlifting'].includes(e.category)) &&
        (!muscle || e.primary.some((m) => MAP_TO_DB[muscle].includes(m))) &&
        (!equip || e.equipment === equip) &&
        words.every((w) => e.name.toLowerCase().includes(w)),
    )
  }, [all, q, muscle, equip, showAll])

  const hidden = matches.filter(missing).length
  const list = showMissing ? matches : matches.filter((e) => !missing(e))
  const machine = machineOf(preview ?? undefined)
  const highlight = muscle ? Object.fromEntries(MAP_TO_DB[muscle].flatMap((m) => DB_TO_MAP[m] ?? []).map((k) => [k, 1])) : {}

  if (!open) return null
  const toggle = (id: string) => {
    if (single) { onPick([id]); reset(); return }
    setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))
  }
  const reset = () => { setSel([]); setQ(''); setPreview(null); setMuscle(''); setMapOpen(true) }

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
          <button className="field py-2 flex items-center justify-between gap-2 text-left" aria-expanded={mapOpen} onClick={() => setMapOpen((x) => !x)}>
            <span className="truncate">{muscle ? MUSCLE_LABEL[muscle] : 'Pilih otot'}</span>
            <PersonStanding size={18} className="shrink-0 text-accent2" />
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto px-4 pb-32">
        {mapOpen && !q && (
          <div className="card p-4 mb-2">
            <div className="font-semibold text-center mb-3">Mau latih otot apa? Tap di gambar 👇</div>
            <BodyMap
              bothSides
              height={270}
              highlight={highlight}
              onSelect={(m) => { if (m in MAP_TO_DB) { setMuscle(m); setMapOpen(false) } }}
            />
            <div className="grid grid-cols-2 text-center text-xs text-muted mt-2"><span>Depan</span><span>Belakang</span></div>
          </div>
        )}
        {muscle && (
          <button className="chip chip-on inline-flex items-center gap-1.5 mb-1" onClick={() => { setMuscle(''); setMapOpen(true) }}>
            {MUSCLE_LABEL[muscle]} <X size={14} />
          </button>
        )}
        <div className="text-xs text-muted py-2 flex justify-between">
          <span>{list.length} exercises</span>
          <button className="text-accent2" onClick={() => setShowAll((s) => !s)}>{showAll ? 'Strength only' : 'Show stretching & cardio'}</button>
        </div>
        {hidden > 0 && (
          <button className="w-full text-left text-xs text-muted pb-3" onClick={() => setShowMissing((x) => !x)}>
            {hidden} gerakan nggak ada mesinnya di gym kamu · <span className="text-accent2">{showMissing ? 'Sembunyikan' : 'Tampilkan'}</span>
          </button>
        )}
        <div className="grid grid-cols-2 gap-3">
          {list.slice(0, 300).map((e) => {
            const on = sel.includes(e.id)
            return (
              <div key={e.id} className={`relative card overflow-hidden ${on ? 'ring-2 ring-accent' : ''}`}>
                <button onClick={() => setPreview(e)} className="w-full text-left active:opacity-70">
                  <ExercisePhoto ex={e} />
                  <div className="p-2.5">
                    <div className="font-medium text-sm leading-tight line-clamp-2">{e.name}</div>
                    <div className="text-xs text-muted truncate mt-0.5">{cap(e.primary.join(', '))} · {cap(e.equipment)}</div>
                    {missing(e) && <div className="text-xs text-warn mt-0.5">Nggak ada di gym kamu</div>}
                  </div>
                </button>
                <button
                  aria-label={`${on ? 'Unselect' : 'Select'} ${e.name}`}
                  onClick={() => toggle(e.id)}
                  className={`absolute top-2 right-2 w-10 h-10 rounded-full flex items-center justify-center text-white shadow ${on ? 'bg-accent' : 'bg-black/60'}`}
                >
                  {on ? <Check size={20} strokeWidth={3} /> : <Plus size={20} />}
                </button>
              </div>
            )
          })}
        </div>
        {list.length > 300 && <div className="text-center text-muted text-sm py-4">Ketik untuk mencari lebih spesifik…</div>}
      </div>
      {!single && sel.length > 0 && (
        <div className="fixed bottom-0 inset-x-0 p-4 pb-safe bg-gradient-to-t from-bg via-bg to-transparent">
          <button className="btn-primary w-full flex items-center justify-center gap-2 mb-2" onClick={() => { onPick(sel); reset() }}>
            <Plus size={18} /> Add {sel.length} exercise{sel.length > 1 ? 's' : ''}
          </button>
        </div>
      )}
      <Sheet open={!!preview} onClose={() => setPreview(null)} title={preview?.name}>
        {preview && (
          <>
            <ExerciseAnimation key={preview.id} ex={preview} className="rounded-xl" />
            <div className="text-sm text-muted mt-3">{cap(preview.primary.join(', '))} · {cap(preview.equipment)} · {cap(preview.level)}</div>
            <PhotoButton id={preview.id} className="mt-3" />
            {machine && (
              <div className="mt-4">
                <div className="font-semibold">Mesin: {machine.name}</div>
                <div className="text-sm text-muted mb-2">{machine.look} Ada di gym kamu?</div>
                <GymToggle machine={machine} />
              </div>
            )}
            <button className="btn-primary w-full mt-4" onClick={() => { toggle(preview.id); setPreview(null) }}>
              {single ? 'Pakai gerakan ini' : sel.includes(preview.id) ? 'Batal pilih' : 'Pilih gerakan ini'}
            </button>
          </>
        )}
      </Sheet>
    </div>
  )
}
