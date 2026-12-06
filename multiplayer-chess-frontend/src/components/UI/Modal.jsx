import { useEffect } from 'react'

export function Modal({ isOpen, children, onClose }) {
  // Close on Escape
  useEffect(() => {
    if (!isOpen || !onClose) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 bg-black/65 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="card animate-pop p-7 sm:p-8 max-w-md w-full shadow-2xl shadow-black/60"
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  )
}
