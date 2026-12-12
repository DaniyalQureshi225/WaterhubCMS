'use client'

import { useState } from 'react'
import { X, PauseCircle, PlayCircle, Ban, AlertTriangle } from 'lucide-react'
import { SubscriptionStatusBadge } from '@/components/subscriptions/StatusBadges'
import { getValidTransitions, subscriptionStatusDisplayName } from '@/constants/subscriptionStatus'

function StatusChangeModalInner({ sub, initialTargetStatus, onClose, onSubmit, isSubmitting }) {
  const [selectedStatus, setSelectedStatus] = useState(initialTargetStatus || '')
  const [reason, setReason] = useState('')
  const [ackPermanent, setAckPermanent] = useState(false)

  const currentStatus = (sub.status || '').toUpperCase()
  const validTransitions = getValidTransitions(currentStatus, sub.allowedTransitions)
  const effectiveStatus = selectedStatus || (validTransitions.length === 1 ? validTransitions[0] : '')

  const isSuspend = effectiveStatus === 'SUSPENDED'
  const isReactivate = effectiveStatus === 'ACTIVE'
  const isCancel = effectiveStatus === 'CANCELLED'
  const reasonRequired = isSuspend || isCancel
  const trimmedReason = reason.trim()
  const reasonValid = !reasonRequired || trimmedReason.length >= 3
  const cancelConfirmed = !isCancel || ackPermanent
  const canSubmit = !!effectiveStatus && validTransitions.includes(effectiveStatus) && reasonValid && cancelConfirmed && !isSubmitting

  function handleSubmit(e) {
    e.preventDefault()
    if (!canSubmit) return
    if (isReactivate) {
      onSubmit({ status: 'ACTIVE' })
      return
    }
    onSubmit({ status: effectiveStatus, reason: trimmedReason })
  }

  return (
    <>
      <div className="fixed inset-0 bg-black/40 z-50" onClick={() => !isSubmitting && onClose()} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div
          className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden max-h-[90vh] flex flex-col"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between px-6 h-[64px] border-b border-slate-200 flex-shrink-0">
            <h2 className="text-lg font-semibold text-slate-900">
              {isSuspend
                ? 'Suspend Subscription'
                : isReactivate
                  ? 'Reactivate Subscription'
                  : isCancel
                    ? 'Permanently Cancel Subscription'
                    : 'Manage Subscription Status'}
            </h2>
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 disabled:opacity-50"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
            <div className="bg-slate-50 rounded-xl p-4 space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Seller</span>
                <span className="font-semibold text-slate-900">{sub.sellerName}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Plan</span>
                <span className="font-medium text-slate-800">{sub.planName}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Current Status</span>
                <SubscriptionStatusBadge status={currentStatus} />
              </div>
            </div>

            {validTransitions.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                No administrative status actions are available for {subscriptionStatusDisplayName(currentStatus)} subscriptions.
              </div>
            ) : (
              <>
                {!initialTargetStatus && (
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Action</label>
                    <select
                      value={effectiveStatus}
                      onChange={(e) => {
                        setSelectedStatus(e.target.value)
                        setAckPermanent(false)
                      }}
                      disabled={isSubmitting}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select action</option>
                      {validTransitions.map((st) => (
                        <option key={st} value={st}>
                          {st === 'SUSPENDED'
                            ? 'Suspend Subscription'
                            : st === 'ACTIVE'
                              ? 'Reactivate Subscription'
                              : st === 'CANCELLED'
                                ? 'Permanently Cancel Subscription'
                                : subscriptionStatusDisplayName(st)}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {isSuspend && (
                  <div className="rounded-xl border border-orange-200 bg-orange-50 p-4 flex items-start gap-3">
                    <PauseCircle size={18} className="text-orange-600 mt-0.5 flex-shrink-0" />
                    <div className="text-xs text-orange-900 space-y-1">
                      <p className="font-semibold text-sm">Indefinite Suspension</p>
                      <p>
                        Seller access is revoked immediately. Suspension remains in effect indefinitely until an admin manually reactivates it. It will not automatically expire or reactivate.
                      </p>
                    </div>
                  </div>
                )}

                {isReactivate && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 flex items-start gap-3">
                    <PlayCircle size={18} className="text-emerald-600 mt-0.5 flex-shrink-0" />
                    <div className="text-xs text-emerald-900 space-y-1">
                      <p className="font-semibold text-sm">Reactivate Suspended Subscription</p>
                      <p>
                        The backend checks the original subscription expiry date: if it is still in the future, status becomes <strong>Active</strong>; if it has already passed, status becomes <strong>Expired</strong>.
                      </p>
                    </div>
                  </div>
                )}

                {isCancel && (
                  <div className="rounded-xl border border-red-300 bg-red-50 p-4 space-y-3">
                    <div className="flex items-start gap-3">
                      <AlertTriangle size={18} className="text-red-600 mt-0.5 flex-shrink-0" />
                      <div className="text-xs text-red-900 space-y-1">
                        <p className="font-semibold text-sm">Permanent & Irreversible Cancellation</p>
                        <p>
                          Cancelling this subscription is permanent. Once cancelled, it cannot be reactivated and <strong>the seller cannot apply for or purchase another subscription</strong>.
                        </p>
                      </div>
                    </div>
                    <label className="flex items-start gap-2.5 text-xs font-medium text-red-900 cursor-pointer pt-1">
                      <input
                        type="checkbox"
                        checked={ackPermanent}
                        onChange={(e) => setAckPermanent(e.target.checked)}
                        disabled={isSubmitting}
                        className="mt-0.5 h-4 w-4 rounded border-red-300 text-red-600 focus:ring-red-500"
                      />
                      <span>I understand this cancellation is permanent and blocks future subscription purchases for this seller.</span>
                    </label>
                  </div>
                )}

                {reasonRequired && (
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-sm font-medium text-slate-700">
                        {isCancel ? 'Cancellation Reason' : 'Suspension Reason'} <span className="text-red-500">*</span>
                      </label>
                      <span className="text-xs text-slate-400">{reason.length}/500</span>
                    </div>
                    <textarea
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      rows={3}
                      maxLength={500}
                      disabled={isSubmitting}
                      placeholder={
                        isCancel
                          ? 'Enter permanent cancellation reason (min 3 characters)...'
                          : 'Enter administrative suspension reason (min 3 characters)...'
                      }
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none disabled:bg-slate-50"
                    />
                    {trimmedReason.length > 0 && trimmedReason.length < 3 && (
                      <p className="text-xs text-red-600 mt-1">Please enter at least 3 characters.</p>
                    )}
                  </div>
                )}
              </>
            )}

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Close
              </button>

              {validTransitions.length > 0 && (
                <button
                  type="submit"
                  disabled={!canSubmit}
                  className={`inline-flex items-center gap-2 px-5 py-2 rounded-lg text-white text-sm font-medium shadow-md disabled:opacity-50 disabled:cursor-not-allowed ${
                    isCancel
                      ? 'bg-red-600 hover:bg-red-700 shadow-red-600/20'
                      : isSuspend
                        ? 'bg-orange-600 hover:bg-orange-700 shadow-orange-600/20'
                        : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20'
                  }`}
                >
                  {isCancel ? <Ban size={15} /> : isSuspend ? <PauseCircle size={15} /> : <PlayCircle size={15} />}
                  {isSubmitting
                    ? 'Updating...'
                    : isCancel
                      ? 'Confirm Permanent Cancel'
                      : isSuspend
                        ? 'Confirm Suspend'
                        : isReactivate
                          ? 'Confirm Reactivate'
                          : 'Update Status'}
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </>
  )
}

export default function StatusChangeModal({
  sub,
  initialTargetStatus = '',
  isOpen,
  onClose,
  onSubmit,
  isSubmitting,
}) {
  if (!isOpen || !sub) return null
  return (
    <StatusChangeModalInner
      key={`${sub.id}:${initialTargetStatus || ''}`}
      sub={sub}
      initialTargetStatus={initialTargetStatus}
      onClose={onClose}
      onSubmit={onSubmit}
      isSubmitting={isSubmitting}
    />
  )
}
