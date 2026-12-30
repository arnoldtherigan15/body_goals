import { useEffect, useRef } from 'react'
import { FIGURES, type Shape } from '../lib/figure'

const COLOR: Record<Shape['c'], string> = {
  body: 'var(--color-fig)', far: 'var(--color-fig-far)', hot: '#ef4444', frame: 'var(--color-fig-frame)',
  pad: 'var(--color-fig-pad)', plate: 'var(--color-fig-plate)', cable: 'var(--color-fig-pad)',
}
const STEPS = 12
// hold at both ends, ease in between
const TIMES = [0, ...Array.from({ length: STEPS + 1 }, (_, i) => 0.08 + (i / STEPS) * 0.36), ...Array.from({ length: STEPS + 1 }, (_, i) => 0.56 + (i / STEPS) * 0.36), 1]
const ease = (x: number) => (1 - Math.cos(Math.PI * x)) / 2
const PHASE = [0, ...Array.from({ length: STEPS + 1 }, (_, i) => ease(i / STEPS)), ...Array.from({ length: STEPS + 1 }, (_, i) => 1 - ease(i / STEPS)), 0]

/** Drawing of an exercise; still in lists, moving when `playing` is given. */
export default function Figure({ id, playing, cover }: { id: string; playing?: boolean; cover?: boolean }) {
  const ref = useRef<SVGSVGElement>(null)
  const animated = playing !== undefined
  useEffect(() => {
    if (!animated) return
    if (playing) ref.current?.unpauseAnimations()
    else ref.current?.pauseAnimations()
  }, [animated, playing])
  const draw = FIGURES[id]
  if (!draw) return null
  const base = draw(0)
  const frames = animated ? PHASE.map(draw) : []
  return (
    <svg ref={ref} viewBox="0 0 300 200" preserveAspectRatio={cover ? 'xMidYMid slice' : 'xMidYMid meet'} className="w-full h-full bg-fig-bg" aria-hidden>
      {base.map((s, i) => {
        const keys = s.k === 'line' ? ['x1', 'y1', 'x2', 'y2'] : ['cx', 'cy']
        const moves = keys.map((k) => {
          const v = frames.map((f) => (f[i] as unknown as Record<string, number>)[k].toFixed(1))
          return v.some((x) => x !== v[0]) && <animate key={k} attributeName={k} values={v.join(';')} keyTimes={TIMES.map((x) => x.toFixed(4)).join(';')} dur="3.2s" repeatCount="indefinite" />
        })
        return s.k === 'line'
          ? <line key={i} x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} stroke={COLOR[s.c]} strokeWidth={s.w} strokeLinecap="round">{moves}</line>
          : <circle key={i} cx={s.cx} cy={s.cy} r={s.r} fill={COLOR[s.c]}>{moves}</circle>
      })}
    </svg>
  )
}
