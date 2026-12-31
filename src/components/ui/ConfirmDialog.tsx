import { X } from 'lucide-react'
import { createPortal } from 'react-dom'

interface ConfirmDialogProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  message: string
  confirmText?: string
  cancelText?: string
  variant?: 'danger' | 'primary'
  isLoading?: boolean
}

export function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'primary',
  isLoading = false,
}: ConfirmDialogProps) {
  if (!isOpen) return null

  const overlayRef = document.getElementById('confirm-dialog-overlay')

  const dialog = (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
      <div
        className="fixed inset-0 bg-black/50"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative w-full max-w-md bg-[var(--color-surface)] rounded-xl shadow-xl p-6 animate-slide-up">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 rounded-lg hover:bg-[var(--color-surface-hover)] transition-colors"
          aria-label="Close"
        >
          <X className="w-5 h-5 text-[var(--color-text-muted)]" />
        </button>

        <h3 className="text-lg font-semibold text-[var(--color-text)] mb-2">{title}</h3>
        <p className="text-[var(--color-text-muted)] mb-6">{message}</p>

        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            disabled={isLoading}
            className="btn btn-secondary"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            disabled={isLoading}
            className={`btn ${variant === 'danger' ? 'bg-[var(--color-error)] hover:bg-[var(--color-error)]/90 text-white' : 'btn-primary'}`}
          >
            {isLoading ? 'Please wait...' : confirmText}
          </button>
        </div>
      </div>
    </div>
  )

  if (overlayRef) {
    return createPortal(dialog, overlayRef)
  }

  if (typeof document !== 'undefined' && !document.getElementById('confirm-dialog-overlay')) {
    const div = document.createElement('div')
    div.id = 'confirm-dialog-overlay'
    document.body.appendChild(div)
    return createPortal(dialog, div)
  }

  return null
}