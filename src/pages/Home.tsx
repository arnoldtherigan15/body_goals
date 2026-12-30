import { useLiveQuery } from 'dexie-react-hooks'
import { Flame, Play, Target } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import BodyMap from '../components/BodyMap'
import { TrendChart } from '../components/Charts'
import { Empty, Page, Stat } from '../components/ui'
import WeekPlan from '../components/WeekPlan'
import { useActive } from '../lib/active'
import { db, getSetting } from '../lib/db'
import { DB_TO_MAP, useExerciseMap } from '../lib/exercises'
import { slotLabel, weekSlots } from '../lib/schedule'
import { fmtDuration, fmtKg, relDay, startOfWeek, weekStreak, workoutSets, workoutVolume } from '../lib/stats'

const GROUPS: { label: string; muscles: string[] }[] = [
  { label: 'Chest', muscles: ['chest'] },
  { label: 'Back', muscles: ['lats', 'middle back', 'lower back', 'traps'] },
  { label: 'Shoulders', muscles: ['shoulders'] },
  { label: 'Arms', muscles: ['biceps', 'triceps', 'forearms'] },
  { label: 'Legs', muscles: ['quadriceps', 'hamstrings', 'glutes', 'calves', 'adductors', 'abductors'] },
  { label: 'Core', muscles: ['abdominals'] },
]
const DAY = 86400000

