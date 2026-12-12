'use client'

import { useState } from 'react'
import { X, CheckCircle, XCircle, Ban, AlertTriangle } from 'lucide-react'
import { formatCurrencyAmount } from '@/utils/subscriptionNormalizer'

export function ApproveApplicationModal({ application, isOpen, onClose, onConfirm, isSubmitting }) {
  if (!isOpen || !application) return null

  return (
    <>
      <div className="fixed inset-0 bg-black/40 z-50" onClick={() => !isSubmitting && onClose()} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div
          className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between px-6 h-[64px] border-b border-slate-200">
            <h2 className="text-lg font-semibold text-slate-900">Approve Application</h2>
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 disabled:opacity-50"
            >
              <X size={20} />
            </button>
          </div>

          <div className="p-6 space-y-4">
            <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
              <CheckCircle size={18} className="text-emerald-600 mt-0.5 flex-shrink-0" />
              <div className="text-sm text-emerald-900">
                <p className="font-medium">Confirm subscription approval</p>
                <p className="text-xs text-emerald-700 mt-1">
                  The backend will create a new ACTIVE subscription starting at approval time and preserve any existing paid subscription time via stacking.
                </p>
              </div>
            </div>

            <div className="bg-slate-50 rounded-xl p-4 space-y-2 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Seller</span>
                <span className="font-medium text-slate-900 text-right">{application.sellerName}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Phone</span>
                <span className="font-medium text-slate-900">{application.phone}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Plan</span>
                <span className="font-medium text-slate-900">{application.planName}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Amount</span>
                <span className="font-semibold text-slate-900">
                  {formatCurrencyAmount(application.amount, application.currency)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-200 bg-slate-50/60">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => onConfirm(application)}
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium shadow-md shadow-emerald-600/20 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <CheckCircle size={16} />
              {isSubmitting ? 'Approving...' : 'Confirm Approve'}
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

function RejectModalInner({ application, onClose, onConfirm, isSubmitting }) {
  const [reason, setReason] = useState('')
  const trimmed = reason.trim()
  const length = reason.length
  const isValid = trimmed.length >= 3 && length <= 500

  function handleSubmit(e) {
    e.preventDefault()
    if (!isValid || isSubmitting) return
    onConfirm(application, trimmed)
  }

  return (
    <>
      <div className="fixed inset-0 bg-black/40 z-50" onClick={() => !isSubmitting && onClose()} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div
          className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between px-6 h-[64px] border-b border-slate-200">
            <h2 className="text-lg font-semibold text-slate-900">Reject Application</h2>
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 disabled:opacity-50"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-800">
              <AlertTriangle size={16} className="text-amber-600 mt-0.5 flex-shrink-0" />
              <span>
                Rejecting this purchase application will not terminate any existing valid seller subscription.
              </span>
            </div>

            <div className="bg-slate-50 rounded-xl p-3.5 text-sm flex justify-between">
              <span className="text-slate-500">Seller</span>
              <span className="font-medium text-slate-900">{application.sellerName}</span>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-medium text-slate-700">
                  Rejection Reason <span className="text-red-500">*</span>
                </label>
                <span className={`text-xs ${length > 500 ? 'text-red-600 font-medium' : 'text-slate-400'}`}>
                  {length}/500
                </span>
              </div>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={4}
                maxLength={500}
                disabled={isSubmitting}
                placeholder="Explain why this application is being rejected (3–500 characters)..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500 resize-none disabled:bg-slate-50"
              />
              {trimmed.length > 0 && trimmed.length < 3 && (
                <p className="text-xs text-red-600 mt-1">Rejection reason must be at least 3 characters.</p>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!isValid || isSubmitting}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium shadow-md shadow-red-600/20 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <XCircle size={16} />
                {isSubmitting ? 'Rejecting...' : 'Confirm Reject'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  )
}

export function RejectApplicationModal({ application, isOpen, onClose, onConfirm, isSubmitting }) {
  if (!isOpen || !application) return null
  return (
    <RejectModalInner
      key={application.id}
      application={application}
      onClose={onClose}
      onConfirm={onConfirm}
      isSubmitting={isSubmitting}
    />
  )
}

function CancelModalInner({ application, onClose, onConfirm, isSubmitting }) {
  const [reason, setReason] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    if (isSubmitting) return
    onConfirm(application, reason.trim())
  }

  return (
    <>
      <div className="fixed inset-0 bg-black/40 z-50" onClick={() => !isSubmitting && onClose()} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div
          className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between px-6 h-[64px] border-b border-slate-200">
            <h2 className="text-lg font-semibold text-slate-900">Cancel Application</h2>
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 disabled:opacity-50"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-700">
              <Ban size={16} className="text-slate-500 mt-0.5 flex-shrink-0" />
              <span>
                Cancelling this application withdraws the pending request only. It does not cancel the seller&apos;s existing subscription.
              </span>
            </div>

            <div className="bg-slate-50 rounded-xl p-3.5 text-sm flex justify-between">
              <span className="text-slate-500">Seller</span>
              <span className="font-medium text-slate-900">{application.sellerName}</span>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-medium text-slate-700">
                  Cancellation Reason <span className="text-xs font-normal text-slate-400">(optional)</span>
                </label>
                <span className="text-xs text-slate-400">{reason.length}/500</span>
              </div>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={3}
                maxLength={500}
                disabled={isSubmitting}
                placeholder="Optional note for cancelling this application..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none disabled:bg-slate-50"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Keep Application
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Ban size={15} />
                {isSubmitting ? 'Cancelling...' : 'Cancel Application'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  )
}

export function CancelApplicationModal({ application, isOpen, onClose, onConfirm, isSubmitting }) {
  if (!isOpen || !application) return null
  return (
    <CancelModalInner
      key={application.id}
      application={application}
      onClose={onClose}
      onConfirm={onConfirm}
      isSubmitting={isSubmitting}
    />
  )
}
