import { NavLink } from 'react-router-dom'
import { useGameStore } from '../../store/gameStore'

function Avatar({ name, size = 'h-8 w-8 text-sm' }) {
  return (
    <span className={`${size} shrink-0 rounded-md bg-surface-hover flex items-center justify-center font-black text-ink-dim uppercase`}>
      {name?.trim()?.[0] ?? '♟'}
    </span>
  )
}

export { Avatar }

/**
 * App frame: fixed left sidebar on desktop, compact top bar on mobile.
 */
export function AppShell({ children }) {
  const { username, roomId, roomStatus } = useGameStore()
  const hasLiveGame = roomId && (roomStatus === 'IN_PROGRESS' || roomStatus === 'WAITING_FOR_PLAYER')

  const navItem = ({ isActive }) =>
    `flex items-center gap-3 rounded-lg px-3 py-2.5 text-[1.05rem] font-extrabold transition-colors
     ${isActive ? 'bg-white/[0.06] text-ink' : 'text-ink-dim hover:bg-white/[0.04] hover:text-ink'}`

  return (
    <div className="min-h-screen lg:pl-56">

      {/* Sidebar (desktop) */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 w-56 flex-col bg-sidebar px-3 py-5">
        <NavLink to="/" className="flex items-center gap-2 px-2 mb-8">
          <span className="h-9 w-9 rounded-lg bg-accent flex items-center justify-center text-2xl text-white shadow-[0_3px_0_0_var(--color-accent-deep)]">
            ♞
          </span>
          <span className="text-2xl font-black tracking-tight">
            Knight<span className="text-accent-light">Room</span>
          </span>
        </NavLink>

        <nav className="flex flex-col gap-1">
          <NavLink to="/" end className={navItem}>
            <span className="w-6 text-center text-xl">♟</span> Play
          </NavLink>
          {hasLiveGame && (
            <NavLink to={`/game/${roomId}`} className={navItem}>
              <span className="w-6 text-center text-xl">⏱</span>
              Current game
              <span className="ml-auto h-2 w-2 rounded-full bg-accent-light animate-pulse" />
            </NavLink>
          )}
        </nav>

        <div className="mt-auto flex items-center gap-3 rounded-lg px-2 py-2">
          <Avatar name={username} />
          <span className="truncate font-extrabold text-ink-dim">{username || 'Guest'}</span>
        </div>
      </aside>

      {/* Top bar (mobile) */}
      <header className="lg:hidden flex items-center justify-between bg-sidebar px-4 py-3">
        <NavLink to="/" className="flex items-center gap-2">
          <span className="h-8 w-8 rounded-lg bg-accent flex items-center justify-center text-xl text-white">♞</span>
          <span className="text-xl font-black tracking-tight">Knight<span className="text-accent-light">Room</span></span>
        </NavLink>
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-ink-dim truncate max-w-[30vw]">{username || 'Guest'}</span>
          <Avatar name={username} />
        </div>
      </header>

      <main>{children}</main>
    </div>
  )
}
