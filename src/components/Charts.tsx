import { BarChart2 } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { fmtDate, fmtNum } from '../lib/stats'

export type Range = '1m' | '3m' | '1y' | 'all'
export const RANGES: { value: Range; label: string }[] = [
  { value: '1m', label: 'Last month' },
  { value: '3m', label: 'Last 3 months' },
  { value: '1y', label: 'Last year' },
  { value: 'all', label: 'All time' },
]
export function rangeStart(r: Range) {
  const d = new Date()
  if (r === '1m') d.setMonth(d.getMonth() - 1)
  else if (r === '3m') d.setMonth(d.getMonth() - 3)
  else if (r === '1y') d.setFullYear(d.getFullYear() - 1)
  else return 0
  return d.getTime()
}

export function RangeSelect({ value, onChange }: { value: Range; onChange: (r: Range) => void }) {
  return (
    <select className="bg-transparent text-accent2 font-medium text-right outline-none" value={value} onChange={(e) => onChange(e.target.value as Range)}>
      {RANGES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
    </select>
  )
}

const tick = { fill: 'var(--color-muted)', fontSize: 11 }

export function TrendChart({ data, unit = '', type = 'line', height = 200 }: { data: { date: number; value: number }[]; unit?: string; type?: 'line' | 'bar'; height?: number }) {
  if (!data.length)
    return (
      <div className="card flex flex-col items-center justify-center gap-3 text-muted" style={{ height }}>
        <BarChart2 size={44} strokeWidth={1.5} />
        No data in time period
      </div>
    )
  const common = {
    data,
    margin: { top: 12, right: 12, left: -12, bottom: 0 },
  }
  const axes = (
    <>
      <CartesianGrid stroke="var(--color-line)" vertical={false} />
      <XAxis dataKey="date" tick={tick} tickFormatter={(d) => fmtDate(d, { day: 'numeric', month: 'short' })} axisLine={false} tickLine={false} minTickGap={24} />
      <YAxis tick={tick} axisLine={false} tickLine={false} width={48} tickFormatter={(v) => fmtNum(v)} />
      <Tooltip
        contentStyle={{ background: 'var(--color-card2)', border: 'none', borderRadius: 12, color: 'var(--color-ink)' }}
        labelFormatter={(d) => fmtDate(Number(d))}
        formatter={(v) => [`${fmtNum(Number(v))} ${unit}`, '']}
        separator=""
      />
    </>
  )
  return (
    <div className="card pt-2 pr-1" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        {type === 'bar' ? (
          <BarChart {...common}>{axes}<Bar dataKey="value" fill="var(--color-accent)" radius={[6, 6, 0, 0]} maxBarSize={28} /></BarChart>
        ) : (
          <LineChart {...common}>{axes}<Line dataKey="value" stroke="var(--color-accent)" strokeWidth={2.5} dot={{ r: 3, fill: 'var(--color-accent)' }} type="monotone" /></LineChart>
        )}
      </ResponsiveContainer>
    </div>
  )
}
