'use client'

import { useState } from 'react'
import Link from 'next/link'
import { createPortal } from 'react-dom'
import {
  Eye, MoreHorizontal, ChevronLeft, ChevronRight,
  PauseCircle, PlayCircle, Ban, CreditCard
} from 'lucide-react'
import { SubscriptionStatusBadge } from '@/components/subscriptions/StatusBadges'
import { getValidTransitions } from '@/constants/subscriptionStatus'
import { formatDate } from '@/utils/dateUtils'

function DropdownMenu({ pos, sub, canAct, onClose, onAction }) {
  const transitions = canAct ? getValidTransitions(sub.status, sub.allowedTransitions) : []
  const canSuspend = transitions.includes('SUSPENDED')
  const canReactivate = sub.status === 'SUSPENDED' && transitions.includes('ACTIVE')
  const canCancel = sub.status !== 'CANCELLED' && transitions.includes('CANCELLED')

  return createPortal(
    <>
      <div className="fixed inset-0 z-[999]" onClick={onClose} />
      <div
        className="fixed w-52 bg-white rounded-lg border border-slate-200 shadow-xl z-[1000] py-1"
        style={{ top: pos.top, right: pos.right }}
      >
        <Link
          href={`/dashboard/subscriptions/list/${sub.id}`}
          onClick={onClose}
          className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-slate-700 hover:bg-slate-50"
        >
          <Eye size={15} /> View Details
        </Link>

        {(canSuspend || canReactivate || canCancel) && <div className="my-1 h-px bg-slate-100" />}

        {canSuspend && (
          <button
            type="button"
            onClick={() => { onClose(); onAction(sub, 'SUSPENDED'); }}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-orange-700 hover:bg-orange-50"
          >
            <PauseCircle size={15} /> Suspend Subscription
          </button>
        )}

        {canReactivate && (
          <button
            type="button"
            onClick={() => { onClose(); onAction(sub, 'ACTIVE'); }}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-emerald-700 hover:bg-emerald-50"
          >
            <PlayCircle size={15} /> Reactivate Subscription
          </button>
        )}

        {canCancel && (
          <button
            type="button"
            onClick={() => { onClose(); onAction(sub, 'CANCELLED'); }}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-red-600 hover:bg-red-50"
          >
            <Ban size={15} /> Permanently Cancel
          </button>
        )}
      </div>
    </>,
    document.body
  )
}

export default function AllSubscriptionsTable({
  subscriptions = [],
  meta = {},
  page = 1,
  isLoading = false,
  canAct = true,
  onPageChange,
  onAction,
}) {
  const [openMenu, setOpenMenu] = useState(null)
  const [menuPos, setMenuPos] = useState({ top: 0, right: 0 })

  const totalPages = meta.totalPages || 1
  const totalLabel = typeof meta.total === 'number'
    ? `${meta.total} subscription${meta.total === 1 ? '' : 's'}`
    : `${subscriptions.length} subscription${subscriptions.length === 1 ? '' : 's'}`

  const handleOpenMenu = (e, id) => {
    const rect = e.currentTarget.getBoundingClientRect()
    setMenuPos({ top: rect.bottom + 4, right: window.innerWidth - rect.right })
    setOpenMenu(openMenu === id ? null : id)
  }

  const activeSub = subscriptions.find((s) => s.id === openMenu)

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <div className="animate-spin h-7 w-7 border-3 border-blue-600 border-t-transparent rounded-full" />
        </div>
      ) : subscriptions.length === 0 ? (
        <div className="p-16 text-center">
          <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <CreditCard size={24} className="text-slate-400" />
          </div>
          <h3 className="text-base font-semibold text-slate-900">No Subscriptions Found</h3>
          <p className="text-sm text-slate-500 mt-1">Adjust your filters or check another status tab.</p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Subscription ID</th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Seller Name</th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Seller Phone</th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Type</th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Plan Name</th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Price</th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Currency</th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Start Date</th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Expiry Date</th>
                  <th className="text-center text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Remaining Days</th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Status</th>
                  <th className="text-right text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {subscriptions.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3.5">
                      <Link
                        href={`/dashboard/subscriptions/list/${s.id}`}
                        className="text-xs font-mono text-blue-600 hover:underline"
                        title={s.id}
                      >
                        {String(s.id).slice(-8)}
                      </Link>
                    </td>
                    <td className="px-4 py-3.5">
                      <Link
                        href={`/dashboard/subscriptions/list/${s.id}`}
                        className="text-sm font-medium text-slate-900 hover:text-blue-600"
                      >
                        {s.sellerName}
                      </Link>
                    </td>
                    <td className="px-4 py-3.5 text-sm text-slate-600">{s.phone}</td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold bg-slate-100 text-slate-700">
                        {s.type || 'N/A'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-sm text-slate-700">{s.planName}</td>
                    <td className="px-4 py-3.5 text-sm font-medium text-slate-900">
                      {s.price != null ? Number(s.price).toLocaleString() : 'N/A'}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-slate-600">{s.currency || 'N/A'}</td>
                    <td className="px-4 py-3.5 text-sm text-slate-600">{formatDate(s.startDate)}</td>
                    <td className="px-4 py-3.5 text-sm text-slate-600">{formatDate(s.endDate)}</td>
                    <td className="px-4 py-3.5 text-center">
                      {(s.status === 'ACTIVE' || s.status === 'TRIAL') && s.remainingDays != null ? (
                        <span className={`text-sm font-medium ${s.remainingDays <= 3 ? 'text-red-600' : s.remainingDays <= 7 ? 'text-amber-600' : 'text-slate-900'}`}>
                          {s.remainingDays}d
                        </span>
                      ) : (
                        <span className="text-sm text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <SubscriptionStatusBadge status={s.status} />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <Link
                          href={`/dashboard/subscriptions/list/${s.id}`}
                          className="p-1.5 rounded-md text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                          title="View Details"
                        >
                          <Eye size={16} />
                        </Link>
                        <button
                          type="button"
                          onClick={(e) => handleOpenMenu(e, s.id)}
                          className="p-1.5 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                          title="Actions"
                        >
                          <MoreHorizontal size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100 bg-slate-50/50">
            <span className="text-xs text-slate-500">{totalLabel}</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onPageChange(Math.max(1, page - 1))}
                disabled={page <= 1}
                className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="text-xs text-slate-600 font-medium">Page {page} of {totalPages}</span>
              <button
                type="button"
                onClick={() => onPageChange(Math.min(totalPages, page + 1))}
                disabled={page >= totalPages}
                className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </>
      )}

      {activeSub && (
        <DropdownMenu
          pos={menuPos}
          sub={activeSub}
          canAct={canAct}
          onClose={() => setOpenMenu(null)}
          onAction={onAction}
        />
      )}
    </div>
  )
}
