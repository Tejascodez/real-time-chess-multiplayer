import { Modal } from '../UI/Modal'
import { useGameStore } from '../../store/gameStore'

const PIECES = [
  { value: 'q', name: 'Queen'  },
  { value: 'r', name: 'Rook'   },
  { value: 'b', name: 'Bishop' },
  { value: 'n', name: 'Knight' },
]

const GLYPHS = {
  WHITE: { q: '♕', r: '♖', b: '♗', n: '♘' },
  BLACK: { q: '♛', r: '♜', b: '♝', n: '♞' },
}

export function PromotionModal({ isOpen, onSelect, onClose }) {

  const { assignedColor } = useGameStore()
  const glyphs = GLYPHS[assignedColor] ?? GLYPHS.WHITE

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <p className="eyebrow text-center mb-2">Pawn promotion</p>
      <h2 className="text-2xl font-black text-center mb-6">Choose a piece</h2>
      <div className="grid grid-cols-4 gap-3">
        {PIECES.map(({ value, name }, i) => (
          <button
            key={value}
            onClick={() => onSelect(value)}
            autoFocus={i === 0}
            className="group flex flex-col items-center gap-1.5 py-4 rounded-xl
                       bg-primary border border-line
                       hover:border-accent/70 hover:bg-accent/10 transition-all duration-200"
          >
            <span className="text-5xl leading-none text-ink transition-transform group-hover:-translate-y-0.5">
              {glyphs[value]}
            </span>
            <span className="text-xs text-ink-dim">{name}</span>
          </button>
        ))}
      </div>
    </Modal>
  )
}
