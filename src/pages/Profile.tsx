import { useLiveQuery } from 'dexie-react-hooks'
import { Download, Moon, Sun, Trash2, Upload } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { TrendChart } from '../components/Charts'
import { Page, Stat } from '../components/ui'
import { db, exportAll, getSetting, importAll, setSetting } from '../lib/db'
import { useTheme } from '../lib/theme'
import { fmtDate, fmtDuration, fmtKg, fmtNum, workoutVolume } from '../lib/stats'

export default function Profile() {
  const workouts = useLiveQuery(() => db.workouts.toArray(), []) ?? []
  const weights = useLiveQuery(() => db.bodyweights.orderBy('date').toArray(), []) ?? []
  const weeklyTarget = useLiveQuery(() => getSetting('weeklyTarget', 3), []) ?? 3
  const name = useLiveQuery(() => getSetting('name', ''), []) ?? ''
  const [theme, setTheme] = useTheme()
  const [bw, setBw] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  const totalVol = workouts.reduce((t, w) => t + workoutVolume(w), 0)
  const totalTime = workouts.reduce((t, w) => t + (w.endedAt - w.startedAt) / 1000, 0)
  const lastBackup = useLiveQuery(() => getSetting<number>('lastBackup', 0), []) ?? 0

  const doExport = async () => {
    const data = await exportAll()
    const blob = new Blob([JSON.stringify(data)], { type: 'application/json' })
    const file = new File([blob], `body-goals-backup-${new Date().toISOString().slice(0, 10)}.json`, { type: 'application/json' })
    if (navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file], title: 'Body Goals backup' }) } catch { return }
    } else {
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click()
    }
    await setSetting('lastBackup', Date.now())
  }
  const doImport = async (f: File) => {
    try {
      const data = JSON.parse(await f.text())
      if (!confirm('Import akan MENGGANTI semua data di device ini. Lanjut?')) return
      await importAll(data)
      alert('Import berhasil ✅')
    } catch (e) { alert(`Gagal import: ${(e as Error).message}`) }
  }

  return (
    <div>
      <div className="pt-safe px-4"><h1 className="text-3xl font-bold mt-3 mb-5">Profile</h1></div>
      <Page className="space-y-4">
        <div className="card p-4 flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-accent flex items-center justify-center text-2xl font-bold">{(name || 'Me').slice(0, 1).toUpperCase()}</div>
          <input className="bg-transparent text-xl! font-semibold outline-none flex-1 min-w-0" placeholder="Your name" value={name} onChange={(e) => setSetting('name', e.target.value)} />
        </div>

        <div className="card p-4 grid grid-cols-3 gap-2">
          <Stat label="Workouts" value={workouts.length} />
          <Stat label="Total volume" value={fmtKg(Math.round(totalVol))} />
          <Stat label="Total time" value={fmtDuration(totalTime)} />
        </div>

        <div className="card p-4">
          <div className="font-semibold mb-2">Weekly target</div>
          <div className="flex gap-2">
            {[2, 3, 4, 5, 6].map((n) => (
              <button key={n} className={`chip flex-1 ${weeklyTarget === n ? 'chip-on' : ''}`} onClick={() => setSetting('weeklyTarget', n)}>{n}x</button>
            ))}
          </div>
        </div>

        <div className="card p-4">
          <div className="font-semibold mb-3">Body weight</div>
          <div className="flex gap-2 mb-3">
            <input className="field" inputMode="decimal" placeholder="kg hari ini" value={bw} onChange={(e) => setBw(e.target.value)} />
            <button
              className="btn-primary py-2"
              onClick={async () => { const kg = Number(bw.replace(',', '.')); if (kg > 0) { await db.bodyweights.add({ date: Date.now(), kg }); setBw('') } }}
            >Log</button>
          </div>
          <TrendChart data={weights.map((w) => ({ date: w.date, value: w.kg }))} unit="kg" height={170} />
          {weights.length > 0 && (
            <div className="mt-3 max-h-40 overflow-y-auto text-sm">
              {[...weights].reverse().map((w) => (
                <div key={w.id} className="flex justify-between items-center py-1.5 border-b border-line/50">
                  <span className="text-muted">{fmtDate(w.date)}</span>
                  <span className="flex items-center gap-3">{fmtNum(w.kg)} kg <button onClick={() => db.bodyweights.delete(w.id!)} className="text-muted"><Trash2 size={14} /></button></span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card p-4 flex items-center justify-between">
          <div className="flex items-center gap-3 font-semibold">
            {theme === 'dark' ? <Moon size={20} /> : <Sun size={20} />} Dark mode
          </div>
          <button
            role="switch"
            aria-checked={theme === 'dark'}
            aria-label="Dark mode"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className={`w-14 h-8 rounded-full p-1 transition-colors ${theme === 'dark' ? 'bg-accent' : 'bg-muted'}`}
          >
            <span className={`block w-6 h-6 rounded-full bg-white shadow transition-transform ${theme === 'dark' ? 'translate-x-6' : ''}`} />
          </button>
        </div>

        <div className="card p-4">
          <div className="font-semibold">Backup data</div>
          <div className="text-sm text-muted mt-1 mb-3">
            Semua data tersimpan di HP ini saja (tanpa akun). Export rutin biar aman kalau ganti HP / hapus browser.
            {lastBackup ? ` Backup terakhir: ${fmtDate(lastBackup)}.` : ' Belum pernah backup.'}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button className="btn-secondary flex items-center justify-center gap-2" onClick={doExport}><Download size={16} /> Export</button>
            <button className="btn-secondary flex items-center justify-center gap-2" onClick={() => fileRef.current?.click()}><Upload size={16} /> Import</button>
          </div>
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) doImport(f); e.target.value = '' }} />
        </div>

        <Link to="/explore" className="card p-4 block font-medium">📚 Programs & tips pemula</Link>

        <div className="text-xs text-muted text-center pt-4 leading-relaxed">
          Exercise images & instructions: free-exercise-db (public domain).<br />Body map: react-body-highlighter (MIT).
        </div>
      </Page>
    </div>
  )
}
