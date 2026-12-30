import { useLiveQuery } from 'dexie-react-hooks'
import { Video } from 'lucide-react'
import { useState } from 'react'
import { db, setSetting } from '../lib/db'

type Parsed = { kind: 'youtube'; id: string } | { kind: 'file'; url: string; host: string }

export function parseVideo(input: string): Parsed | null {
  let u: URL
  try { u = new URL(input.trim()) } catch { return null }
  if (u.protocol !== 'https:') return null
  const host = u.hostname.replace(/^(www|m)\./, '')
  if (host === 'youtu.be' || host === 'youtube.com' || host === 'youtube-nocookie.com') {
    const id = host === 'youtu.be' ? u.pathname.slice(1) : u.searchParams.get('v') ?? u.pathname.match(/^\/(?:shorts|embed)\/([^/]+)/)?.[1]
    return id && /^[\w-]{11}$/.test(id) ? { kind: 'youtube', id } : null
  }
  return /\.(mp4|webm|mov|m4v)$/i.test(u.pathname) ? { kind: 'file', url: u.href, host } : null
}

/** A video link the user attached to an exercise. Streamed from its source, never stored or cached by the app. */
export default function ExerciseVideo({ exerciseId }: { exerciseId: string }) {
  const key = `video:${exerciseId}`
  const saved = useLiveQuery(async () => (await db.settings.get(key))?.value as string | undefined, [key])
  const [editing, setEditing] = useState(false)
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [failedUrl, setFailedUrl] = useState('')
  const video = saved ? parseVideo(saved) : null

  const save = async () => {
    if (!parseVideo(text)) return setError('Pakai link YouTube, atau link langsung ke file video (https, .mp4 / .webm).')
    await setSetting(key, text.trim())
    setEditing(false); setError(''); setFailedUrl('')
  }

  return (
    <div className="mt-6">
      {video?.kind === 'youtube' && (
        <iframe
          className="w-full aspect-video rounded-xl"
          src={`https://www.youtube-nocookie.com/embed/${video.id}?playsinline=1&rel=0`}
          title="Exercise video"
          referrerPolicy="strict-origin-when-cross-origin"
          allow="encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
        />
      )}
      {video?.kind === 'file' && (
        <>
          <video key={video.url} className="w-full rounded-xl bg-black" src={video.url} controls loop muted playsInline preload="metadata" onError={() => setFailedUrl(video.url)} />
          {failedUrl === video.url && <div className="text-sm text-warn mt-2">Video nggak bisa diputar. Cek internet, atau situsnya memang menolak diputar dari app lain.</div>}
          <div className="text-xs text-muted mt-2">
            Video: {video.host.endsWith('musclewiki.com')
              ? <a className="text-accent2" href="https://musclewiki.com" target="_blank" rel="noreferrer">MuscleWiki.com</a>
              : video.host}
          </div>
        </>
      )}
      {editing ? (
        <div className="card p-4 mt-3">
          <input className="field" type="url" inputMode="url" aria-label="Video link" placeholder="https://..." value={text} onChange={(e) => setText(e.target.value)} />
          {error && <div className="text-sm text-bad mt-2">{error}</div>}
          <div className="grid grid-cols-2 gap-2 mt-3">
            <button className="btn-secondary" onClick={() => { setEditing(false); setError('') }}>Cancel</button>
            <button className="btn-primary" onClick={save}>Save</button>
          </div>
          {saved && <button className="w-full text-bad pt-4" onClick={async () => { await db.settings.delete(key); setEditing(false) }}>Hapus video</button>}
        </div>
      ) : (
        <button className="btn-secondary w-full mt-3 flex items-center justify-center gap-2" onClick={() => { setText(saved ?? ''); setEditing(true) }}>
          <Video size={16} /> {saved ? 'Ganti video' : 'Tambah video (tempel link)'}
        </button>
      )}
    </div>
  )
}
