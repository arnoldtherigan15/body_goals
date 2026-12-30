import { Check } from 'lucide-react'
import type { SetEntry, SetType } from '../types'

const TYPE_LABEL: Record<SetType, string> = { normal: '', warmup: 'W', drop: 'D', failure: 'F' }
const TYPE_COLOR: Record<SetType, string> = { normal: '', warmup: 'text-warn', drop: 'text-accent2', failure: 'text-bad' }
export const NEXT_TYPE: Record<SetType, SetType> = { normal: 'warmup', warmup: 'drop', drop: 'failure', failure: 'normal' }

interface Props {
  index: number // display number among normal sets
  set: SetEntry
  previous?: string
  showCheck?: boolean
  bodyweight?: boolean
  onChange: (s: SetEntry) => void
  onCheck?: () => void
  onTypeClick: () => void
  stripe?: boolean
}

const num = (v: string) => (v === '' ? null : Number(v.replace(',', '.')))

export default function SetRow({ index, set, previous, showCheck, bodyweight, onChange, onCheck, onTypeClick, stripe }: Props) {
  const done = !!set.done
  return (
    <div className={`grid items-center gap-2 px-2 py-1.5 rounded-lg ${showCheck ? 'grid-cols-[36px_1fr_64px_64px_40px]' : 'grid-cols-[36px_1fr_72px_72px]'} ${done ? 'bg-good/20' : stripe ? 'bg-card2/40' : ''}`}>
      <button className={`font-semibold text-center h-8 ${TYPE_COLOR[set.type]}`} onClick={onTypeClick}>
        {TYPE_LABEL[set.type] || index}
      </button>
      <div className="text-muted text-sm truncate">{previous ?? '–'}</div>
      <input
        inputMode="decimal"
        className={`text-center font-semibold rounded-md h-8 w-full outline-none focus:ring-2 focus:ring-accent ${done ? 'bg-transparent' : 'bg-card2'}`}
        placeholder={bodyweight ? '+kg' : '0'}
        value={set.kg ?? ''}
        onChange={(e) => onChange({ ...set, kg: num(e.target.value) })}
      />
      <input
        inputMode="numeric"
        className={`text-center font-semibold rounded-md h-8 w-full outline-none focus:ring-2 focus:ring-accent ${done ? 'bg-transparent' : 'bg-card2'}`}
        placeholder="0"
        value={set.reps ?? ''}
        onChange={(e) => onChange({ ...set, reps: num(e.target.value) })}
      />
      {showCheck && (
        <button
          onClick={onCheck}
          className={`h-8 w-9 rounded-md flex items-center justify-center ${done ? 'bg-good text-white' : 'bg-card2 text-muted'}`}
          aria-label="Complete set"
        >
          <Check size={18} strokeWidth={3} />
        </button>
      )}
    </div>
  )
}

export function SetHeader({ showCheck }: { showCheck?: boolean }) {
  return (
    <div className={`grid gap-2 px-2 text-xs text-muted font-medium uppercase ${showCheck ? 'grid-cols-[36px_1fr_64px_64px_40px]' : 'grid-cols-[36px_1fr_72px_72px]'}`}>
      <div className="text-center">Set</div>
      <div>Previous</div>
      <div className="text-center">Kg</div>
      <div className="text-center">Reps</div>
      {showCheck && <div className="text-center">✓</div>}
    </div>
  )
}

/** numbering: warmups don't count */
export function setNumbers(sets: SetEntry[]) {
  let n = 0
  return sets.map((s) => (s.type === 'warmup' ? 0 : ++n))
}
