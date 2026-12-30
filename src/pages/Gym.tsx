import { ChevronDown } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ExercisePhoto } from '../components/ExerciseImage'
import GymToggle from '../components/GymToggle'
import { Header, Page, Segmented } from '../components/ui'
import { MACHINES } from '../data/machines'
import { cap } from '../lib/exercises'
import { PhotoButton } from '../lib/photos'
import { machineExercises, useGym } from '../lib/gym'

const CATALOG = MACHINES.map((m) => ({ ...m, list: machineExercises(m) }))
type Filter = 'all' | 'todo' | 'yes' | 'no'

export default function Gym() {
  const { status } = useGym()
  const [filter, setFilter] = useState<Filter>('all')
  const [openId, setOpenId] = useState('')
  const count = (v: boolean | undefined) => CATALOG.filter((m) => status[m.id] === v).length
  const shown = CATALOG.filter((m) => filter === 'all' || status[m.id] === { todo: undefined, yes: true, no: false }[filter])

  return (
    <div>
      <Header title="Gym aku" />
      <Page>
        <p className="text-muted text-sm mt-1 mb-4">
          Cocokkan foto dengan mesin di gym kamu. Yang ditandai "Nggak ada" otomatis disembunyikan waktu pilih gerakan.
        </p>
        <Segmented
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'all', label: `Semua (${CATALOG.length})` },
            { value: 'todo', label: `Belum dicek (${count(undefined)})` },
            { value: 'yes', label: `Ada (${count(true)})` },
            { value: 'no', label: `Nggak ada (${count(false)})` },
          ]}
        />
        <div className="space-y-4 mt-4">
          {shown.length === 0 && <div className="card p-8 text-center text-muted">Kosong</div>}
          {shown.map((m) => (
            <div key={m.id} className="card overflow-hidden">
              <ExercisePhoto photoId={`machine:${m.id}`} ex={m.list.find((e) => e.images.length) ?? m.list[0]} />
              <div className="p-4">
                <div className="text-lg font-semibold">{m.name}</div>
                <div className="text-sm text-muted mt-0.5 mb-3">{m.look}</div>
                <GymToggle machine={m} />
                <PhotoButton id={`machine:${m.id}`} className="mt-2" />
                <button className="w-full flex items-center justify-center gap-1 text-sm text-accent2 pt-3" aria-expanded={openId === m.id} onClick={() => setOpenId(openId === m.id ? '' : m.id)}>
                  {m.list.length} gerakan pakai mesin ini <ChevronDown size={16} className={openId === m.id ? 'rotate-180' : ''} />
                </button>
                {openId === m.id && (
                  <div className="divide-y divide-line mt-2">
                    {m.list.map((e) => (
                      <Link key={e.id} to={`/exercise/${encodeURIComponent(e.id)}`} className="flex items-center gap-3 py-2">
                        <div className="w-20 rounded-lg overflow-hidden shrink-0"><ExercisePhoto ex={e} /></div>
                        <div className="min-w-0">
                          <div className="font-medium text-sm">{e.name}</div>
                          <div className="text-xs text-muted">{cap(e.primary.join(', '))}</div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </Page>
    </div>
  )
}
