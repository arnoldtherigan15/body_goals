import { Plus, Search, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import BodyMap from '../components/BodyMap'
import { ExercisePhoto } from '../components/ExerciseImage'
import { Page, Segmented } from '../components/ui'
import { DB_TO_MAP, EQUIPMENT, MAP_TO_DB, MUSCLES, MUSCLE_LABEL, cap, useAllExercises } from '../lib/exercises'
import type { Exercise } from '../types'

const KEY = 'bg.exercises.state'
function load() {
  try { return JSON.parse(sessionStorage.getItem(KEY) ?? '{}') } catch { return {} }
}

export default function Exercises() {
  const all = useAllExercises()
  const init = load()
  const [mode, setModeS] = useState<'map' | 'list'>(init.mode ?? 'map')
  const [selected, setSelectedS] = useState<string | null>(init.selected ?? null)
  const [q, setQ] = useState('')
  const [muscle, setMuscle] = useState('')
  const [equip, setEquipS] = useState<string>(init.equip ?? '')
  const [level, setLevel] = useState<string>('')

  const persist = (o: object) => { try { sessionStorage.setItem(KEY, JSON.stringify({ mode, selected, equip, ...o })) } catch { /* ignore */ } }
  const setMode = (m: 'map' | 'list') => { setModeS(m); persist({ mode: m }) }
  const setSelected = (s: string | null) => { setSelectedS(s); persist({ selected: s }) }
  const setEquip = (e: string) => { setEquipS(e); persist({ equip: e }) }

  const targetMuscles = mode === 'map' ? (selected ? MAP_TO_DB[selected] ?? [] : []) : muscle ? [muscle] : []

  const list = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean)
    const res = all.filter(
      (e) =>
        (!targetMuscles.length || e.primary.some((m) => targetMuscles.includes(m))) &&
        (!equip || e.equipment === equip) &&
        (!level || e.level === level) &&
        words.every((w) => e.name.toLowerCase().includes(w)),
    )
    // in body-map mode prefer strength work first and beginner-friendly
    if (mode === 'map') {
      const score = (e: Exercise) =>
        (e.category === 'strength' ? 0 : e.category === 'stretching' ? 20 : 10) + (e.level === 'beginner' ? 0 : e.level === 'intermediate' ? 1 : 3)
      return [...res].sort((a, b) => score(a) - score(b))
    }
    return res
  }, [all, q, equip, level, mode, targetMuscles.join()])

  const highlight: Record<string, number> = {}
  if (selected) for (const m of targetMuscles.flatMap((x) => DB_TO_MAP[x] ?? [])) highlight[m] = 1

  return (
    <div>
      <div className="pt-safe px-4 flex items-center justify-between">
        <h1 className="text-3xl font-bold mt-3 mb-4">Muscles</h1>
        <Link to="/exercise-new" className="icon-btn mt-3 mb-4" aria-label="Create exercise"><Plus size={20} /></Link>
      </div>
      <Page>
        <Segmented value={mode} onChange={setMode} options={[{ value: 'map', label: '🧍 Body Map' }, { value: 'list', label: '📋 All Exercises' }]} />

        {mode === 'map' && (
          <div className="mt-4">
            <div className="card p-4">
              <BodyMap highlight={highlight} onSelect={(m) => setSelected(m === selected ? null : m)} height={380} />
            </div>
            <div className="text-center mt-3 text-muted text-sm">
              {selected ? (
                <span className="inline-flex items-center gap-2">
                  <span className="text-ink font-semibold text-lg">{MUSCLE_LABEL[selected] ?? selected}</span>
                  <button onClick={() => setSelected(null)} className="text-muted"><X size={16} /></button>
                </span>
              ) : (
                'Tap otot di badan untuk lihat gerakannya 👆'
              )}
            </div>
          </div>
        )}

        {mode === 'list' && (
          <div className="relative mt-4">
            <Search size={18} className="absolute left-3 top-3 text-muted" />
            <input className="field pl-10" placeholder="Search exercise" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        )}

        <div className="flex gap-2 mt-3 overflow-x-auto no-scrollbar">
          {mode === 'list' && (
            <select className="chip bg-card2 outline-none" value={muscle} onChange={(e) => setMuscle(e.target.value)}>
              <option value="">All Muscles</option>
              {MUSCLES.map((x) => <option key={x} value={x}>{cap(x)}</option>)}
            </select>
          )}
          <select className="chip bg-card2 outline-none" value={equip} onChange={(e) => setEquip(e.target.value)}>
            <option value="">All Equipment</option>
            {EQUIPMENT.map((x) => <option key={x} value={x}>{cap(x)}</option>)}
          </select>
          <select className="chip bg-card2 outline-none" value={level} onChange={(e) => setLevel(e.target.value)}>
            <option value="">All Levels</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="expert">Expert</option>
          </select>
        </div>

        {(mode === 'list' || selected) && (
          <>
            <div className="text-xs text-muted mt-4 mb-1">{list.length} exercises</div>
            {list.slice(0, 200).map((e) => (
              <Link key={e.id} to={`/exercise/${encodeURIComponent(e.id)}`} className="flex items-center gap-3 py-2.5 border-b border-line/60">
                <div className="w-28 rounded-xl overflow-hidden shrink-0"><ExercisePhoto ex={e} /></div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium leading-tight line-clamp-2">{e.name}</div>
                  <div className="text-sm text-muted truncate">
                    {cap(e.equipment)} · {cap(e.level)}{e.category !== 'strength' ? ` · ${cap(e.category)}` : ''}{e.custom ? ' · Custom' : ''}
                  </div>
                </div>
              </Link>
            ))}
            {list.length > 200 && <div className="text-center text-muted text-sm py-4">Gunakan filter / search untuk mempersempit…</div>}
          </>
        )}
      </Page>
    </div>
  )
}
