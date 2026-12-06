import { useState } from 'react'
import { useGameStore } from '../../store/gameStore'
import { useWS } from '../../context/WebSocketContext'
import { generatePlayerId } from '../../utils/chessUtils'
import { Avatar } from '../UI/AppShell'

// Board previews (rank 8 → rank 1). Lowercase = black, uppercase = white.
const PREVIEWS = [
  {
    title: 'Create a room',
    text: 'Start a game and you get a private room ID.',
    icon: '①',
    position: ['rnbqkbnr', 'pppppppp', '........', '........', '........', '........', 'PPPPPPPP', 'RNBQKBNR'],
    light: '#e9dcc3', dark: '#a98260',
  },
  {
    title: 'Share the ID',
    text: 'Send it to a friend — they join from this page.',
    icon: '②',
    position: ['r.bqkb.r', 'pppp.ppp', '..n..n..', '....p...', '..B.P...', '.....N..', 'PPPP.PPP', 'RNBQK..R'],
    light: '#dfe3e6', dark: '#8d9aa5',
  },
  {
    title: 'Play live',
    text: '10 minutes each, move list, one undo per side.',
    icon: '③',
    position: ['......k.', '.....pp.', '........', '........', '........', '........', '.....PPP', '......K.'],
    light: '#e6e2d3', dark: '#7f8f6e',
  },
]

const GLYPH = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' }

function MiniBoard({ position, light, dark }) {
  return (
    <div className="grid grid-cols-8 grid-rows-8 aspect-square w-full overflow-hidden rounded-t-xl">
      {position.flatMap((rank, r) =>
        [...rank].map((ch, f) => {
          const isWhite = ch !== '.' && ch === ch.toUpperCase()
          return (
            <div
              key={`${r}-${f}`}
              className="flex items-center justify-center select-none"
              style={{ background: (r + f) % 2 ? dark : light }}
            >
              {ch !== '.' && (
                <span
                  className="text-[clamp(0.9rem,2.1vw,1.7rem)] leading-none"
                  style={{
                    color: isWhite ? '#fbfaf7' : '#24211d',
                    textShadow: isWhite ? '0 0 1px #3b342b, 0 1px 0 #3b342b' : 'none',
                  }}
                >
                  {GLYPH[ch.toLowerCase()]}
                </span>
              )}
            </div>
          )
        })
      )}
    </div>
  )
}

export function LandingPage() {
  const [username, setUsername]   = useState(() => useGameStore.getState().username || '')
  const [roomInput, setRoomInput] = useState('')
  const [loading, setLoading]     = useState(false)

  const { setIdentity } = useGameStore()
  const { connect, subscribeToRoom, sendJoin, stompClient } = useWS()

  const handleStart = (joinRoomId = null) => {
    if (!username.trim() || loading) return
    setLoading(true)

    const playerId = generatePlayerId()
    setIdentity(playerId, username)

    if (stompClient.current?.connected) {
      if (joinRoomId) subscribeToRoom(stompClient.current, joinRoomId)
      setTimeout(() => sendJoin(joinRoomId ?? null, playerId, username), 100)
      return
    }

    connect((client) => {
      if (joinRoomId) subscribeToRoom(client, joinRoomId)
      setTimeout(() => sendJoin(joinRoomId ?? null, playerId, username), 100)
    })
  }

  const hasUser = username.trim().length > 0
  const hasRoom = roomInput.trim().length > 0

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-8 sm:py-8">

      {/* Profile row */}
      <div className="flex items-center justify-between gap-4 mb-6 animate-fade-up">
        <div className="flex items-center gap-3 min-w-0">
          <Avatar name={username} size="h-12 w-12 text-xl" />
          <div className="min-w-0">
            <p className="text-2xl font-black truncate">{username.trim() || 'Welcome, guest'}</p>
            <p className="text-sm font-bold text-ink-faint">Real-time multiplayer chess</p>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-2 text-ink-dim font-extrabold">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full rounded-full bg-accent-light opacity-60 animate-ping" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-accent-light" />
          </span>
          Live
        </div>
      </div>

      <div className="card p-3 sm:p-4 grid gap-3 sm:gap-4 lg:grid-cols-[minmax(300px,380px)_1fr] animate-fade-up [animation-delay:80ms]">

        {/* ── Play panel ─────────────────────────────────── */}
        <div className="flex flex-col gap-4 rounded-xl bg-primary/40 p-4 sm:p-5">
          <h2 className="text-2xl font-black">Play Online</h2>

          <div>
            <label htmlFor="username" className="eyebrow block mb-2">Your name</label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleStart(null)}
              placeholder="Enter a username"
              maxLength={24}
              autoFocus
              className="field"
            />
          </div>

          <div className="flex items-center gap-3" aria-label="Time control">
            <span className="chip chip-active">⏱ 10 min</span>
            <span className="text-sm font-bold text-ink-faint">Rapid · each side</span>
          </div>

          <button
            onClick={() => handleStart(null)}
            disabled={!hasUser || loading}
            className="btn btn-primary w-full py-4 text-xl"
          >
            {loading ? (
              <>
                <span className="h-5 w-5 rounded-full border-[3px] border-white/30 border-t-white animate-spin" />
                Connecting…
              </>
            ) : (
              'Start Game'
            )}
          </button>
          {!hasUser && (
            <p className="-mt-1 text-center text-xs font-bold text-ink-faint">Enter your name to start or join.</p>
          )}

          <div className="mt-2 rounded-xl bg-surface-2/60 p-4">
            <p className="flex items-center gap-2 text-lg font-black mb-3">
              <span className="text-2xl">🤝</span> Play a Friend
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                value={roomInput}
                onChange={(e) => setRoomInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && hasRoom && handleStart(roomInput.trim())}
                placeholder="Paste room ID"
                aria-label="Room ID"
                className="field flex-1 min-w-0 font-mono text-sm"
              />
              <button
                onClick={() => handleStart(roomInput.trim())}
                disabled={!hasUser || !hasRoom || loading}
                className="btn btn-ghost px-5"
              >
                Join
              </button>
            </div>
          </div>
        </div>

        {/* ── Preview tiles ──────────────────────────────── */}
        <div className="grid gap-3 sm:gap-4 sm:grid-cols-3">
          {PREVIEWS.map((p) => (
            <div key={p.title} className="flex flex-col rounded-xl bg-surface-2/50 overflow-hidden">
              <MiniBoard position={p.position} light={p.light} dark={p.dark} />
              <div className="flex items-start gap-3 p-4">
                <span className="text-2xl leading-none text-accent-light font-black">{p.icon}</span>
                <div>
                  <p className="text-lg font-black leading-tight">{p.title}</p>
                  <p className="text-sm font-semibold text-ink-faint mt-1">{p.text}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  )
}
