import { useRef, useEffect, useMemo } from 'react'
import { Chess } from 'chess.js'
import { useGameStore } from '../store/gameStore'
import { formatMove } from '../utils/chessUtils'

/**
 * Convert UCI moves to SAN (e.g. "g1f3" → "Nf3") by replaying from the
 * starting position. If history doesn't start at the initial position
 * (e.g. after reconnecting mid-game), fall back to the simple formatter.
 */
function toSan(moves) {
  const chess = new Chess()
  const out = []
  try {
    for (const m of moves) {
      const res = chess.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] })
      out.push(res.san)
    }
    return out
  } catch {
    return moves.map(formatMove)
  }
}

export function MoveHistory() {

  const { moveHistory } = useGameStore()
  const scrollRef = useRef(null)

  // Auto-scroll to latest move
  useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [moveHistory])

  const san = useMemo(() => toSan(moveHistory), [moveHistory])

  // Group into pairs: [['e4','e5'], ['Nf3','Nc6'], ...]
  const pairs = []
  for (let i = 0; i < san.length; i += 2) {
    pairs.push([san[i], san[i + 1]])
  }
  const lastIdx = san.length - 1

  const cell = (text, idx) => (
    <span
      className={`px-2 py-1 rounded-md font-mono text-[0.85rem] transition-colors
        ${idx === lastIdx ? 'bg-accent/20 text-accent-light font-semibold' : 'text-ink'}`}
    >
      {text ?? ''}
    </span>
  )

  return (
    <div className="card p-4 sm:p-5 flex flex-col min-h-0 h-full">

      <div className="flex items-baseline justify-between mb-3 shrink-0">
        <h3 className="text-lg font-black">Moves</h3>
        {san.length > 0 && (
          <span className="text-xs text-ink-faint">{san.length} ply</span>
        )}
      </div>

      {pairs.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center py-10 text-ink-faint">
          <span className="text-3xl mb-2 opacity-60">♙</span>
          <p className="text-sm">No moves yet</p>
          <p className="text-xs mt-1">White moves first.</p>
        </div>
      ) : (
        <div ref={scrollRef} className="overflow-y-auto scrollbar-thin -mx-1 px-1 min-h-0 max-h-64 lg:max-h-none">
          {pairs.map(([white, black], i) => (
            <div
              key={i}
              className="grid grid-cols-[2.25rem_1fr_1fr] items-center rounded-lg py-0.5 odd:bg-white/[0.025]"
            >
              <span className="text-ink-faint text-xs font-mono pl-2">{i + 1}.</span>
              {cell(white, i * 2)}
              {cell(black, i * 2 + 1)}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
