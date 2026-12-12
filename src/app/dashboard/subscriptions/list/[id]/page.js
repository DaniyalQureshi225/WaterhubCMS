'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import {
  ChevronRight, ArrowLeft, RefreshCw, AlertTriangle,
  Store, CreditCard, History, PauseCircle, PlayCircle, Ban
} from 'lucide-react'
import { Card, CardHeader, CardContent } from '@/components/ui/Card'
import { SubscriptionStatusBadge } from '@/components/subscriptions/StatusBadges'
import StatusChangeModal from '@/components/subscriptions/StatusChangeModal'
import { useSubscriptionDetail } from '@/hooks/useAdminSubscriptions'
import { updateSubscriptionStatus } from '@/services/subscription.service'
import { getValidTransitions, subscriptionStatusDisplayName } from '@/constants/subscriptionStatus'
import { formatDate, formatDateTime } from '@/utils/dateUtils'
import { formatCurrencyAmount, formatDuration, getApiErrorMessage } from '@/utils/subscriptionNormalizer'
import useAuthStore from '@/store/authStore'

function historyDate(entry) {
  return entry.changedAt || entry.timestamp || entry.date || entry.createdAt || null
}

function historyChangedBy(entry) {
  if (typeof entry.changedBy === 'object' && entry.changedBy) {
    return entry.changedBy.name || entry.changedBy.email || entry.changedBy._id || ''
  }
  return entry.changedBy || entry.by || entry.adminName || ''
}

