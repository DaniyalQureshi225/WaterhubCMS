'use client'

import { useEffect, useRef } from 'react'
import { AlertTriangle, X, Loader2 } from 'lucide-react'
import { getApiErrorMessage } from '@/utils/subscriptionNormalizer'

export default function DeleteServiceDialog({ service, onClose, onConfirm, isPending, error }) {
  const cancelRef = useRef(null)
  const pendingRef = useRef(Boolean(isPending))
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    pendingRef.current = Boolean(isPending)
  }, [isPending])

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    if (!service) return undefined

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    cancelRef.current?.focus()

    function handleKeyDown(event) {
      if (event.key === 'Escape' && !pendingRef.current) {
        onCloseRef.current?.()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [service])

  if (!service) return null

  const errorMessage = error ? getApiErrorMessage(error, 'Failed to delete service') : null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/40"
        aria-hidden="true"
        onClick={() => {
          if (!isPending) onClose()
        }}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-service-title"
        aria-describedby="delete-service-description"
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
      >
        <div className="flex items-start gap-4 p-6">
          <div className="w-11 h-11 rounded-full bg-red-50 flex items-center justify-center flex-shrink-0">
            <AlertTriangle size={22} className="text-red-600" aria-hidden="true" />
          </div>
          <div className="flex-1 min-w-0">
            <h2 id="delete-service-title" className="text-lg font-semibold text-slate-900">
              Delete Service
            </h2>
            <p id="delete-service-description" className="text-sm text-slate-600 mt-2">
              Are you sure you want to delete{' '}
              <strong className="text-slate-900">&ldquo;{service.name}&rdquo;</strong>? This action
              cannot be undone and its image will be removed.
            </p>
            {errorMessage && (
              <div
                role="alert"
                className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
              >
                {errorMessage}
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            aria-label="Close"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex items-center justify-end gap-3 px-6 py-4 bg-slate-50 border-t border-slate-200">
          <button
            ref={cancelRef}
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="px-4 py-2.5 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isPending}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium shadow-lg shadow-red-600/20 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isPending && <Loader2 size={15} className="animate-spin" aria-hidden="true" />}
            {isPending ? 'Deleting...' : 'Delete Service'}
          </button>
        </div>
      </div>
    </div>
  )
}
