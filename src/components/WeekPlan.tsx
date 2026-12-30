import { CalendarDays, Check } from 'lucide-react'
import { useState } from 'react'
import { db } from '../lib/db'
import { DAYS, SLOT_COLOR, dayIndex, slotLabel, type Slot } from '../lib/schedule'
import { Sheet } from './ui'

export function DayPicker({ value, onChange }: { value: number[]; onChange: (days: number[]) => void }) {
  const today = dayIndex()
  return (
    <div className="grid grid-cols-7 gap-1.5">
      {DAYS.map((d, i) => {
        const on = value.includes(i)
        return (
          <button
            key={d}
            aria-pressed={on}
            onClick={() => onChange(on ? value.filter((x) => x !== i) : [...value, i].sort((a, b) => a - b))}
            className={`h-11 rounded-xl text-sm font-semibold ${on ? 'bg-accent' : 'bg-card2'} ${i === today ? 'ring-2 ring-accent2' : ''}`}
          >
            {d}
          </button>
        )
      })}
    </div>
  )
}

/** Saves straight to the routine; days repeat every week until changed. */
export function RoutineDays({ id, days }: { id: number; days?: number[] }) {
  return <DayPicker value={days ?? []} onChange={(d) => db.routines.update(id, { days: d })} />
}

/** Checklist of this week's routines. Tap a row to move it to another day. */
export default function WeekPlan({ slots }: { slots: Slot[] }) {
  const [openId, setOpenId] = useState<number | null>(null)
  if (!slots.length) return null
  const done = slots.filter((s) => s.status === 'done').length
  const open = slots.find((s) => s.routine.id === openId)?.routine
  return (
    <div className="card p-4">
      <div className="flex items-center justify-between mb-1">
        <div className="font-semibold flex items-center gap-2"><CalendarDays size={18} className="text-accent2" /> Jadwal minggu ini</div>
        <div className="text-sm text-muted">{done}/{slots.length} selesai</div>
      </div>
      <div className="divide-y divide-line">
        {slots.map((s, i) => (
          <button key={i} onClick={() => setOpenId(s.routine.id!)} className="w-full flex items-center gap-3 py-2.5 text-left active:opacity-60">
            <span className={`w-10 text-sm font-semibold ${s.status === 'today' ? 'text-accent2' : 'text-muted'}`}>{s.day === null ? '–' : DAYS[s.day]}</span>
            <span className="flex-1 min-w-0">
              <span className={`block font-medium truncate ${s.status === 'done' ? 'text-muted line-through' : ''}`}>{s.routine.name}</span>
              <span className={`block text-xs ${SLOT_COLOR[s.status]}`}>{slotLabel(s)}</span>
            </span>
            <span className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${s.status === 'done' ? 'bg-good text-white' : s.status === 'missed' ? 'border-2 border-warn' : s.status === 'today' ? 'border-2 border-accent' : 'border-2 border-line'}`}>
              {s.status === 'done' && <Check size={16} strokeWidth={3} />}
            </span>
          </button>
        ))}
      </div>
      <div className="text-xs text-muted mt-1">Tap untuk pindah hari.</div>
      <Sheet open={!!open} onClose={() => setOpenId(null)} title={open && `${open.name}: hari apa?`}>
        {open && <RoutineDays id={open.id!} days={open.days} />}
        <div className="text-sm text-muted mt-3">Boleh lebih dari satu hari. Berlaku tiap minggu sampai kamu ganti. Kalau dikerjain di hari lain tetap dihitung sudah.</div>
        <button className="btn-primary w-full mt-4" onClick={() => setOpenId(null)}>Selesai</button>
      </Sheet>
    </div>
  )
}
