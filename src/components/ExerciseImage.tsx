import { Dumbbell } from 'lucide-react'
import { useEffect, useState } from 'react'
import { imgUrl } from '../lib/exercises'
import type { Exercise } from '../types'

/** Thumbnail (first frame) in a circle */
export function ExerciseThumb({ ex, size = 48 }: { ex?: Exercise; size?: number }) {
  const [err, setErr] = useState(false)
  const src = ex?.images?.[0]
  return (
    <div className="rounded-full bg-white overflow-hidden shrink-0 flex items-center justify-center" style={{ width: size, height: size }}>
      {src && !err ? (
        <img src={imgUrl(src)} alt="" loading="lazy" className="w-full h-full object-cover" onError={() => setErr(true)} />
      ) : (
        <Dumbbell size={size * 0.45} className="text-zinc-500" />
      )}
    </div>
  )
}

/** Big "animation": alternates start/end frames like a GIF */
export function ExerciseAnimation({ ex, className = '' }: { ex: Exercise; className?: string }) {
  const [frame, setFrame] = useState(0)
  const [playing, setPlaying] = useState(true)
  const n = ex.images.length
  useEffect(() => {
    if (!playing || n < 2) return
    const t = setInterval(() => setFrame((f) => (f + 1) % n), 900)
    return () => clearInterval(t)
  }, [playing, n])
  if (!n)
    return (
      <div className={`bg-white flex items-center justify-center aspect-[4/3] ${className}`}>
        <Dumbbell size={64} className="text-zinc-400" />
      </div>
    )
  return (
    <button className={`relative bg-white w-full aspect-[4/3] overflow-hidden block ${className}`} onClick={() => setPlaying((p) => !p)}>
      {ex.images.map((p, i) => (
        <img
          key={p}
          src={imgUrl(p)}
          alt={ex.name}
          className="absolute inset-0 w-full h-full object-contain transition-opacity duration-300"
          style={{ opacity: i === frame ? 1 : 0 }}
        />
      ))}
      {n > 1 && (
        <span className="absolute top-3 right-3 w-9 h-9 rounded-full bg-zinc-500/70 text-white text-xs flex items-center justify-center">
          {playing ? '❚❚' : '▶'}
        </span>
      )}
    </button>
  )
}