export default function SubscriptionDetailPage() {
  const { id } = useParams()
  const queryClient = useQueryClient()
  const user = useAuthStore((s) => s.user)
  const canAct = !user?.role || ['ADMIN', 'SUPER_ADMIN'].includes(String(user.role).toUpperCase())

  const { data: sub, isLoading, isFetching, isError, error, refetch } = useSubscriptionDetail(id)
  const [targetStatus, setTargetStatus] = useState(null)

  const statusMutation = useMutation({
    mutationFn: (payload) => updateSubscriptionStatus(id, payload),
    onSuccess: (res, payload) => {
      const updated = res?.data?.subscription || res?.data
      const returnedStatus = (updated?.status || payload.status || '').toUpperCase()
      const displayStatus = subscriptionStatusDisplayName(returnedStatus)

      if (payload.status === 'ACTIVE') {
        toast.success(res?.message || `Reactivation complete. Current status: ${displayStatus}.`)
      } else {
        toast.success(res?.message || `Subscription status updated to ${displayStatus}.`)
      }

      setTargetStatus(null)
      queryClient.invalidateQueries({ queryKey: ['subscription-detail', id] })
      queryClient.invalidateQueries({ queryKey: ['admin-subscriptions'] })
      queryClient.invalidateQueries({ queryKey: ['sub-count'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Unable to update subscription status.'))
    },
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[45vh]">
        <div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full" />
      </div>
    )
  }

  if (isError || !sub?.id) {
    return (
      <div className="space-y-4">
        <Link
          href="/dashboard/subscriptions/list"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft size={16} /> Back to Subscriptions
        </Link>
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-red-700 text-sm">
            <AlertTriangle size={18} />
            <span>{getApiErrorMessage(error, 'Subscription not found.')}</span>
          </div>
          <button
            type="button"
            onClick={() => refetch()}
            className="px-3.5 py-2 rounded-lg bg-white border border-red-200 text-xs font-medium text-red-700 hover:bg-red-100"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  const transitions = canAct ? getValidTransitions(sub.status, sub.allowedTransitions) : []
  const canSuspend = transitions.includes('SUSPENDED')
  const canReactivate = sub.status === 'SUSPENDED' && transitions.includes('ACTIVE')
  const canCancel = sub.status !== 'CANCELLED' && transitions.includes('CANCELLED')
  const isCancelled = sub.status === 'CANCELLED'
  const isSuspended = sub.status === 'SUSPENDED'

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-sm text-slate-500">
            <span>Dashboard</span>
            <ChevronRight size={14} />
            <Link href="/dashboard/subscriptions/list" className="hover:text-slate-800">Subscriptions</Link>
            <ChevronRight size={14} />
            <span className="text-slate-900 font-medium font-mono">{String(sub.id).slice(-8)}</span>
          </div>
          <div className="flex items-center gap-3 mt-1.5">
            <h1 className="text-2xl font-bold text-slate-900">{sub.sellerName}</h1>
            <SubscriptionStatusBadge status={sub.status} />
          </div>
          <p className="text-xs text-slate-500 font-mono mt-1">Subscription ID: {sub.id}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/dashboard/subscriptions/list"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft size={15} /> Back
          </Link>
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw size={15} className={isFetching ? 'animate-spin' : ''} /> Refresh
          </button>

          {canSuspend && (
            <button
              type="button"
              onClick={() => setTargetStatus('SUSPENDED')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-sm font-medium shadow-sm"
            >
              <PauseCircle size={15} /> Suspend
            </button>
          )}
          {canReactivate && (
            <button
              type="button"
              onClick={() => setTargetStatus('ACTIVE')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium shadow-sm"
            >
              <PlayCircle size={15} /> Reactivate
            </button>
          )}
          {canCancel && (
            <button
              type="button"
              onClick={() => setTargetStatus('CANCELLED')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium shadow-sm"
            >
              <Ban size={15} /> Permanently Cancel
            </button>
          )}
        </div>
      </div>

      {isCancelled && (
        <div className="rounded-xl border border-slate-300 bg-slate-900 text-slate-100 p-4 flex items-start gap-3">
          <Ban size={18} className="text-red-400 mt-0.5 flex-shrink-0" />
          <div className="text-sm space-y-1">
            <p className="font-semibold">Permanently Cancelled (Terminal State)</p>
            <p className="text-xs text-slate-300">
              This subscription is permanently cancelled. Further status changes are disabled and the seller cannot apply for or purchase another subscription.
            </p>
            {sub.cancellationReason && (
              <p className="text-xs text-red-200 pt-1">Reason: {sub.cancellationReason}</p>
            )}
            {sub.cancelledAt && (
              <p className="text-xs text-slate-400">Cancelled at: {formatDateTime(sub.cancelledAt)}</p>
            )}
          </div>
        </div>
      )}

      {isSuspended && (
        <div className="rounded-xl border border-orange-200 bg-orange-50 p-4 flex items-start gap-3">
          <PauseCircle size={18} className="text-orange-600 mt-0.5 flex-shrink-0" />
          <div className="text-sm text-orange-900 space-y-1">
            <p className="font-semibold">Subscription Suspended Indefinitely</p>
            <p className="text-xs text-orange-800">
              Access is revoked until an administrator reactivates this subscription.
            </p>
            {sub.suspensionReason && (
              <p className="text-xs text-orange-900 pt-1">Reason: {sub.suspensionReason}</p>
            )}
            {sub.suspendedAt && (
              <p className="text-xs text-orange-700">Suspended at: {formatDateTime(sub.suspendedAt)}</p>
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <CreditCard size={17} className="text-blue-600" />
                <h2 className="text-base font-semibold text-slate-900">Subscription Information</h2>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="text-xs text-slate-500 block">Subscription ID</span>
                  <span className="font-mono text-xs text-slate-800 break-all">{sub.id}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Type</span>
                  <span className="font-semibold text-slate-900">{sub.type || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Status</span>
                  <div className="mt-1"><SubscriptionStatusBadge status={sub.status} /></div>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Plan Name</span>
                  <span className="font-semibold text-slate-900">{sub.planName}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Price</span>
                  <span className="font-semibold text-slate-900">
                    {sub.price != null ? formatCurrencyAmount(sub.price, sub.currency) : 'N/A'}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Currency</span>
                  <span className="font-medium text-slate-900">{sub.currency || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Duration</span>
                  <span className="font-medium text-slate-900">
                    {formatDuration(sub.duration, sub.durationType)}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Start Date</span>
                  <span className="font-medium text-slate-900">{formatDateTime(sub.startDate)}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Expiry Date</span>
                  <span className="font-medium text-slate-900">{formatDateTime(sub.endDate)}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Remaining Days</span>
                  <span className="font-semibold text-slate-900">
                    {(sub.status === 'ACTIVE' || sub.status === 'TRIAL') && sub.remainingDays != null
                      ? `${sub.remainingDays} day${sub.remainingDays === 1 ? '' : 's'}`
                      : '—'}
                  </span>
                </div>
              </div>

              {sub.planSnapshot && (
                <div className="bg-slate-50 rounded-xl p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Plan Snapshot</span>
                    <span className="text-[11px] text-slate-500">Preserved at subscription creation</span>
                  </div>
                  {sub.planSnapshot.description && (
                    <p className="text-xs text-slate-700">{sub.planSnapshot.description}</p>
                  )}
                  {Array.isArray(sub.planSnapshot.features) && sub.planSnapshot.features.length > 0 && (
                    <ul className="text-xs text-slate-700 list-disc list-inside space-y-0.5 pt-1">
                      {sub.planSnapshot.features.map((f, i) => <li key={i}>{f}</li>)}
                    </ul>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <History size={17} className="text-blue-600" />
                <h2 className="text-base font-semibold text-slate-900">History & Audit Details</h2>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-xs text-slate-500 block">Created At</span>
                  <span className="font-medium text-slate-900">{formatDateTime(sub.createdAt)}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Last Updated</span>
                  <span className="font-medium text-slate-900">{formatDateTime(sub.updatedAt)}</span>
                </div>
                {sub.applicationId && (
                  <div className="sm:col-span-2">
                    <span className="text-xs text-slate-500 block">Source Application ID</span>
                    <Link
                      href={`/dashboard/subscriptions/applications/${sub.applicationId}`}
                      className="font-mono text-xs text-blue-600 hover:underline"
                    >
                      {sub.applicationId}
                    </Link>
                  </div>
                )}
              </div>

              {sub.rejectionReason && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4">
                  <span className="text-xs font-semibold text-red-700 uppercase tracking-wider block">Rejection Reason</span>
                  <p className="text-sm text-red-900 mt-1">{sub.rejectionReason}</p>
                </div>
              )}

              {sub.suspensionReason && !isSuspended && (
                <div className="rounded-xl border border-orange-200 bg-orange-50 p-4">
                  <span className="text-xs font-semibold text-orange-700 uppercase tracking-wider block">Suspension Details</span>
                  <p className="text-sm text-orange-900 mt-1">{sub.suspensionReason}</p>
                  {sub.suspendedAt && (
                    <p className="text-xs text-orange-700 mt-1">Suspended at: {formatDateTime(sub.suspendedAt)}</p>
                  )}
                </div>
              )}

              <div>
                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Status History</h3>
                {sub.statusHistory.length === 0 ? (
                  <p className="text-sm text-slate-400">No status history entries recorded.</p>
                ) : (
                  <div className="space-y-3">
                    {[...sub.statusHistory]
                      .sort((a, b) => new Date(historyDate(b) || 0) - new Date(historyDate(a) || 0))
                      .map((entry, idx) => {
                        const entryStatus = (entry.status || entry.toStatus || entry.newStatus || '').toUpperCase()
                        const ts = historyDate(entry)
                        const by = historyChangedBy(entry)
                        const reason = entry.reason || entry.note || entry.comment || ''
                        return (
                          <div key={idx} className="relative pl-6">
                            <span className="absolute left-0 top-2 w-2.5 h-2.5 rounded-full bg-blue-500 ring-4 ring-blue-100" />
                            <div className="rounded-xl border border-slate-100 bg-white p-3.5 text-sm">
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  {entryStatus && <SubscriptionStatusBadge status={entryStatus} />}
                                  {entry.fromStatus && (
                                    <span className="text-xs text-slate-400">
                                      from {subscriptionStatusDisplayName(entry.fromStatus)}
                                    </span>
                                  )}
                                </div>
                                {ts && <span className="text-xs text-slate-500">{formatDateTime(ts)}</span>}
                              </div>
                              {reason && <p className="text-slate-700 mt-2 break-words">{reason}</p>}
                              {by && <p className="text-xs text-slate-500 mt-1">Changed by: {by}</p>}
                            </div>
                          </div>
                        )
                      })}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Store size={17} className="text-blue-600" />
                <h2 className="text-base font-semibold text-slate-900">Seller Information</h2>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div>
                <span className="text-xs text-slate-500 block">Seller Name</span>
                <span className="font-medium text-slate-900">{sub.sellerName}</span>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">Phone Number</span>
                <span className="font-medium text-slate-900">{sub.phone}</span>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">Seller ID</span>
                <span className="font-mono text-xs text-slate-700 break-all">{sub.sellerId || 'N/A'}</span>
              </div>
              {sub.shopName && sub.shopName !== sub.sellerName && (
                <div>
                  <span className="text-xs text-slate-500 block">Shop Name</span>
                  <span className="font-medium text-slate-900">{sub.shopName}</span>
                </div>
              )}
              {sub.email && (
                <div>
                  <span className="text-xs text-slate-500 block">Email</span>
                  <span className="font-medium text-slate-900">{sub.email}</span>
                </div>
              )}
              <div className="pt-2 border-t border-slate-100 text-xs text-slate-500">
                Started: {formatDate(sub.startDate)} • Expires: {formatDate(sub.endDate)}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <StatusChangeModal
        sub={sub}
        initialTargetStatus={targetStatus || ''}
        isOpen={!!targetStatus}
        onClose={() => !statusMutation.isPending && setTargetStatus(null)}
        onSubmit={(payload) => statusMutation.mutate(payload)}
        isSubmitting={statusMutation.isPending}
      />
    </div>
  )
}
