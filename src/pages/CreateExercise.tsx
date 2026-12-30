import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Header, Page } from '../components/ui'
import { db } from '../lib/db'
import { EQUIPMENT, MUSCLES, cap } from '../lib/exercises'

export default function CreateExercise() {
  const nav = useNavigate()
  const [name, setName] = useState('')
  const [equipment, setEquipment] = useState('machine')
  const [primary, setPrimary] = useState('chest')
  const [secondary, setSecondary] = useState<string[]>([])
  const [howto, setHowto] = useState('')

  const save = async () => {
    if (!name.trim()) return alert('Isi nama exercise')
    const id = `custom_${Date.now()}`
    await db.customExercises.add({
      id, name: name.trim(), primary: [primary], secondary, equipment, category: 'strength', level: 'beginner',
      mechanic: null, force: null, instructions: howto.split('\n').map((s) => s.trim()).filter(Boolean), images: [], custom: true,
    })
    nav(`/exercise/${id}`, { replace: true })
  }

  return (
    <div>
      <Header title="Create Exercise" right={<button className="bg-accent px-4 py-1.5 rounded-lg font-semibold text-sm" onClick={save}>Save</button>} />
      <Page className="space-y-4 mt-2">
        <label className="block"><div className="text-sm text-muted mb-1">Name</div>
          <input className="field" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Chest Press (Hammer Strength)" autoFocus />
        </label>
        <label className="block"><div className="text-sm text-muted mb-1">Equipment</div>
          <select className="field" value={equipment} onChange={(e) => setEquipment(e.target.value)}>
            {EQUIPMENT.map((x) => <option key={x} value={x}>{cap(x)}</option>)}
          </select>
        </label>
        <label className="block"><div className="text-sm text-muted mb-1">Primary muscle</div>
          <select className="field" value={primary} onChange={(e) => setPrimary(e.target.value)}>
            {MUSCLES.map((x) => <option key={x} value={x}>{cap(x)}</option>)}
          </select>
        </label>
        <div><div className="text-sm text-muted mb-2">Secondary muscles</div>
          <div className="flex flex-wrap gap-2">
            {MUSCLES.filter((m) => m !== primary).map((m) => (
              <button key={m} className={`chip ${secondary.includes(m) ? 'chip-on' : ''}`} onClick={() => setSecondary((s) => (s.includes(m) ? s.filter((x) => x !== m) : [...s, m]))}>{cap(m)}</button>
            ))}
          </div>
        </div>
        <label className="block"><div className="text-sm text-muted mb-1">How to (1 langkah per baris, opsional)</div>
          <textarea className="field" rows={4} value={howto} onChange={(e) => setHowto(e.target.value)} />
        </label>
      </Page>
    </div>
  )
}
