import { Check, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ExerciseThumb } from '../components/ExerciseImage'
import { DayPicker } from '../components/WeekPlan'
import { Header, Page } from '../components/ui'
import { PROGRAMS } from '../data/programs'
import { db } from '../lib/db'
import { useExerciseMap } from '../lib/exercises'

export default function Explore() {
  return (
    <div>
      <Header title="Explore" />
      <Page>
        <div className="card p-4 mb-5 border border-accent/30">
          <div className="font-semibold flex items-center gap-2"><Sparkles size={18} className="text-gold" /> Rekomendasi buat pemula</div>
          <ul className="text-sm text-muted mt-2 space-y-1.5 list-disc pl-4">
            <li>Mulai dengan <b className="text-ink">Full Body A/B 3x seminggu</b> selama 8–12 minggu.</li>
            <li>Pilih beban yang masih bisa 2–3 reps lagi di akhir set (RIR 2–3).</li>
            <li><b className="text-ink">Progressive overload</b>: kalau semua set tembus target reps → naikkan beban 2.5 kg. App akan kasih saran otomatis tiap set.</li>
            <li>Konsisten &gt; intens. Target realistis: 3x/minggu × 52 minggu = 156 sesi menuju 2027 💪</li>
            <li>Protein ±1.6–2 g/kg berat badan, tidur 7–9 jam.</li>
          </ul>
        </div>
        <div className="space-y-3">
          {PROGRAMS.map((p) => (
            <Link key={p.id} to={`/program/${p.id}`} className={`card p-4 block ${p.recommended ? 'ring-2 ring-accent' : ''}`}>
              <div className="flex items-center justify-between">
                <div className="text-lg font-semibold">{p.name}</div>
                {p.recommended && <span className="text-xs bg-accent px-2 py-0.5 rounded-full font-semibold">Recommended</span>}
              </div>
              <div className="text-sm text-muted mt-0.5">{p.level} · {p.daysPerWeek} · {p.goal}</div>
              <div className="text-sm mt-2 text-soft">{p.description}</div>
              <div className="text-xs text-muted mt-2">{p.routines.length} routines: {p.routines.map((r) => r.name).join(', ')}</div>
            </Link>
          ))}
        </div>
      </Page>
    </div>
  )
}

export function ProgramDetail() {
  const { id } = useParams()
  const p = PROGRAMS.find((x) => x.id === id)
  const getEx = useExerciseMap()
  const nav = useNavigate()
  const [added, setAdded] = useState(false)
  const [days, setDays] = useState(() => p?.routines.map((r) => r.days) ?? [])
  if (!p) return <Header title="Not found" />

  const addAll = async () => {
    const now = Date.now()
    // add in reverse so first routine appears on top (list sorted by updatedAt desc)
    for (let i = p.routines.length - 1; i >= 0; i--) {
      const r = p.routines[i]
      await db.routines.add({ name: r.name, notes: p.name, days: days[i], exercises: structuredClone(r.exercises), createdAt: now, updatedAt: now + (p.routines.length - i) })
    }
    setAdded(true)
    setTimeout(() => nav('/workout'), 600)
  }

  return (
    <div>
      <Header title={p.name} />
      <Page>
        <div className="text-sm text-muted">{p.level} · {p.daysPerWeek} · {p.goal}</div>
        <p className="mt-2">{p.description}</p>
        <div className="card p-3 mt-3 text-sm"><span className="text-muted">Saran jadwal: </span>{p.schedule}</div>
        <button className="btn-primary w-full mt-4 flex items-center justify-center gap-2" onClick={addAll} disabled={added}>
          {added ? <><Check size={18} /> Added</> : `Add ${p.routines.length} routines to My Routines`}
        </button>
        {p.routines.map((r, ri) => (
          <div key={r.name} className="mt-6">
            <h2 className="text-xl font-bold mb-2">{r.name}</h2>
            <div className="text-sm text-muted mb-2">Hari latihan (bisa diganti kapan aja)</div>
            <div className="mb-3"><DayPicker value={days[ri]} onChange={(d) => setDays((ds) => ds.map((x, j) => (j === ri ? d : x)))} /></div>
            <div className="card divide-y divide-line">
              {r.exercises.map((b, i) => {
                const ex = getEx(b.exerciseId)
                return (
                  <Link key={i} to={`/exercise/${encodeURIComponent(b.exerciseId)}`} className="flex items-center gap-3 p-3">
                    <ExerciseThumb ex={ex} size={44} />
                    <div className="flex-1 min-w-0">
                      <div className="font-medium truncate">{ex?.name}</div>
                      <div className="text-sm text-muted">{b.sets.length} sets × {b.sets[0]?.reps} reps{b.sets[0]?.kg ? ` · ${b.sets[0].kg} kg` : ''}</div>
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </Page>
    </div>
  )
}
