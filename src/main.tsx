import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import { registerSW } from 'virtual:pwa-register'
import './index.css'
import App from './App.tsx'
import { PhotoProvider } from './lib/photos.tsx'
import { ActiveWorkoutProvider } from './lib/active.tsx'

// iOS keeps installed apps in memory for days, so also look for a new version when the app is reopened.
// An update reloads the page, so skip it while something unsaved or a workout is on screen.
registerSW({
  immediate: true,
  onRegisteredSW(_url, reg) {
    document.addEventListener('visibilitychange', () => {
      const busy = /^#\/(active|routine-new|exercise-new|routine\/\d+\/edit)/.test(location.hash)
      if (document.visibilityState === 'visible' && !busy) reg?.update().catch(() => {})
    })
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <ActiveWorkoutProvider>
        <PhotoProvider><App /></PhotoProvider>
      </ActiveWorkoutProvider>
    </HashRouter>
  </StrictMode>,
)
