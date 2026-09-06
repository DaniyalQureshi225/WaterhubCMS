'use client'

import { useState } from 'react'
import { X, ShieldAlert, Ban } from 'lucide-react'
import Badge from '@/components/ui/Badge'
import {
  getValidTransitions,
  SENSITIVE_TRANSITIONS,
  SUSPENSION_RULES,
  MAX_SUSPENSIONS,
  statusDisplayName,
} from '@/constants/subscriptionStatus'

const badgeMap = {
  active: 'active', pending: 'pending', approved: 'approved',
  rejected: 'rejected', expired: 'expired', cancelled: 'cancelled',
  suspended: 'suspended',
}

function BadgeForStatus(status) {
  const key = (status || '').toLowerCase()
  return <Badge variant={badgeMap[key] || 'default'}>{statusDisplayName(status)}</Badge>
}

export default function StatusChangeModal({ sub, isOpen, onClose, onSubmit, isSubmitting }) {
  const [selectedStatus, setSelectedStatus] = useState('')
  const [reason, setReason] = useState('')
  const [confirming, setConfirming] = useState(false)

  const currentStatus = (sub?.status || '').toUpperCase()
  const validTransitions = getValidTransitions(currentStatus)
  const isSensitive = SENSITIVE_TRANSITIONS.includes(selectedStatus)
  const isSuspended = selectedStatus === 'SUSPENDED'
  const canAdvance = !!selectedStatus
  const suspensionCount = sub?.suspensionCount || 0
  const maxSuspensionsReached = suspensionCount >= MAX_SUSPENSIONS

  if (!isOpen || !sub) return null

  function handleConfirm() {
    const trimmedReason = reason.trim()
    if (isSensitive && !trimmedReason) {
      return
    }
    if (isSuspended && maxSuspensionsReached) {
      return
    }
    onSubmit({ status: selectedStatus, reason: trimmedReason })
  }

  const sensitiveReasonMissing = isSensitive && !reason.trim()

  const confirmLabel =
    selectedStatus === 'SUSPENDED'
      ? 'Confirm Suspension'
      : selectedStatus === 'CANCELLED'
        ? 'Confirm Cancellation'
        : 'Confirm Status Change'

  const confirmMessage =
    selectedStatus === 'SUSPENDED'
      ? 'Are you sure you want to suspend this subscription?'
      : selectedStatus === 'CANCELLED'
        ? 'Are you sure you want to permanently cancel this subscription?'
        : selectedStatus === 'REJECTED'
          ? 'Are you sure you want to reject this subscription?'
          : null

  const blockSubmit = isSubmitting || sensitiveReasonMissing || (isSuspended && maxSuspensionsReached)

  return (
    <>
      <div className="fixed inset-0 bg-black/40 z-50" onClick={onClose} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
          <div className="flex items-center justify-between px-6 h-[70px] border-b border-slate-200 flex-shrink-0">
            <h2 className="text-lg font-semibold text-slate-900">Change Subscription Status</h2>
            <button onClick={onClose} className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors">
              <X size={20} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-5">
            <div className="flex items-center justify-between bg-slate-50 rounded-xl px-4 py-3">
              <span className="text-sm text-slate-600">Seller</span>
              <span className="text-sm font-semibold text-slate-900">{sub.sellerName}</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-600">Current Status</span>
              {BadgeForStatus(currentStatus)}
            </div>

            {validTransitions.length === 0 ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                No status transitions are available for the current status ({statusDisplayName(currentStatus)}).
              </div>
            ) : (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">New Status</label>
                <select
                  value={selectedStatus}
                  onChange={e => {
                    setSelectedStatus(e.target.value)
                    setConfirming(false)
                  }}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Select new status</option>
                  {validTransitions.map(s => (
                    <option key={s} value={s}>{statusDisplayName(s)}</option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Reason</label>
              <textarea
                value={reason}
                onChange={e => setReason(e.target.value)}
                rows={3}
                placeholder={isSensitive ? 'Enter a reason (required)...' : 'Enter a reason (optional)...'}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
              />
              {isSensitive && !reason.trim() && (
                <p className="text-xs text-red-600 mt-1">A reason is required for {statusDisplayName(selectedStatus)}</p>
              )}
            </div>

            {isSuspended && maxSuspensionsReached && (
              <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4">
                <Ban size={16} className="text-red-600 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-red-800">
                  This subscription has reached the maximum suspension limit and cannot be suspended again.
                </p>
              </div>
            )}

            {isSuspended && !maxSuspensionsReached && (
              <div className="rounded-xl border border-purple-200 bg-purple-50 p-4 space-y-3">
                <div className="flex items-start gap-2">
                  <ShieldAlert size={16} className="text-purple-600 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-purple-800">
                    Suspension duration is automatically determined by the backend.
                  </p>
                </div>
                <div className="space-y-1.5">
                  {SUSPENSION_RULES.map(rule => (
                    <div key={rule.label} className="flex justify-between text-sm">
                      <span className="text-purple-700">{rule.label}</span>
                      <span className="text-purple-800 font-medium">{rule.detail}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {confirming && confirmMessage && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-sm font-medium text-slate-800">{confirmMessage}</p>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-200 flex-shrink-0">
            <button
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2.5 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>

            {!confirming ? (
              <button
                onClick={() => {
                  if (isSensitive) setConfirming(true)
                  else handleConfirm()
                }}
                disabled={!canAdvance || isSubmitting || (isSuspended && maxSuspensionsReached)}
                className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium shadow-lg shadow-blue-600/25 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
              >
                {isSubmitting ? 'Updating...' : isSensitive ? 'Continue' : 'Update'}
              </button>
            ) : (
              <button
                onClick={handleConfirm}
                disabled={blockSubmit}
                className={`px-5 py-2.5 rounded-lg text-white text-sm font-medium shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${
                  selectedStatus === 'CANCELLED' || selectedStatus === 'REJECTED'
                    ? 'bg-red-600 hover:bg-red-700 shadow-red-600/25'
                    : 'bg-purple-600 hover:bg-purple-700 shadow-purple-600/25'
                }`}
              >
                {isSubmitting ? 'Updating...' : confirmLabel}
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  )
}