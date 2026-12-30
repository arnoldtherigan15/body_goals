import { useState } from 'react'

export type Theme = 'dark' | 'light'
const KEY = 'bg.theme' // also read by the inline script in index.html, before first paint

const current = (): Theme => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')

export function useTheme() {
  const [theme, setState] = useState<Theme>(current)
  const setTheme = (t: Theme) => {
    document.documentElement.dataset.theme = t
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'light' ? '#f2f2f7' : '#000000')
    try { localStorage.setItem(KEY, t) } catch { /* ignore */ }
    setState(t)
  }
  return [theme, setTheme] as const
}
