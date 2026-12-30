import { Check, X } from 'lucide-react'
import type { Machine } from '../data/machines'
import { useGym } from '../lib/gym'

/** "Is this machine in my gym?" – tapping the active answer clears it */
export default function GymToggle({ machine }: { machine: Machine }) {
  const { status, setMachine } = useGym()
  const s = status[machine.id]
  const btn = 'rounded-xl py-2.5 font-semibold text-sm flex items-center justify-center gap-1.5'
  return (
    <div className="grid grid-cols-2 gap-2">
      <button aria-pressed={s === true} className={`${btn} ${s === true ? 'bg-good text-white' : 'bg-card2'}`} onClick={() => setMachine(machine.id, s === true ? undefined : true)}>
        <Check size={16} /> Ada
      </button>
      <button aria-pressed={s === false} className={`${btn} ${s === false ? 'bg-bad text-white' : 'bg-card2'}`} onClick={() => setMachine(machine.id, s === false ? undefined : false)}>
        <X size={16} /> Nggak ada
      </button>
    </div>
  )
}
