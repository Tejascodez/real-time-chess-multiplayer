import { useMemo } from 'react'
import { formatTime } from '../../utils/chessUtils'
import { useGameStore } from '../../store/gameStore'

const START_COUNTS = { p: 8, n: 2, b: 2, r: 2, q: 1 }
const VALUES       = { p: 1, n: 3, b: 3, r: 5, q: 9 }
const ORDER        = ['q', 'r', 'b', 'n', 'p']
// Solid glyphs; colored via CSS so they read on a dark background
const GLYPH        = { q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' }

/** Count pieces per side from the FEN placement field. */
function countPieces(fen) {
  const counts = { w: { p: 0, n: 0, b: 0, r: 0, q: 0 }, b: { p: 0, n: 0, b: 0, r: 0, q: 0 } }
  for (const ch of (fen?.split(' ')[0] ?? '')) {
    const lower = ch.toLowerCase()
    if (!(lower in START_COUNTS)) continue
    counts[ch === lower ? 'b' : 'w'][lower]++
  }
  return counts
}

export function PlayerTimer({ color }) {

  const { whiteTimeMs, blackTimeMs, currentTurn, assignedColor, username, fen, roomStatus } = useGameStore()

  const timeMs    = color === 'WHITE' ? whiteTimeMs : blackTimeMs
  const isActive  = currentTurn === color && roomStatus === 'IN_PROGRESS'
  const isMe      = assignedColor === color
  const isLow     = timeMs < 30_000 // under 30 seconds → red

  // Pieces this player has captured from the opponent, plus material lead
  const { captured, advantage } = useMemo(() => {
    const counts = countPieces(fen)
    const mine   = color === 'WHITE' ? 'w' : 'b'
    const theirs = mine === 'w' ? 'b' : 'w'
    const captured = []
    let myMat = 0, theirMat = 0
    for (const t of ORDER) {
      const lost = Math.max(0, START_COUNTS[t] - counts[theirs][t])
      for (let i = 0; i < lost; i++) captured.push(t)
      myMat    += counts[mine][t] * VALUES[t]
      theirMat += counts[theirs][t] * VALUES[t]
    }
    return { captured, advantage: myMat - theirMat }
  }, [fen, color])

  const capturedColor = color === 'WHITE' ? 'text-[#15120e]' : 'text-[#f5efe3]'
  const capturedShadow = color === 'WHITE'
    ? '0 0 1px rgba(255,255,255,0.6)'
    : '0 0 1px rgba(0,0,0,0.9)'

  return (
    <div className={`
      flex items-center justify-between gap-3 px-3 py-2.5 sm:px-4 rounded-2xl
      border transition-all duration-300
      ${isActive
        ? 'border-accent/50 bg-accent/[0.07] shadow-[0_0_0_1px_rgba(212,162,76,0.15),0_12px_30px_-14px_rgba(212,162,76,0.45)]'
        : 'border-line bg-surface/70'}
    `}>

      {/* Player */}
      <div className="flex items-center gap-3 min-w-0">
        <div className={`
          relative shrink-0 h-10 w-10 rounded-xl flex items-center justify-center text-2xl leading-none
          ${color === 'WHITE' ? 'bg-[#efe6d4] text-[#2a241c]' : 'bg-[#0b0a09] text-[#efe6d4] ring-1 ring-line'}
        `}>
          ♚
          {isActive && (
            <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-accent ring-2 ring-surface animate-pulse" />
          )}
        </div>

        <div className="min-w-0">
          <p className="text-sm font-semibold text-ink truncate">
            {isMe ? (username || 'You') : 'Opponent'}
            {isMe && <span className="ml-1.5 text-xs font-normal text-ink-faint">(you)</span>}
          </p>
          <div className="flex items-center gap-1.5 h-5">
            {captured.length > 0 ? (
              <span
                className={`text-[0.95rem] leading-none tracking-[-0.18em] ${capturedColor}`}
                style={{ textShadow: capturedShadow }}
                title="Captured pieces"
              >
                {captured.map((t) => GLYPH[t]).join('')}
              </span>
            ) : (
              <span className="text-xs text-ink-faint">
                {isActive ? (isMe ? 'Your move' : 'Thinking…') : color === 'WHITE' ? 'White' : 'Black'}
              </span>
            )}
            {advantage > 0 && (
              <span className="ml-1.5 text-xs font-semibold text-ink-dim">+{advantage}</span>
            )}
          </div>
        </div>
      </div>

      {/* Clock */}
      <div className={`
        shrink-0 rounded-xl px-3 sm:px-4 py-1.5 font-mono text-xl sm:text-2xl font-bold tabular-nums tracking-wide
        transition-colors duration-300
        ${isLow && isActive
          ? 'bg-red-500/15 text-red-400 ring-1 ring-red-500/50 animate-pulse'
          : isActive
            ? 'bg-ink text-primary'
            : 'bg-primary/70 text-ink-dim ring-1 ring-line'}
      `}>
        {formatTime(timeMs)}
      </div>

    </div>
  )
}
