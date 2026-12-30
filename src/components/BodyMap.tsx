import Model, { type IExerciseData, type Muscle } from 'react-body-highlighter'
import { useState } from 'react'
import { RotateCcw } from 'lucide-react'

interface Props {
  /** muscles to highlight: map muscle -> intensity 1..n */
  highlight?: Partial<Record<string, number>>
  colors?: string[]
  onSelect?: (muscle: string) => void
  height?: number
  bothSides?: boolean
}

export default function BodyMap({ highlight = {}, colors = ['var(--color-accent)'], onSelect, height = 360, bothSides }: Props) {
  const [side, setSide] = useState<'anterior' | 'posterior'>('anterior')
  // react-body-highlighter colors by frequency = number of entries containing the muscle
  const data: IExerciseData[] = []
  for (const [m, n] of Object.entries(highlight)) {
    for (let i = 0; i < (n ?? 0); i++) data.push({ name: `${m}-${i}`, muscles: [m as Muscle] })
  }
  const model = (type: 'anterior' | 'posterior', h: number) => (
    <Model
      type={type}
      data={data}
      bodyColor="var(--color-map0)"
      highlightedColors={colors}
      onClick={(s: { muscle: string }) => onSelect?.(s.muscle)}
      style={{ height: h, width: 'auto' }}
      svgStyle={{ height: '100%', width: 'auto', cursor: onSelect ? 'pointer' : 'default' }}
    />
  )
  if (bothSides)
    return (
      <div className="flex justify-center gap-4">
        {model('anterior', height)}
        {model('posterior', height)}
      </div>
    )
  return (
    <div className="relative flex justify-center">
      {model(side, height)}
      <button
        className="absolute bottom-0 right-0 flex flex-col items-center gap-1 text-xs text-muted active:opacity-60"
        onClick={() => setSide((s) => (s === 'anterior' ? 'posterior' : 'anterior'))}
      >
        <span className="w-11 h-11 rounded-full bg-card2 flex items-center justify-center text-ink"><RotateCcw size={18} /></span>
        {side === 'anterior' ? 'Back' : 'Front'}
      </button>
      <div className="absolute top-0 left-0 text-xs text-muted">{side === 'anterior' ? 'FRONT' : 'BACK'}</div>
    </div>
  )
}
