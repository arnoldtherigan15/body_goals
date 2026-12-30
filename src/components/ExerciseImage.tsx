import { Dumbbell, Pause, Play } from 'lucide-react'
import { useState } from 'react'
import { FIGURES } from '../lib/figure'
import { imgUrl } from '../lib/exercises'
import { machineOf } from '../lib/gym'
import { usePhoto } from '../lib/photos'
import type { Exercise } from '../types'
import Figure from './Figure'

/** The user's photo of this exercise, or of its machine when we have no picture at all */
function useOwnPhoto(ex?: Exercise) {
  const own = usePhoto(ex?.id)
  const machine = usePhoto(ex && !ex.images.length ? `machine:${machineOf(ex)?.id}` : undefined)
  return own ?? machine
}

/** Thumbnail (first frame) in a circle */
export function ExerciseThumb({ ex, size = 48 }: { ex?: Exercise; size?: number }) {
  const [err, setErr] = useState(false)
  const own = useOwnPhoto(ex)
  const src = own ?? (ex?.images[0] && imgUrl(ex.images[0]))
  return (
    <div className="rounded-full bg-white overflow-hidden shrink-0 flex items-center justify-center" style={{ width: size, height: size }}>
      {src && !err ? (
        <img src={src} alt="" loading="lazy" className="w-full h-full object-cover" onError={() => setErr(true)} />
      ) : ex && ex.id in FIGURES ? <Figure id={ex.id} cover /> : (
        <Dumbbell size={size * 0.45} className="text-zinc-500" />
      )}
    </div>
  )
}

/** Large 3:2 still, for recognising the machine */
export function ExercisePhoto({ ex, photoId }: { ex?: Exercise; photoId?: string }) {
  const [err, setErr] = useState(false)
  const machinePhoto = usePhoto(photoId)
  const own = useOwnPhoto(ex)
  const src = machinePhoto ?? own ?? (ex?.images[0] && imgUrl(ex.images[0]))
  return (
    <div className="w-full aspect-[3/2] bg-card2 flex items-center justify-center overflow-hidden">
      {src && !err
        ? <img src={src} alt="" loading="lazy" className="w-full h-full object-cover" onError={() => setErr(true)} />
        : ex && ex.id in FIGURES ? <Figure id={ex.id} cover /> : <Dumbbell size={32} className="text-muted" />}
    </div>
  )
}

/**
 * Start and end photo blended into a loop. The start frame stays opaque underneath, so the
 * background never flashes through, and the loop only starts once both photos are loaded.
 */
export function ExerciseAnimation({ ex, className = '' }: { ex: Exercise; className?: string }) {
  const [playing, setPlaying] = useState(true)
  const [loaded, setLoaded] = useState<string[]>([])
  const own = useOwnPhoto(ex)
  const [start, end] = own ? [own] : ex.images.map(imgUrl)
  const ready = loaded.includes(start) && loaded.includes(end)
  const onLoad = (p: string) => setLoaded((l) => (l.includes(p) ? l : [...l, p]))
  if (!start && ex.id in FIGURES)
    return (
      <button aria-label={playing ? 'Pause' : 'Play'} className={`relative w-full aspect-[3/2] overflow-hidden block ${className}`} onClick={() => setPlaying((p) => !p)}>
        <Figure id={ex.id} playing={playing} />
        <span className="absolute top-3 right-3 w-9 h-9 rounded-full bg-zinc-500/70 text-white flex items-center justify-center">
          {playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
        </span>
      </button>
    )
  if (!start)
    return (
      <div className={`bg-card2 flex items-center justify-center aspect-[3/2] ${className}`}>
        <div className="text-center text-muted text-sm"><Dumbbell size={56} className="mx-auto mb-2" />Belum ada foto</div>
      </div>
    )
  return (
    <button aria-label={playing ? 'Pause' : 'Play'} className={`relative bg-card2 w-full aspect-[3/2] overflow-hidden block ${className}`} onClick={() => setPlaying((p) => !p)}>
      <img src={start} alt={ex.name} onLoad={() => onLoad(start)} className="absolute inset-0 w-full h-full object-contain" />
      {end && (
        <img
          src={end}
          alt=""
          onLoad={() => onLoad(end)}
          className={`absolute inset-0 w-full h-full object-contain ${ready ? 'rep-frame' : 'opacity-0'}`}
          style={{ animationPlayState: playing ? 'running' : 'paused' }}
        />
      )}
      {end && (
        <span className="absolute top-3 right-3 w-9 h-9 rounded-full bg-zinc-500/70 text-white flex items-center justify-center">
          {playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
        </span>
      )}
    </button>
  )
}
