import { useLiveQuery } from 'dexie-react-hooks'
import { Camera, Trash2 } from 'lucide-react'
import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import { db } from './db'

/** The user's own photos, keyed by exercise id or `machine:<id>`. Stay on the device (and in backups). */
const PhotoCtx = createContext<Map<string, string>>(new Map())
export const usePhoto = (id?: string) => useContext(PhotoCtx).get(id ?? '')

export function PhotoProvider({ children }: { children: ReactNode }) {
  const rows = useLiveQuery(() => db.photos.toArray(), [])
  const map = useMemo(() => new Map(rows?.map((r) => [r.id, r.data])), [rows])
  return <PhotoCtx.Provider value={map}>{children}</PhotoCtx.Provider>
}

async function shrink(file: File): Promise<string> {
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    const k = Math.min(1, 1000 / Math.max(img.naturalWidth, img.naturalHeight))
    const c = document.createElement('canvas')
    c.width = Math.round(img.naturalWidth * k)
    c.height = Math.round(img.naturalHeight * k)
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
    return c.toDataURL('image/jpeg', 0.8)
  } finally {
    URL.revokeObjectURL(url)
  }
}

export function PhotoButton({ id, className = '' }: { id: string; className?: string }) {
  const has = !!usePhoto(id)
  const [error, setError] = useState('')
  return (
    <div className={className}>
      <div className="flex gap-2">
        <label className="flex-1 bg-card2 rounded-xl py-2.5 text-sm font-semibold flex items-center justify-center gap-2 active:opacity-80">
          <Camera size={16} /> {has ? 'Ganti foto' : 'Pakai foto sendiri'}
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={async (e) => {
              const f = e.target.files?.[0]
              e.target.value = ''
              if (!f) return
              try { await db.photos.put({ id, data: await shrink(f) }); setError('') } catch { setError('Foto nggak bisa dibuka. Coba foto lain.') }
            }}
          />
        </label>
        {has && <button aria-label="Hapus foto" className="bg-card2 rounded-xl px-4 text-bad" onClick={() => { if (confirm('Hapus foto ini?')) db.photos.delete(id) }}><Trash2 size={16} /></button>}
      </div>
      {error && <div className="text-sm text-bad mt-1">{error}</div>}
    </div>
  )
}
