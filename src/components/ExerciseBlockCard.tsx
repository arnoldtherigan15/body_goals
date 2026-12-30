import { ArrowDown, ArrowUp, MoreHorizontal, Plus, Repeat, Timer, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { isAssisted } from '../data/extras'
import { isBodyweight, useExerciseMap } from '../lib/exercises'
import { useGym } from '../lib/gym'
import { fmtClock } from '../lib/stats'
import type { ExerciseBlock, SetEntry } from '../types'
import { ExerciseThumb } from './ExerciseImage'
import SetRow, { NEXT_TYPE, SetHeader, setNumbers } from './SetRow'
import { Sheet, SheetItem } from './ui'

interface Props {
  block: ExerciseBlock
  onChange: (b: ExerciseBlock) => void
  onRemove: () => void
  onMove: (dir: -1 | 1) => void
  onReplace: () => void
  live?: boolean // active workout mode (check boxes)
  previous?: SetEntry[]
  hint?: string | null
  onSetDone?: (b: ExerciseBlock) => void
}

const REST_OPTIONS = [0, 30, 45, 60, 75, 90, 120, 150, 180, 240, 300]

export default function ExerciseBlockCard({ block, onChange, onRemove, onMove, onReplace, live, previous, hint, onSetDone }: Props) {
  const getEx = useExerciseMap()
  const { missing } = useGym()
  const ex = getEx(block.exerciseId)
  const [menu, setMenu] = useState(false)
  const [restSheet, setRestSheet] = useState(false)
  const nums = setNumbers(block.sets)

  const setAt = (i: number, s: SetEntry) => onChange({ ...block, sets: block.sets.map((x, j) => (j === i ? s : x)) })
  const addSet = () => {
    const last = block.sets[block.sets.length - 1]
    onChange({ ...block, sets: [...block.sets, { kg: last?.kg ?? null, reps: last?.reps ?? null, type: 'normal', done: live ? false : undefined }] })
  }
  const removeSet = (i: number) => onChange({ ...block, sets: block.sets.filter((_, j) => j !== i) })

  return (
    <div className="py-3">
      <div className="flex items-center gap-3 mb-2">
        <Link to={`/exercise/${encodeURIComponent(block.exerciseId)}`}><ExerciseThumb ex={ex} size={44} /></Link>
        <Link to={`/exercise/${encodeURIComponent(block.exerciseId)}`} className="flex-1 min-w-0 font-semibold text-accent2 leading-tight">
          {ex?.name ?? block.exerciseId}
        </Link>
        <button className="p-2 text-muted" onClick={() => setMenu(true)}><MoreHorizontal size={20} /></button>
      </div>
      {missing(ex) && (
        <button className="w-full text-left text-sm text-warn bg-warn/10 rounded-lg px-3 py-2 mb-2" onClick={onReplace}>
          Mesinnya nggak ada di gym kamu. <span className="font-semibold underline">Ganti gerakan</span>
        </button>
      )}
      <input
        className="w-full bg-transparent text-sm text-muted outline-none mb-2 placeholder:text-muted/60"
        placeholder="Add notes here..."
        value={block.notes ?? ''}
        onChange={(e) => onChange({ ...block, notes: e.target.value })}
      />
      <button className="flex items-center gap-1.5 text-sm text-accent2 mb-2" onClick={() => setRestSheet(true)}>
        <Timer size={15} /> Rest Timer: {block.restSec ? fmtClock(block.restSec) : 'OFF'}
      </button>
      {hint && live && <div className="text-xs bg-accent/15 text-accent2 rounded-lg px-2.5 py-1.5 mb-2">🎯 Rekomendasi: {hint}</div>}
      {isAssisted(block.exerciseId) && <div className="text-xs text-muted mb-2">KG = beban bantuan. Makin kecil angkanya, makin berat.</div>}
      <SetHeader showCheck={live} />
      <div className="mt-1 space-y-0.5">
        {block.sets.map((s, i) => {
          const p = previous?.[i]
          return (
            <SwipeDelete key={i} onDelete={() => removeSet(i)}>
              <SetRow
                index={nums[i]}
                set={s}
                stripe={i % 2 === 1}
                showCheck={live}
                bodyweight={isBodyweight(ex)}
                previous={p ? `${p.kg ?? 0}kg × ${p.reps ?? 0}` : undefined}
                onChange={(ns) => setAt(i, ns)}
                onTypeClick={() => setAt(i, { ...s, type: NEXT_TYPE[s.type] })}
                onCheck={() => {
                  // auto-fill from previous / placeholder when checking empty set
                  const filled = { ...s, kg: s.kg ?? p?.kg ?? (isBodyweight(ex) ? 0 : null), reps: s.reps ?? p?.reps ?? null }
                  const ns = { ...filled, done: !s.done }
                  const nb = { ...block, sets: block.sets.map((x, j) => (j === i ? ns : x)) }
                  onChange(nb)
                  if (ns.done) onSetDone?.(nb)
                }}
              />
            </SwipeDelete>
          )
        })}
      </div>
      <button className="btn-secondary w-full mt-2 py-2 text-sm flex items-center justify-center gap-1" onClick={addSet}>
        <Plus size={16} /> Add Set
      </button>
      <div className="text-[11px] text-muted mt-1.5">Tip: tap nomor set untuk ganti jenis (W warmup · D drop · F failure). Geser set ke kiri untuk hapus.</div>

      <Sheet open={menu} onClose={() => setMenu(false)} title={ex?.name}>
        <SheetItem icon={<ArrowUp size={20} />} label="Move up" onClick={() => { onMove(-1); setMenu(false) }} />
        <SheetItem icon={<ArrowDown size={20} />} label="Move down" onClick={() => { onMove(1); setMenu(false) }} />
        <SheetItem icon={<Repeat size={20} />} label="Replace exercise" onClick={() => { onReplace(); setMenu(false) }} />
        <SheetItem icon={<Trash2 size={20} />} label="Remove exercise" danger onClick={() => { onRemove(); setMenu(false) }} />
      </Sheet>
      <Sheet open={restSheet} onClose={() => setRestSheet(false)} title="Rest Timer">
        <div className="grid grid-cols-3 gap-2">
          {REST_OPTIONS.map((r) => (
            <button key={r} className={`chip py-3 ${block.restSec === r ? 'chip-on' : ''}`} onClick={() => { onChange({ ...block, restSec: r }); setRestSheet(false) }}>
              {r ? fmtClock(r) : 'Off'}
            </button>
          ))}
        </div>
      </Sheet>
    </div>
  )
}

function SwipeDelete({ children, onDelete }: { children: React.ReactNode; onDelete: () => void }) {
  const [dx, setDx] = useState(0)
  const [start, setStart] = useState<{ x: number; y: number } | null>(null)
  return (
    <div className="relative overflow-hidden rounded-lg">
      <button className={`absolute inset-y-0 right-0 w-20 bg-bad text-white text-sm font-semibold ${dx === 0 && !start ? 'invisible' : ''}`} onClick={() => { setDx(0); onDelete() }}>Delete</button>
      <div
        className="relative bg-bg transition-transform"
        style={{ transform: `translateX(${dx}px)`, transitionDuration: start ? '0ms' : '200ms' }}
        onTouchStart={(e) => setStart({ x: e.touches[0].clientX - dx, y: e.touches[0].clientY })}
        onTouchMove={(e) => {
          if (!start) return
          const d = e.touches[0].clientX - start.x
          if (Math.abs(e.touches[0].clientY - start.y) > 30 && Math.abs(d) < 20) return
          setDx(Math.min(0, Math.max(-80, d)))
        }}
        onTouchEnd={() => { setStart(null); setDx((d) => (d < -40 ? -80 : 0)) }}
      >
        {children}
      </div>
    </div>
  )
}
