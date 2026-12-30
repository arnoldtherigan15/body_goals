import { ChevronLeft } from 'lucide-react'
import { useEffect, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'

export function Header({ title, right, back = true, onBack }: { title?: ReactNode; right?: ReactNode; back?: boolean; onBack?: () => void }) {
  const nav = useNavigate()
  return (
    <div className="sticky top-0 z-30 bg-bg/90 backdrop-blur pt-safe">
      <div className="flex items-center justify-between px-4 h-14 gap-2">
        <div className="w-20">
          {back && (
            <button className="icon-btn" onClick={() => (onBack ? onBack() : nav(-1))} aria-label="Back">
              <ChevronLeft size={22} />
            </button>
          )}
        </div>
        <div className="font-semibold text-[17px] truncate text-center flex-1">{title}</div>
        <div className="w-20 flex justify-end gap-2">{right}</div>
      </div>
    </div>
  )
}

export function Page({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`px-4 pb-36 ${className}`}>{children}</div>
}

export function Sheet({ open, onClose, children, title }: { open: boolean; onClose: () => void; children: ReactNode; title?: ReactNode }) {
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prev }
  }, [open])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-card rounded-t-3xl pb-safe max-h-[85dvh] overflow-y-auto">
        <div className="w-10 h-1 bg-line rounded-full mx-auto mt-3 mb-2" />
        {title && <div className="px-5 pt-1 pb-3 font-semibold text-lg">{title}</div>}
        <div className="px-5 pb-6">{children}</div>
      </div>
    </div>
  )
}

export function SheetItem({ icon, label, onClick, danger }: { icon?: ReactNode; label: string; onClick: () => void; danger?: boolean }) {
  return (
    <button onClick={onClick} className={`w-full flex items-center gap-3 py-3.5 text-left active:opacity-60 ${danger ? 'text-bad' : ''}`}>
      {icon}
      <span className="font-medium">{label}</span>
    </button>
  )
}

export function Empty({ icon, text, children }: { icon?: ReactNode; text: string; children?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center justify-center text-center py-10 px-6 gap-3 text-muted">
      {icon}
      <div>{text}</div>
      {children}
    </div>
  )
}

export function Stat({ label, value, accent }: { label: string; value: ReactNode; accent?: boolean }) {
  return (
    <div className="min-w-0">
      <div className="text-xs text-muted">{label}</div>
      <div className={`font-semibold truncate ${accent ? 'text-accent2' : ''}`}>{value}</div>
    </div>
  )
}

export function Segmented<T extends string>({ value, options, onChange }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="flex gap-2 overflow-x-auto no-scrollbar">
      {options.map((o) => (
        <button key={o.value} className={`chip ${value === o.value ? 'chip-on' : ''}`} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}
