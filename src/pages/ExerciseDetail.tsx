import { useLiveQuery } from 'dexie-react-hooks'
import { ExternalLink, Trash2, Trophy } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { isAssisted } from '../data/extras'
import { PhotoButton } from '../lib/photos'
import BodyMap from '../components/BodyMap'
import { RangeSelect, TrendChart, rangeStart, type Range } from '../components/Charts'
import { ExerciseAnimation } from '../components/ExerciseImage'
import ExerciseVideo from '../components/ExerciseVideo'
import GymToggle from '../components/GymToggle'
import { Header, Segmented } from '../components/ui'
import { db } from '../lib/db'
import { DB_TO_MAP, cap, useExerciseMap } from '../lib/exercises'
import { machineOf } from '../lib/gym'
import { exerciseHistory, fmtDate, fmtKg, fmtNum, oneRepMax } from '../lib/stats'

type Tab = 'summary' | 'history' | 'howto'
type Metric = 'heaviest' | 'best1rm' | 'bestSetVolume' | 'volume' | 'totalReps'

export default function ExerciseDetail() {
  const { id = '' } = useParams()
  const exId = decodeURIComponent(id)
  const getEx = useExerciseMap()
  const ex = getEx(exId)
  const nav = useNavigate()
  const workouts = useLiveQuery(() => db.workouts.orderBy('startedAt').toArray(), []) ?? []
  const [tab, setTab] = useState<Tab>('summary')
  const [range, setRange] = useState<Range>('3m')
  const assisted = isAssisted(exId)
  const [metric, setMetric] = useState<Metric>('heaviest')

  if (!ex) return <Header title="Exercise" />
  const machine = machineOf(ex)
  const hist = exerciseHistory(workouts, exId)
  const from = rangeStart(range)
  const data = hist.filter((h) => h.date >= from).map((h) => ({ date: h.date, value: Math.round(h[metric] * 10) / 10 }))

  const allSets = hist.flatMap((h) => h.sets.filter((s) => s.type !== 'warmup'))
  const best = (fn: (s: (typeof allSets)[number]) => number) => (allSets.length ? Math.max(...allSets.map(fn)) : 0)
  const repPRs = [1, 3, 5, 8, 10, 12].map((r) => ({ reps: r, kg: best((s) => ((s.reps ?? 0) >= r ? s.kg ?? 0 : 0)) })).filter((x) => x.kg > 0)

  const highlight: Record<string, number> = {}
  for (const m of ex.secondary) for (const k of DB_TO_MAP[m] ?? []) highlight[k] = 1
  for (const m of ex.primary) for (const k of DB_TO_MAP[m] ?? []) highlight[k] = 2

  return (
    <div>
      <Header
        title={<span className="text-[15px]">{ex.name}</span>}
        right={ex.custom ? (
          <button className="icon-btn" onClick={async () => { if (confirm('Hapus custom exercise ini?')) { await db.customExercises.delete(ex.id); nav(-1) } }}><Trash2 size={18} /></button>
        ) : undefined}
      />
      <div className="flex border-b border-line">
        {(['summary', 'history', 'howto'] as Tab[]).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`flex-1 py-3 font-medium ${tab === t ? 'text-accent2 border-b-2 border-accent' : 'text-muted'}`}>
            {t === 'summary' ? 'Summary' : t === 'history' ? 'History' : 'How to'}
          </button>
        ))}
      </div>

      {tab === 'summary' && (
        <div className="pb-36">
          <ExerciseAnimation ex={ex} />
          <div className="px-4">
            <h1 className="text-2xl font-bold mt-4">{ex.name}</h1>
            <div className="text-muted">Primary: {cap(ex.primary.join(', '))}</div>
            {ex.secondary.length > 0 && <div className="text-muted text-sm">Secondary: {cap(ex.secondary.join(', '))}</div>}

            <PhotoButton id={ex.id} className="mt-4" />
            {machine && (
              <div className="card p-4 mt-4">
                <div className="font-semibold">Mesin: {machine.name}</div>
                <div className="text-sm text-muted mb-3">{machine.look} Ada di gym kamu?</div>
                <GymToggle machine={machine} />
              </div>
            )}

            <div className="flex justify-end mt-5 mb-2"><RangeSelect value={range} onChange={setRange} /></div>
            <TrendChart data={data} unit={metric === 'totalReps' ? 'reps' : 'kg'} />
            <div className="mt-3">
              <Segmented
                value={metric}
                onChange={setMetric}
                options={assisted ? [
                  { value: 'heaviest', label: 'Bantuan (kg)' },
                  { value: 'totalReps', label: 'Total Reps' },
                ] : [
                  { value: 'heaviest', label: 'Heaviest Weight' },
                  { value: 'best1rm', label: 'One Rep Max' },
                  { value: 'bestSetVolume', label: 'Best Set Volume' },
                  { value: 'volume', label: 'Session Volume' },
                  { value: 'totalReps', label: 'Total Reps' },
                ]}
              />
            </div>

            <h2 className="text-xl font-bold mt-7 mb-3">Personal Records</h2>
            {allSets.length === 0 ? (
              <div className="card p-4 text-muted text-sm">Belum ada data. Log gerakan ini di workout untuk lihat PR kamu 🏆</div>
            ) : assisted ? (
              <div className="card p-4 space-y-3">
                <PR label="Bantuan paling kecil" value={fmtKg(Math.min(...allSets.map((x) => x.kg ?? 0)))} />
                <PR label="Most Reps (1 set)" value={`${best((x) => x.reps ?? 0)} reps`} />
              </div>
            ) : (
              <div className="card p-4 space-y-3">
                <PR label="Heaviest Weight" value={fmtKg(best((s) => s.kg ?? 0))} />
                <PR label="Best 1RM (est.)" value={fmtKg(Math.round(best((s) => oneRepMax(s.kg ?? 0, s.reps ?? 0)) * 10) / 10)} />
                <PR label="Best Set Volume" value={fmtKg(best((s) => (s.kg ?? 0) * (s.reps ?? 0)))} />
                <PR label="Most Reps (1 set)" value={`${best((s) => s.reps ?? 0)} reps`} />
                {repPRs.length > 0 && (
                  <div className="pt-2 border-t border-line">
                    <div className="text-xs text-muted mb-2">Best weight by reps</div>
                    <div className="grid grid-cols-3 gap-2">
                      {repPRs.map((r) => (
                        <div key={r.reps} className="bg-card2 rounded-lg p-2 text-center">
                          <div className="text-xs text-muted">{r.reps}+ reps</div>
                          <div className="font-semibold">{fmtNum(r.kg)} kg</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            <h2 className="text-xl font-bold mt-7 mb-3">Muscles worked</h2>
            <div className="card p-4">
              <BodyMap highlight={highlight} colors={['var(--color-map1)', 'var(--color-map3)']} bothSides height={240} />
              <div className="flex justify-center gap-4 text-xs text-muted mt-2">
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-map3" /> Primary</span>
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-map1" /> Secondary</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'history' && (
        <div className="px-4 pb-36 pt-3 space-y-3">
          {hist.length === 0 && <div className="card p-6 text-center text-muted">No history yet</div>}
          {[...hist].reverse().map((h) => {
            const w = workouts.find((x) => x.id === h.workoutId)
            return (
              <Link to={`/history/${h.workoutId}`} key={`${h.workoutId}-${h.date}`} className="card p-4 block">
                <div className="font-semibold">{w?.name}</div>
                <div className="text-sm text-muted mb-2">{fmtDate(h.date)}</div>
                {h.sets.map((s, i) => (
                  <div key={i} className="flex justify-between text-sm py-0.5">
                    <span className="text-muted">{s.type === 'warmup' ? 'W' : s.type === 'drop' ? 'D' : s.type === 'failure' ? 'F' : `Set ${i + 1}`}</span>
                    <span>{s.kg ?? 0} kg × {s.reps}</span>
                  </div>
                ))}
              </Link>
            )
          })}
        </div>
      )}

      {tab === 'howto' && (
        <div className="pb-36">
          <ExerciseAnimation ex={ex} />
          <div className="px-4">
            <ExerciseVideo key={ex.id} exerciseId={ex.id} />
            <div className="flex flex-wrap gap-2 mt-4">
              <span className="chip">{cap(ex.equipment)}</span>
              <span className="chip">{cap(ex.level)}</span>
              {ex.mechanic && <span className="chip">{cap(ex.mechanic)}</span>}
              {ex.force && <span className="chip">{cap(ex.force)}</span>}
            </div>
            <ol className="mt-5 space-y-4">
              {ex.instructions.map((s, i) => (
                <li key={i} className="flex gap-3">
                  <span className="w-7 h-7 rounded-full bg-accent/20 text-accent2 font-semibold text-sm flex items-center justify-center shrink-0">{i + 1}</span>
                  <span className="text-[15px] leading-relaxed">{s}</span>
                </li>
              ))}
            </ol>
            <a
              href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`how to ${ex.name} proper form`)}`}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary mt-6 flex items-center justify-center gap-2"
            >
              <ExternalLink size={16} /> Tonton video tutorial (YouTube)
            </a>
            <a
              href={`https://www.google.com/search?q=${encodeURIComponent(`site:musclewiki.com ${ex.name}`)}`}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary mt-2 flex items-center justify-center gap-2"
            >
              <ExternalLink size={16} /> Cari di MuscleWiki
            </a>
          </div>
        </div>
      )}
    </div>
  )
}

function PR({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2"><Trophy size={18} className="text-gold" />{label}</div>
      <div className="font-semibold">{value}</div>
    </div>
  )
}
