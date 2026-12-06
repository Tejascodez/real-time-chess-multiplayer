import { useGameStore } from '../store/gameStore'

/**
 * One-line status strip shown above the board: whose turn it is,
 * check warnings, and opponent connection state.
 */
export function GameStatusBanner() {

  const { inCheck, gameStatus, currentTurn, assignedColor, roomStatus, opponentDisconnected } = useGameStore()

  if (roomStatus !== 'IN_PROGRESS' || gameStatus !== 'ONGOING') return null

  const myTurn = currentTurn === assignedColor

  let tone, icon, text
  if (opponentDisconnected) {
    tone = 'border-amber-400/40 bg-amber-400/10 text-amber-300'
    icon = '⚠'
    text = 'Opponent disconnected — waiting for them to reconnect…'
  } else if (inCheck && myTurn) {
    tone = 'border-red-500/50 bg-red-500/12 text-red-300'
    icon = '!'
    text = 'Your king is in check'
  } else if (inCheck) {
    tone = 'border-accent/40 bg-accent/10 text-accent-light'
    icon = '+'
    text = 'Check! Opponent must respond'
  } else if (myTurn) {
    tone = 'border-accent/40 bg-accent/10 text-accent-light'
    icon = '●'
    text = 'Your move'
  } else {
    tone = 'border-line bg-surface/70 text-ink-dim'
    icon = '…'
    text = 'Waiting for opponent’s move'
  }

  return (
    <div
      role="status"
      className={`animate-fade-up flex items-center justify-center gap-2 py-2 px-4 rounded-xl border text-sm font-semibold ${tone}`}
      key={text}
    >
      <span className="font-mono">{icon}</span>
      {text}
    </div>
  )
}
