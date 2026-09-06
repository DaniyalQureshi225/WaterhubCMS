'use client'

import { X, Calendar, Settings2, Ban } from 'lucide-react'
import Badge from '@/components/ui/Badge'
import { formatDate, formatDateTime } from '@/utils/dateUtils'
import { statusDisplayName } from '@/constants/subscriptionStatus'

const badgeMap = {
  active: 'active', trial: 'trial', expired: 'expired',
  pending: 'pending', rejected: 'rejected', cancelled: 'cancelled',
  approved: 'approved', suspended: 'suspended',
}

function historyDate(entry) {
  return entry.changedAt || entry.timestamp || entry.date || entry.createdAt || null
}

function historyChangedBy(entry) {
  if (typeof entry.changedBy === 'object' && entry.changedBy) {
    return entry.changedBy.name || entry.changedBy.email || entry.changedBy._id || ''
  }
  return entry.changedBy || entry.by || entry.admin || entry.adminName || ''
}

function historyReason(entry) {
  return entry.reason || entry.note || entry.comment || ''
}

export default function SubDetailsDrawer({ sub, isOpen, onClose, onManageStatus, onRenew }) {
  if (!isOpen || !sub) return null

  const isSuspended = sub.status === 'suspended'
  const isCancelled = sub.status === 'cancelled'
  const statusHistory = Array.isArray(sub.statusHistory) ? sub.statusHistory : []
  const suspensionCount = sub.suspensionCount || 0

  return (
    <>
      <div className="fixed inset-0 bg-black/40 z-50" onClick={onClose} />
      <div className="fixed inset-y-0 right-0 z-50 w-full max-w-lg bg-white shadow-2xl flex flex-col">
        <div className="flex items-center justify-between px-6 h-[70px] border-b border-slate-200 flex-shrink-0">
          <h2 className="text-lg font-semibold text-slate-900">Subscription Details</h2>
          <button onClick={onClose} className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors">
            <X size={20} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-bold text-slate-900">{sub.sellerName}</h3>
                <Badge variant={badgeMap[sub.status] || 'default'}>{statusDisplayName(sub.status)}</Badge>
              </div>
              <p className="text-sm text-slate-500 mt-0.5">{sub.email}</p>
            </div>
          </div>

          {isCancelled && (
            <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <Ban size={16} className="text-slate-500 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-semibold text-slate-800">Permanently Cancelled</p>
                <p className="text-xs text-slate-500 mt-0.5">This subscription has been permanently cancelled and cannot be reactivated.</p>
              </div>
            </div>
          )}

          <div className="bg-slate-50 rounded-xl p-4 space-y-3">
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Seller Information</h4>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><span className="text-slate-500">Shop Name</span><p className="font-medium text-slate-900">{sub.shopName}</p></div>
              <div><span className="text-slate-500">Phone</span><p className="font-medium text-slate-900">{sub.phone}</p></div>
            </div>
          </div>

          <div className="bg-slate-50 rounded-xl p-4 space-y-3">
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Current Status</h4>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><span className="text-slate-500">Status</span><p className="font-medium text-slate-900">{statusDisplayName(sub.status)}</p></div>
              <div><span className="text-slate-500">Suspension Count</span><p className="font-medium text-slate-900">{suspensionCount}</p></div>
              <div><span className="text-slate-500">Last Status Changed</span><p className="font-medium text-slate-900">{formatDateTime(sub.lastStatusChangedAt)}</p></div>
              {isSuspended && (
                <>
                  <div><span className="text-slate-500">Suspended At</span><p className="font-medium text-slate-900">{formatDateTime(sub.suspendedAt)}</p></div>
                  <div className="col-span-2"><span className="text-slate-500">Suspension Ends</span><p className="font-medium text-slate-900">{formatDateTime(sub.suspensionEndsAt)}</p></div>
                </>
              )}
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Subscription Timeline</h4>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center"><Calendar size={15} className="text-blue-600" /></div>
                <div><p className="text-sm font-medium text-slate-900">Started</p><p className="text-xs text-slate-500">{formatDate(sub.startDate)}</p></div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center"><Calendar size={15} className="text-amber-600" /></div>
                <div><p className="text-sm font-medium text-slate-900">Expires</p><p className="text-xs text-slate-500">{formatDate(sub.endDate)}</p></div>
              </div>
            </div>
          </div>

          <div className="bg-slate-50 rounded-xl p-4 space-y-3">
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Current Plan</h4>
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-700">{sub.plan}</span>
              <span className="text-sm font-bold text-slate-900">Rs. {sub.amount?.toLocaleString()}</span>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Status History</h4>
            {statusHistory.length === 0 ? (
              <p className="text-sm text-slate-400">No status history available.</p>
            ) : (
              <div className="space-y-3">
                {[...statusHistory].sort((a, b) => new Date(historyDate(b) || 0) - new Date(historyDate(a) || 0)).map((entry, idx) => {
                  const status = (entry.status || entry.toStatus || entry.newStatus || '').toLowerCase()
                  const changedAt = historyDate(entry)
                  const reason = historyReason(entry)
                  const changedBy = historyChangedBy(entry)
                  const entrySuspensionCount = entry.suspensionCount
                  const entrySuspensionEndsAt = entry.suspensionEndsAt || entry.endsAt
                  return (
                    <div key={idx} className="relative pl-6">
                      <span className="absolute left-0 top-1.5 w-2.5 h-2.5 rounded-full bg-blue-500 ring-4 ring-blue-100" />
                      <div className="rounded-xl border border-slate-100 bg-white p-3">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            {status && <Badge variant={badgeMap[status] || 'default'}>{statusDisplayName(status)}</Badge>}
                            {entry.fromStatus && (
                              <>
                                <span className="text-xs text-slate-400">{statusDisplayName(entry.fromStatus)}</span>
                                <span className="text-xs text-slate-400">→</span>
                              </>
                            )}
                          </div>
                          {changedAt && <span className="text-xs text-slate-500">{formatDateTime(changedAt)}</span>}
                        </div>
                        {(reason || changedBy || entrySuspensionCount != null || entrySuspensionEndsAt) && (
                          <div className="mt-2 space-y-1">
                            {reason && <p className="text-sm text-slate-600 break-words">{reason}</p>}
                            {changedBy && <p className="text-xs text-slate-500">Changed by: {changedBy}</p>}
                            {entrySuspensionCount != null && <p className="text-xs text-slate-500">Suspension count: {entrySuspensionCount}</p>}
                            {entrySuspensionEndsAt && <p className="text-xs text-slate-500">Suspended until: {formatDate(entrySuspensionEndsAt)}</p>}
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        <div className="px-6 py-4 border-t border-slate-200 flex-shrink-0 space-y-2">
          {onManageStatus && (
            <button
              onClick={onManageStatus}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium shadow-lg shadow-blue-600/25 transition-all duration-200"
            >
              <Settings2 size={16} /> Manage Status
            </button>
          )}
          {onRenew && sub.status !== 'active' && sub.status !== 'expired' && (
            <button
              onClick={() => onRenew(sub)}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Renew Subscription
            </button>
          )}
        </div>
      </div>
    </>
  )
}