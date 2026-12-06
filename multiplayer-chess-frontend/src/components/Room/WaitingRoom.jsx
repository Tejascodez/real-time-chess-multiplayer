import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useGameStore } from '../../store/gameStore'

export function WaitingRoom() {

  const { roomId, assignedColor, username } = useGameStore()
  const navigate = useNavigate()
  const [copied, setCopied] = useState(false)

  const copyRoomId = async () => {

    if (!roomId) return

    try {
      await navigator.clipboard.writeText(roomId)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch (err) {
      console.error('Failed to copy room ID', err)
    }
  }

  // Prevent rendering before room exists
  if (!roomId) {
    return (
      <div className="min-h-[85vh] flex flex-col items-center justify-center gap-4 text-ink-dim">
        <span className="h-8 w-8 rounded-full border-2 border-accent/30 border-t-accent animate-spin" />
        Loading room…
      </div>
    )
  }

  const isWhite = assignedColor === 'WHITE'

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4 sm:p-6">

      <div className="card animate-fade-up w-full max-w-md p-8 sm:p-10 text-center">

        {/* Pulsing piece */}
        <div className="relative mx-auto mb-7 h-20 w-20">
          <span className="absolute inset-0 rounded-full bg-accent/20 animate-ping [animation-duration:2s]" />
          <span className="absolute inset-0 rounded-full border border-accent/40" />
          <span className="relative flex h-full w-full items-center justify-center rounded-full bg-surface-2 text-4xl">
            {isWhite ? '♔' : '♚'}
          </span>
        </div>

        <p className="eyebrow mb-2">Room created</p>
        <h2 className="text-3xl font-black mb-2">
          Waiting for an opponent
        </h2>

        <p className="text-ink-dim mb-8">
          {username ? <>{username}, you</> : 'You'}’ll play as{' '}
          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-sm font-semibold align-middle
            ${isWhite ? 'bg-ink text-primary' : 'bg-black text-ink ring-1 ring-line'}`}>
            {isWhite ? 'White' : 'Black'}
          </span>
        </p>

        {/* Room ID */}
        <div className="text-left">
          <p className="eyebrow mb-2">Share this room ID</p>
          <div className="flex items-stretch gap-2">
            <code className="field flex-1 flex items-center font-mono text-sm text-accent-light break-all select-all">
              {roomId}
            </code>
            <button
              onClick={copyRoomId}
              className={`btn min-w-[92px] ${copied ? 'btn-ghost text-emerald-400 border-emerald-400/40' : 'btn-primary'}`}
            >
              {copied ? '✓ Copied' : 'Copy'}
            </button>
          </div>
        </div>

        <p className="text-ink-faint text-sm mt-6 mb-8">
          The game starts automatically when your friend joins.
        </p>

        <button
          onClick={() => navigate('/')}
          className="text-sm text-ink-faint hover:text-ink transition-colors"
        >
          ← Leave room
        </button>

      </div>
    </div>
  )
}
