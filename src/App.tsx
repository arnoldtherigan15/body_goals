import { Dumbbell, Home as HomeIcon, PersonStanding, User } from 'lucide-react'
import { useEffect, useLayoutEffect, useState } from 'react'
import { NavLink, Route, Routes, useLocation, useNavigate, useNavigationType } from 'react-router-dom'
import { useActive } from './lib/active'
import { fmtClock } from './lib/stats'
import ActiveWorkoutPage from './pages/ActiveWorkout'
import CreateExercise from './pages/CreateExercise'
import ExerciseDetail from './pages/ExerciseDetail'
import Exercises from './pages/Exercises'
import Explore, { ProgramDetail } from './pages/Explore'
import Gym from './pages/Gym'
import Home from './pages/Home'
import Profile from './pages/Profile'
import RoutineDetail from './pages/RoutineDetail'
import RoutineEditor from './pages/RoutineEditor'
import WorkoutDetail from './pages/WorkoutDetail'
import WorkoutTab from './pages/WorkoutTab'

export default function App() {
  const loc = useLocation()
  useScrollMemory()
  const hideNav = loc.pathname.startsWith('/active') || loc.pathname.includes('/edit') || loc.pathname === '/routine-new' || loc.pathname === '/exercise-new'

  return (
    <div className="max-w-lg mx-auto min-h-dvh">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/workout" element={<WorkoutTab />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/program/:id" element={<ProgramDetail />} />
        <Route path="/routine-new" element={<RoutineEditor />} />
        <Route path="/routine/:id" element={<RoutineDetail />} />
        <Route path="/routine/:id/edit" element={<RoutineEditor />} />
        <Route path="/active" element={<ActiveWorkoutPage />} />
        <Route path="/gym" element={<Gym />} />
        <Route path="/exercises" element={<Exercises />} />
        <Route path="/exercise-new" element={<CreateExercise />} />
        <Route path="/exercise/:id" element={<ExerciseDetail />} />
        <Route path="/history/:id" element={<WorkoutDetail />} />
        <Route path="/profile" element={<Profile />} />
      </Routes>
      {!hideNav && <ActiveBar />}
      {!hideNav && <BottomNav />}
    </div>
  )
}

const scrollPos = new Map<string, number>()
history.scrollRestoration = 'manual'

/** New pages open at the top; going back returns to where you were. */
function useScrollMemory() {
  const { key } = useLocation()
  const type = useNavigationType()
  useLayoutEffect(() => {
    const y = type === 'POP' ? scrollPos.get(key) ?? 0 : 0
    let frame = 0
    let tries = 0
    const restore = () => {
      window.scrollTo(0, y)
      // content comes from IndexedDB, so the page may still be too short
      if (Math.abs(window.scrollY - y) > 1 && ++tries < 30) frame = requestAnimationFrame(restore)
    }
    restore()
    const stop = () => cancelAnimationFrame(frame)
    const onScroll = () => scrollPos.set(key, window.scrollY)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('touchstart', stop, { passive: true })
    return () => {
      stop()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('touchstart', stop)
    }
  }, [key, type])
}

function BottomNav() {
  const items = [
    { to: '/', label: 'Home', icon: HomeIcon },
    { to: '/workout', label: 'Workout', icon: Dumbbell },
    { to: '/exercises', label: 'Muscles', icon: PersonStanding },
    { to: '/profile', label: 'Profile', icon: User },
  ]
  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 pointer-events-none">
      <div className="max-w-lg mx-auto px-5 pb-[max(env(safe-area-inset-bottom),12px)]">
        <div className="pointer-events-auto flex justify-between bg-card2/85 backdrop-blur-xl border border-edge rounded-full p-1.5 shadow-2xl">
          {items.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex-1 flex flex-col items-center gap-0.5 py-2 rounded-full text-[11px] font-medium transition-colors ${isActive ? 'bg-pill text-accent2' : 'text-ink'}`
              }
            >
              <Icon size={22} />
              {label}
            </NavLink>
          ))}
        </div>
      </div>
    </nav>
  )
}

function ActiveBar() {
  const { active } = useActive()
  const nav = useNavigate()
  const [, tick] = useState(0)
  useEffect(() => {
    const t = setInterval(() => tick((x) => x + 1), 1000)
    return () => clearInterval(t)
  }, [])
  if (!active) return null
  return (
    <button
      onClick={() => nav('/active')}
      className="fixed z-40 inset-x-0 mx-auto max-w-lg px-5 bottom-[calc(max(env(safe-area-inset-bottom),12px)+76px)]"
    >
      <div className="bg-accent rounded-2xl px-4 py-3 flex items-center justify-between shadow-xl">
        <div className="text-left">
          <div className="text-xs opacity-80">Workout in progress</div>
          <div className="font-semibold">{active.name}</div>
        </div>
        <div className="font-mono font-semibold text-lg">{fmtClock((Date.now() - active.startedAt) / 1000)}</div>
      </div>
    </button>
  )
}
