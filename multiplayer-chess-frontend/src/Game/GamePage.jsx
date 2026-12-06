import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

import { useGameStore } from '../store/gameStore'
import { useWS } from '../context/WebSocketContext'

import { WaitingRoom } from '../components/Room/WaitingRoom'
import { ChessBoard } from '../components/Board/ChessBoard'
import { PlayerTimer } from '../components/Timer/PlayerTimer'
import { MoveHistory } from './MoveHistory'
import { GameStatusBanner } from './GameStatus'
import { Modal } from '../components/UI/Modal'

export function GamePage() {

  const { roomId: routeRoomId } = useParams()
  const navigate = useNavigate()
  const [showResignConfirm, setShowResignConfirm] = useState(false)
  const [showUndoConfirm, setShowUndoConfirm] = useState(false)
  const [copied, setCopied] = useState(false)

  const {
    playerId,
    username,
    roomId,
    roomStatus,
    assignedColor,
    gameOverInfo,
    moveHistory,
    whiteUndoUsed,
    blackUndoUsed,
  } = useGameStore()

  const {
    connect,
    subscribeToRoom,
    sendJoin,
    sendMove,
    sendResign,
    sendUndo,
    stompClient,
  } = useWS()

  const myUndoUsed = assignedColor === 'WHITE' ? whiteUndoUsed : blackUndoUsed
  const lastMoverColor = moveHistory.length % 2 === 1 ? 'WHITE' : 'BLACK'
  const canUndo =
    roomStatus === 'IN_PROGRESS' &&
    !myUndoUsed &&
    moveHistory.length > 0 &&
    lastMoverColor === assignedColor

  useEffect(() => {
    if (!routeRoomId || !playerId || !username) return

    if (stompClient.current?.connected) {
      subscribeToRoom(stompClient.current, routeRoomId)
      return
    }

    connect((client) => {
      subscribeToRoom(client, routeRoomId)
      setTimeout(() => {
        sendJoin(routeRoomId, playerId, username)
      }, 100)
    })
  }, [routeRoomId, playerId, username, connect, subscribeToRoom, sendJoin, stompClient])

  const handleMove = (from, to, promotion) => {
    if (!roomId || !playerId) return
    sendMove(roomId, playerId, from, to, promotion)
  }

  const handleResign = () => {
    if (!roomId || !playerId) return
    setShowResignConfirm(false)
    sendResign(roomId, playerId)
  }

  const handleUndo = () => {
    if (!roomId || !playerId) return
    setShowUndoConfirm(false)
    sendUndo(roomId, playerId)
  }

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

  const getGameOverMessage = () => {
    if (!gameOverInfo) return null

    const { gameStatus, reason, winnerPlayerId } = gameOverInfo

    if (gameStatus === 'STALEMATE' || gameStatus === 'DRAW_FIFTY_MOVE') {
      return { title: 'Draw', subtitle: reason === 'FIFTY_MOVE_RULE' ? 'Fifty-move rule' : 'Stalemate', isDraw: true }
    }

    const youWon = winnerPlayerId === playerId
    return {
      title: youWon ? 'Victory' : 'Defeat',
      subtitle: reason === 'CHECKMATE' ? 'Checkmate'
              : reason === 'RESIGN'    ? (youWon ? 'Opponent resigned' : 'You resigned')
              : reason === 'TIMEOUT'   ? (youWon ? 'Opponent ran out of time' : 'You ran out of time')
              : reason,
      isDraw: false,
      youWon,
    }
  }

  if (roomStatus === 'WAITING_FOR_PLAYER') {
    return <WaitingRoom />
  }

  const gameOver = getGameOverMessage()
  const opponentColor = assignedColor === 'WHITE' ? 'BLACK' : 'WHITE'

  return (
    <div className="text-ink">
      <div className="mx-auto w-full max-w-[1400px] px-4 py-4 sm:px-6 sm:py-5 flex flex-col gap-4">

        {/* Top bar */}
        <header className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 shrink-0">
            <span className="h-2.5 w-2.5 rounded-full bg-accent-light animate-pulse" />
            <span className="text-xl font-black">Live Game</span>
            <span className="hidden sm:inline chip py-1 px-2.5 text-sm">⏱ 10 min</span>
          </div>

          <button
            onClick={copyRoomId}
            title="Copy room ID"
            className="flex items-center gap-2 min-w-0 rounded-full border border-line bg-surface/70 pl-3 pr-1.5 py-1.5 hover:border-accent/40 transition-colors"
          >
            <span className="eyebrow hidden sm:inline">Room</span>
            <code className="text-xs sm:text-sm font-mono text-accent-light truncate max-w-[40vw] sm:max-w-xs">{roomId}</code>
            <span className={`text-xs rounded-full px-2 py-0.5 ${copied ? 'bg-emerald-400/15 text-emerald-300' : 'bg-white/5 text-ink-dim'}`}>
              {copied ? '✓' : 'Copy'}
            </span>
          </button>
        </header>

        {/* Board + sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-5 lg:gap-6 items-start">

          <div
            className="flex flex-col gap-3 mx-auto w-full"
            style={{ maxWidth: 'min(100%, calc(100vh - 15rem))' }}
          >
            <PlayerTimer color={opponentColor} />

            <div className="rounded-2xl p-1.5 sm:p-2 bg-gradient-to-b from-[#3a2f24] to-[#241d16] shadow-[0_30px_70px_-25px_rgba(0,0,0,0.9)] ring-1 ring-black/50">
              <ChessBoard onMove={handleMove} />
            </div>

            <PlayerTimer color={assignedColor} />
          </div>

          <aside className="flex flex-col gap-4 lg:h-[calc(100vh-5.5rem)] lg:min-h-96">
            <GameStatusBanner />

            <div className="flex-1 min-h-0">
              <MoveHistory />
            </div>

            <div className="grid grid-cols-2 gap-2 shrink-0">
              <button
                onClick={() => setShowUndoConfirm(true)}
                disabled={!canUndo}
                title={myUndoUsed ? "You've already used your undo" : 'Take back your last move (one-time use)'}
                className="btn btn-ghost"
              >
                ↶ Undo
                <span className="text-[0.7rem] font-normal text-ink-faint">{myUndoUsed ? 'used' : '1 left'}</span>
              </button>

              <button
                onClick={() => setShowResignConfirm(true)}
                disabled={roomStatus !== 'IN_PROGRESS'}
                className="btn btn-danger"
              >
                ⚑ Resign
              </button>
            </div>
          </aside>

        </div>

      </div>

      {/* Resign confirmation */}
      <Modal isOpen={showResignConfirm} onClose={() => setShowResignConfirm(false)}>
        <h2 className="text-2xl font-black text-center mb-2">Resign this game?</h2>
        <p className="text-ink-dim text-center text-sm mb-7">
          This counts as a loss and can’t be undone.
        </p>
        <div className="flex gap-3">
          <button onClick={() => setShowResignConfirm(false)} className="btn btn-ghost flex-1" autoFocus>
            Keep playing
          </button>
          <button onClick={handleResign} className="btn flex-1 bg-red-500/90 hover:bg-red-500 text-white">
            Resign
          </button>
        </div>
      </Modal>

      {/* Undo confirmation */}
      <Modal isOpen={showUndoConfirm} onClose={() => setShowUndoConfirm(false)}>
        <h2 className="text-2xl font-black text-center mb-2">Take back your move?</h2>
        <p className="text-ink-dim text-center text-sm mb-7">
          Each player gets one undo per game. After this, you won’t have any left.
        </p>
        <div className="flex gap-3">
          <button onClick={() => setShowUndoConfirm(false)} className="btn btn-ghost flex-1">
            Cancel
          </button>
          <button onClick={handleUndo} className="btn btn-primary flex-1" autoFocus>
            Undo move
          </button>
        </div>
      </Modal>

      {/* Game over overlay */}
      {gameOver && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="card shadow-2xl shadow-black/60 animate-pop relative overflow-hidden p-9 sm:p-10 text-center max-w-sm w-full">

            <div
              className={`absolute inset-x-0 -top-24 h-48 blur-3xl opacity-60 pointer-events-none
                ${gameOver.isDraw ? 'bg-sky-400/30' : gameOver.youWon ? 'bg-accent/50' : 'bg-red-500/25'}`}
            />

            <div className="relative">
              <div className={`mx-auto mb-5 h-20 w-20 rounded-2xl flex items-center justify-center text-5xl
                ${gameOver.isDraw
                  ? 'bg-sky-400/10 ring-1 ring-sky-400/30'
                  : gameOver.youWon
                    ? 'bg-gradient-to-b from-accent-light to-accent text-white shadow-lg shadow-accent/30'
                    : 'bg-white/5 ring-1 ring-line text-ink-dim'}`}
              >
                {gameOver.isDraw ? '½' : gameOver.youWon ? '♔' : '♚'}
              </div>

              <p className="eyebrow mb-1">{gameOver.subtitle}</p>
              <h2 className="text-4xl font-black mb-2">{gameOver.title}</h2>
              <p className="text-ink-dim text-sm mb-8">
                {gameOver.isDraw
                  ? 'Well played on both sides.'
                  : gameOver.youWon
                    ? 'Nicely done — that one’s yours.'
                    : 'Shake it off and go again.'}
                {' '}{moveHistory.length > 0 && <>Game lasted {Math.ceil(moveHistory.length / 2)} moves.</>}
              </p>

              <button onClick={() => navigate('/')} className="btn btn-primary w-full py-3.5" autoFocus>
                Back to lobby
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  )
}