export default function Home() {
  const workouts = useLiveQuery(() => db.workouts.orderBy('startedAt').reverse().toArray(), [])
  const routines = useLiveQuery(() => db.routines.toArray(), []) ?? []
  const weeklyTarget = useLiveQuery(() => getSetting('weeklyTarget', 3), []) ?? 3
  const goalYear = useLiveQuery(() => getSetting('goalYear', 2027), []) ?? 2027
  const getEx = useExerciseMap()
  const { start } = useActive()
  const nav = useNavigate()

  if (!workouts) return null
  const now = Date.now()
  const wkStart = startOfWeek()
  const thisWeek = workouts.filter((w) => w.startedAt >= wkStart)
  const streak = weekStreak(workouts)

  // year goal
  const yStart = new Date(goalYear, 0, 1).getTime()
  const yEnd = new Date(goalYear + 1, 0, 1).getTime()
  const yearTarget = weeklyTarget * 52
  const yearDone = workouts.filter((w) => w.startedAt >= yStart && w.startedAt < yEnd).length
  const daysToStart = Math.ceil((yStart - now) / DAY)
  const daysLeft = Math.ceil((yEnd - now) / DAY)

  // muscles last 7 days
  const recent = workouts.filter((w) => w.startedAt >= now - 7 * DAY)
  const setsByMuscle: Record<string, number> = {}
  for (const w of recent) for (const b of w.exercises) for (const m of getEx(b.exerciseId)?.primary ?? []) setsByMuscle[m] = (setsByMuscle[m] ?? 0) + b.sets.length
  const highlight: Record<string, number> = {}
  for (const [m, n] of Object.entries(setsByMuscle)) for (const k of DB_TO_MAP[m] ?? []) highlight[k] = Math.max(highlight[k] ?? 0, n >= 10 ? 3 : n >= 5 ? 2 : 1)
  const missing = GROUPS.filter((g) => !g.muscles.some((m) => setsByMuscle[m])).map((g) => g.label)

  // next routine: least recently done
  const lastByRoutine = new Map<number, number>()
  for (const w of [...workouts].reverse()) if (w.routineId) lastByRoutine.set(w.routineId, w.startedAt)
  // planned routines first (missed, then today, then later this week); otherwise least recently done
  const slots = weekSlots(routines, thisWeek)
  const nextSlot = slots.find((s) => s.day !== null && s.status !== 'done')
  const next = nextSlot?.routine ?? [...routines].sort((a, b) => (lastByRoutine.get(a.id!) ?? 0) - (lastByRoutine.get(b.id!) ?? 0) || a.createdAt - b.createdAt || (b.updatedAt - a.updatedAt))[0]

  // weekly chart (12 weeks)
  const weeks = Array.from({ length: 12 }, (_, i) => startOfWeek(wkStart - (11 - i) * 7 * DAY))
  const weekData = weeks.map((ws) => ({ date: ws, value: workouts.filter((w) => startOfWeek(w.startedAt) === ws).length }))

  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
  const doneDays = new Set(thisWeek.map((w) => (new Date(w.startedAt).getDay() + 6) % 7))
  const todayIdx = (new Date().getDay() + 6) % 7
  const h = new Date().getHours()

  return (
    <div>
      <div className="pt-safe px-4">
        <div className="text-muted text-sm mt-3">{h < 11 ? 'Good morning' : h < 15 ? 'Good afternoon' : h < 19 ? 'Good evening' : 'Good night'} 👋</div>
        <h1 className="text-3xl font-bold mb-5">Body Goals</h1>
      </div>
      <Page className="space-y-4">
        {/* year goal */}
        <div className="card p-4 bg-gradient-to-br from-accent/25 via-card to-card">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-semibold"><Target size={18} className="text-accent2" /> {goalYear} Body Goals</div>
            <div className="text-xs text-muted">{daysToStart > 0 ? `Mulai ${daysToStart} hari lagi` : daysLeft > 0 ? `${daysLeft} hari tersisa` : 'Selesai 🎉'}</div>
          </div>
          <div className="flex items-end gap-2 mt-3">
            <div className="text-4xl font-bold">{yearDone}</div>
            <div className="text-muted mb-1">/ {yearTarget} workouts</div>
          </div>
          <div className="h-2 bg-line rounded-full mt-2 overflow-hidden">
            <div className="h-full bg-accent rounded-full" style={{ width: `${Math.min(100, (yearDone / yearTarget) * 100)}%` }} />
          </div>
          <div className="text-xs text-muted mt-2">Target {weeklyTarget}x seminggu · ubah di Profile</div>
        </div>

        {/* week */}
        <div className="card p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="font-semibold">This week · {thisWeek.length}/{weeklyTarget}</div>
            <div className="flex items-center gap-1 text-sm"><Flame size={16} className={streak ? 'text-orange-400' : 'text-muted'} /> {streak} week streak</div>
          </div>
          <div className="flex justify-between">
            {days.map((d, i) => (
              <div key={i} className="flex flex-col items-center gap-1">
                <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold ${doneDays.has(i) ? 'bg-accent' : i === todayIdx ? 'border-2 border-accent text-accent2' : 'bg-card2 text-muted'}`}>
                  {doneDays.has(i) ? '✓' : d}
                </div>
              </div>
            ))}
          </div>
        </div>

        <WeekPlan slots={slots} />

        {/* up next */}
        {next ? (
          <div className="card p-4">
            <div className="text-xs text-muted uppercase tracking-wide">Up next</div>
            <div className="flex items-center justify-between mt-1 gap-3">
              <Link to={`/routine/${next.id}`} className="min-w-0">
                <div className="text-xl font-semibold truncate">{next.name}</div>
                <div className="text-sm text-muted">
                  {next.exercises.length} exercises · {nextSlot ? slotLabel(nextSlot) : lastByRoutine.get(next.id!) ? `last ${relDay(lastByRoutine.get(next.id!)!)}` : 'belum pernah'}
                </div>
              </Link>
              <button className="w-12 h-12 rounded-full bg-accent flex items-center justify-center shrink-0" onClick={async () => { if (await start({ routine: next })) nav('/active') }}>
                <Play size={22} fill="white" />
              </button>
            </div>
          </div>
        ) : (
          <Link to="/explore" className="card p-4 block border border-accent/40">
            <div className="font-semibold">Mulai dari sini 👉 Pilih program pemula</div>
            <div className="text-sm text-muted">Full Body A/B 3x/minggu, tinggal tambah ke routine kamu.</div>
          </Link>
        )}

        {/* muscles */}
        <div className="card p-4">
          <div className="font-semibold mb-1">Muscles trained · last 7 days</div>
          <div className="text-xs text-muted mb-3">
            {missing.length ? <>Belum dilatih: <span className="text-warn">{missing.join(', ')}</span></> : 'Semua grup otot sudah kena minggu ini 🔥'}
          </div>
          <BodyMap highlight={highlight} colors={['var(--color-map1)', 'var(--color-map2)', 'var(--color-map3)']} bothSides height={220} />
        </div>

        <div>
          <div className="font-semibold mb-2">Workouts per week</div>
          <TrendChart data={workouts.length ? weekData : []} type="bar" unit="workouts" height={170} />
        </div>

        {/* feed */}
        <div>
          <div className="font-semibold mb-2 mt-2">Recent workouts</div>
          {workouts.length === 0 && <Empty text="Belum ada workout. Yuk mulai hari ini! 💪" />}
          <div className="space-y-3">
            {workouts.slice(0, 15).map((w) => (
              <Link key={w.id} to={`/history/${w.id}`} className="card p-4 block">
                <div className="flex justify-between items-baseline">
                  <div className="font-semibold text-lg">{w.name}</div>
                  <div className="text-xs text-muted">{relDay(w.startedAt)}</div>
                </div>
                <div className="grid grid-cols-3 gap-2 mt-2">
                  <Stat label="Time" value={fmtDuration((w.endedAt - w.startedAt) / 1000)} />
                  <Stat label="Volume" value={fmtKg(workoutVolume(w))} />
                  <Stat label="Sets" value={workoutSets(w)} />
                </div>
                <div className="mt-3 space-y-1">
                  {w.exercises.slice(0, 4).map((b, i) => (
                    <div key={i} className="text-sm text-soft truncate">{b.sets.length} × {getEx(b.exerciseId)?.name ?? b.exerciseId}</div>
                  ))}
                  {w.exercises.length > 4 && <div className="text-sm text-muted">+{w.exercises.length - 4} more</div>}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </Page>
    </div>
  )
}
