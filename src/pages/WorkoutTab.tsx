import { useLiveQuery } from 'dexie-react-hooks'
import { ClipboardList, Copy, MapPin, MoreHorizontal, Pencil, Plus, Search, Sparkles, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Page, Sheet, SheetItem } from '../components/ui'
import WeekPlan from '../components/WeekPlan'
import { useActive } from '../lib/active'
import { db } from '../lib/db'
import { useExerciseMap } from '../lib/exercises'
import { SLOT_COLOR, slotLabel, weekSlots } from '../lib/schedule'
import { relDay, startOfWeek } from '../lib/stats'
import type { Routine } from '../types'

export default function WorkoutTab() {
  const routines = useLiveQuery(() => db.routines.orderBy('updatedAt').reverse().toArray(), [])
  const lastDone = useLiveQuery(async () => {
    const m = new Map<number, number>()
    const ws = await db.workouts.orderBy('startedAt').toArray()
    for (const w of ws) if (w.routineId) m.set(w.routineId, w.startedAt)
    return m
  }, [])
  const thisWeek = useLiveQuery(() => db.workouts.where('startedAt').aboveOrEqual(startOfWeek()).toArray(), [])
  const slots = routines && thisWeek ? weekSlots(routines, thisWeek) : []
  const { start } = useActive()
  const nav = useNavigate()
  const getEx = useExerciseMap()
  const [menu, setMenu] = useState<Routine | null>(null)

  const go = async (r?: Routine) => { if (await start({ routine: r })) nav('/active') }

  return (
    <div>
      <div className="pt-safe px-4">
        <h1 className="text-3xl font-bold mt-3 mb-5">Workout</h1>
      </div>
      <Page>
        <button className="card w-full flex items-center gap-3 px-5 py-4 font-medium text-lg active:opacity-70" onClick={() => go()}>
          <Plus size={24} /> Start Empty Workout
        </button>

        {slots.length > 0 && <div className="mt-4"><WeekPlan slots={slots} /></div>}

        <div className="flex items-center justify-between mt-7 mb-3">
          <h2 className="text-xl font-bold">Routines</h2>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Link to="/routine-new" className="card flex items-center gap-3 px-4 py-4 font-medium active:opacity-70">
            <ClipboardList size={22} /> New Routine
          </Link>
          <Link to="/explore" className="card flex items-center gap-3 px-4 py-4 font-medium active:opacity-70">
            <Search size={22} /> Explore
          </Link>
          <Link to="/gym" className="card col-span-2 flex items-center gap-3 px-4 py-3.5 active:opacity-70">
            <MapPin size={22} className="shrink-0" />
            <span><span className="block font-medium">Gym aku</span><span className="block text-sm text-muted">Lihat foto mesin, tandai yang ada</span></span>
          </Link>
        </div>

        <div className="text-muted font-medium mt-6 mb-3">▾ My Routines ({routines?.length ?? 0})</div>

        {routines?.length === 0 && (
          <Link to="/explore" className="card block p-5 border border-accent/40">
            <div className="flex items-center gap-2 font-semibold text-accent2"><Sparkles size={18} /> Baru mulai? Pakai program pemula</div>
            <div className="text-sm text-muted mt-1">Full Body A/B 3x seminggu – direkomendasikan buat kamu yang baru mulai gym.</div>
          </Link>
        )}

        <div className="space-y-3">
          {routines?.map((r) => (
            <div key={r.id} className="card p-4">
              <div className="flex items-start justify-between gap-2">
                <Link to={`/routine/${r.id}`} className="flex-1 min-w-0">
                  <div className="text-xl font-semibold">{r.name}</div>
                  <div className="text-muted line-clamp-2 mt-1">
                    {r.exercises.map((b) => getEx(b.exerciseId)?.name ?? b.exerciseId).join(', ') || 'No exercises'}
                  </div>
                  {slots.filter((s) => s.routine.id === r.id).map((s, i) => <div key={i} className={`text-sm font-medium mt-1 ${SLOT_COLOR[s.status]}`}>{s.status === 'done' ? '✓ ' : ''}{slotLabel(s)}</div>)}
                  {lastDone?.get(r.id!) && <div className="text-xs text-muted mt-1">Last: {relDay(lastDone.get(r.id!)!)}</div>}
                </Link>
                <button className="p-1 text-muted" onClick={() => setMenu(r)}><MoreHorizontal size={22} /></button>
              </div>
              <button className="btn-primary w-full mt-4" onClick={() => go(r)}>Start Routine</button>
            </div>
          ))}
        </div>
      </Page>

      <Sheet open={!!menu} onClose={() => setMenu(null)} title={menu?.name}>
        <SheetItem icon={<Pencil size={20} />} label="Edit Routine" onClick={() => nav(`/routine/${menu!.id}/edit`)} />
        <SheetItem
          icon={<Copy size={20} />}
          label="Duplicate Routine"
          onClick={async () => {
            const { id: _id, ...rest } = menu!
            void _id
            await db.routines.add({ ...rest, name: `${menu!.name} (copy)`, createdAt: Date.now(), updatedAt: Date.now() })
            setMenu(null)
          }}
        />
        <SheetItem
          icon={<Trash2 size={20} />}
          label="Delete Routine"
          danger
          onClick={async () => {
            if (confirm(`Hapus routine "${menu!.name}"?`)) await db.routines.delete(menu!.id!)
            setMenu(null)
          }}
        />
      </Sheet>
    </div>
  )
}
