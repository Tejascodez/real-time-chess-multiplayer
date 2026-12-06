import { useCallback, useEffect, useMemo, useState } from 'react'
import { Chessboard } from 'react-chessboard'
import { useGameStore } from '../../store/gameStore'
import { useChessGame } from '../../hooks/useChessGame'
import { findKingSquare } from '../../utils/chessUtils'
import { PromotionModal } from './PromotionModal'

const LAST_MOVE_COLOR    = 'rgba(230, 189, 80, 0.42)'
const SELECTED_COLOR     = 'rgba(230, 189, 80, 0.62)'
const LEGAL_DOT_COLOR    = 'rgba(30, 24, 16, 0.28)'
const LEGAL_CAPTURE_RING = 'rgba(30, 24, 16, 0.32)'

export function ChessBoard({ onMove }) {
  const { fen, errorMessage, moveHistory, inCheck, currentTurn, assignedColor } = useGameStore()
  const {
    chess,
    isMyTurn,
    boardOrientation,
    validateMove,
    getLegalMovesFrom,
    pendingPromotion,
    cancelPromotion,
    confirmPromotion,
  } = useChessGame()

  const [selectedSquare, setSelectedSquare] = useState(null)

  // Clear any in-progress selection whenever the position changes
  // (our move landed, opponent moved, or the game reset)
  useEffect(() => setSelectedSquare(null), [fen])

  const legalTargets = useMemo(
    () => (selectedSquare ? getLegalMovesFrom(selectedSquare) : []),
    [selectedSquare, getLegalMovesFrom]
  )

  const lastMove = useMemo(() => {
    const last = moveHistory[moveHistory.length - 1]
    return last ? { from: last.slice(0, 2), to: last.slice(2, 4) } : null
  }, [moveHistory])

  const checkedKingSquare = useMemo(() => {
    if (!inCheck) return null
    return findKingSquare(chess, currentTurn === 'WHITE' ? 'w' : 'b')
  }, [inCheck, currentTurn, chess])

  const squareStyles = useMemo(() => {
    const styles = {}

    if (lastMove) {
      styles[lastMove.from] = { backgroundColor: LAST_MOVE_COLOR }
      styles[lastMove.to]   = { backgroundColor: LAST_MOVE_COLOR }
    }

    if (checkedKingSquare) {
      styles[checkedKingSquare] = {
        ...styles[checkedKingSquare],
        background: 'radial-gradient(circle, rgba(239,68,68,0.85) 0%, rgba(239,68,68,0.35) 55%, transparent 80%)',
      }
    }

    if (selectedSquare) {
      styles[selectedSquare] = { ...styles[selectedSquare], backgroundColor: SELECTED_COLOR }
    }

    legalTargets.forEach((square) => {
      const isCapture = !!chess.get(square)
      styles[square] = {
        ...styles[square],
        backgroundImage: isCapture
          ? `radial-gradient(circle, transparent 60%, ${LEGAL_CAPTURE_RING} 62%)`
          : `radial-gradient(circle, ${LEGAL_DOT_COLOR} 26%, transparent 28%)`,
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'center',
      }
    })

    return styles
  }, [lastMove, checkedKingSquare, selectedSquare, legalTargets, chess])

  // ------------------------------------------------------------
  // Drag & drop
  // ------------------------------------------------------------
  const onDrop = useCallback(
    ({ sourceSquare, targetSquare }) => {
      if (!targetSquare) return false

      const result = validateMove(sourceSquare, targetSquare)

      if (result === 'invalid') return false

      // Promotion: hold the move until the player picks a piece
      if (result === 'promotion') return false

      onMove(sourceSquare, targetSquare, null)
      return true
    },
    [validateMove, onMove]
  )

  const canDrag = useCallback(() => isMyTurn(), [isMyTurn])

  // ------------------------------------------------------------
  // Click to select + click to move
  // ------------------------------------------------------------
  const onSquareClick = useCallback(
    ({ square, piece }) => {
      if (!isMyTurn()) return

      if (selectedSquare && legalTargets.includes(square)) {
        const result = validateMove(selectedSquare, square)
        setSelectedSquare(null)

        if (result === 'invalid') return
        if (result === 'promotion') return // PromotionModal takes over

        onMove(selectedSquare, square, null)
        return
      }

      const pieceColor = piece?.pieceType?.[0] === 'w' ? 'WHITE'
                        : piece?.pieceType?.[0] === 'b' ? 'BLACK'
                        : null

      setSelectedSquare(pieceColor === assignedColor ? square : null)
    },
    [selectedSquare, legalTargets, isMyTurn, validateMove, onMove, assignedColor]
  )

  const handlePromotionSelect = useCallback(
    (piece) => {
      const move = confirmPromotion(piece)
      if (move) onMove(move.from, move.to, move.promotion)
    },
    [confirmPromotion, onMove]
  )

  const chessboardOptions = {
    position: fen,
    boardOrientation,
    onPieceDrop: onDrop,
    onSquareClick,
    canDragPiece: canDrag,
    squareStyles,
    darkSquareStyle: { backgroundColor: '#a77b55' },
    lightSquareStyle: { backgroundColor: '#ecdcbc' },
    dropSquareStyle: { boxShadow: 'inset 0 0 0 4px rgba(255, 248, 230, 0.75)' },
    boardStyle: { borderRadius: 12, overflow: 'hidden' },
    darkSquareNotationStyle: { color: '#ecdcbc', fontWeight: 600 },
    lightSquareNotationStyle: { color: '#a77b55', fontWeight: 600 },
    animationDurationInMs: 200,
  }

  return (
    <div className="relative">
      {/* Error Message */}
      {errorMessage && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-10 animate-fade-up
                        rounded-full bg-red-500/95 text-white text-sm font-semibold
                        px-4 py-1.5 shadow-lg shadow-black/40 whitespace-nowrap">
          {errorMessage}
        </div>
      )}

      <Chessboard options={chessboardOptions} />

      <PromotionModal
        isOpen={!!pendingPromotion}
        onSelect={handlePromotionSelect}
        onClose={cancelPromotion}
      />
    </div>
  )
}
