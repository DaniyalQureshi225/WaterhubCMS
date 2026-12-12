'use client'

import { useState } from 'react'
import Link from 'next/link'
import { createPortal } from 'react-dom'
import { Eye, CheckCircle, XCircle, Ban, MoreHorizontal, ChevronLeft, ChevronRight, FileCheck2 } from 'lucide-react'
import { ApplicationStatusBadge } from '@/components/subscriptions/StatusBadges'
import { formatDate } from '@/utils/dateUtils'

function DropdownMenu({ pos, app, canAct, onClose, onApprove, onReject, onCancel }) {
  return createPortal(
    <>
      <div className="fixed inset-0 z-[999]" onClick={onClose} />
      <div
        className="fixed w-48 bg-white rounded-lg border border-slate-200 shadow-xl z-[1000] py-1"
        style={{ top: pos.top, right: pos.right }}
      >
        <Link
          href={`/dashboard/subscriptions/applications/${app.id}`}
          onClick={onClose}
          className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-slate-700 hover:bg-slate-50"
        >
          <Eye size={15} /> View Details
        </Link>
        {canAct && app.status === 'PENDING' && (
          <>
            <div className="my-1 h-px bg-slate-100" />
            <button
              onClick={() => { onClose(); onApprove(app); }}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-emerald-700 hover:bg-emerald-50"
            >
              <CheckCircle size={15} /> Approve
            </button>
            <button
              onClick={() => { onClose(); onReject(app); }}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-red-600 hover:bg-red-50"
            >
              <XCircle size={15} /> Reject
            </button>
            <button
              onClick={() => { onClose(); onCancel(app); }}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-slate-600 hover:bg-slate-100"
            >
              <Ban size={15} /> Cancel Application
            </button>
          </>
        )}
      </div>
    </>,
    document.body
  )
}

export default function ApplicationsTable({
  applications = [],
  meta = {},
  page = 1,
  isLoading = false,
  canAct = true,
  onPageChange,
  onApprove,
  onReject,
  onCancel,
}) {
  const [openMenu, setOpenMenu] = useState(null)
  const [menuPos, setMenuPos] = useState({ top: 0, right: 0 })

  const totalPages = meta.totalPages || 1
  const totalLabel = typeof meta.total === 'number'
    ? `${meta.total} application${meta.total === 1 ? '' : 's'}`
    : `${applications.length} application${applications.length === 1 ? '' : 's'}`

  const handleOpenMenu = (e, id) => {
    const rect = e.currentTarget.getBoundingClientRect()
    setMenuPos({ top: rect.bottom + 4, right: window.innerWidth - rect.right })
    setOpenMenu(openMenu === id ? null : id)
  }

  const activeApp = applications.find((a) => a.id === openMenu)

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <div className="animate-spin h-7 w-7 border-3 border-blue-600 border-t-transparent rounded-full" />
        </div>
      ) : applications.length === 0 ? (
        <div className="p-16 text-center">
          <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <FileCheck2 size={24} className="text-slate-400" />
          </div>
          <h3 className="text-base font-semibold text-slate-900">No Applications Found</h3>
          <p className="text-sm text-slate-500 mt-1">Adjust your filters or check back later.</p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Application ID</th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Seller Name</th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Seller Phone</th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Plan Name</th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Amount</th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Currency</th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Application Date</th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Status</th>
                  <th className="text-right text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {applications.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3.5">
                      <Link
                        href={`/dashboard/subscriptions/applications/${app.id}`}
                        className="text-xs font-mono text-blue-600 hover:underline"
                        title={app.id}
                      >
                        {String(app.id).slice(-8)}
                      </Link>
                    </td>
                    <td className="px-4 py-3.5">
                      <Link
                        href={`/dashboard/subscriptions/applications/${app.id}`}
                        className="text-sm font-medium text-slate-900 hover:text-blue-600"
                      >
                        {app.sellerName}
                      </Link>
                    </td>
                    <td className="px-4 py-3.5 text-sm text-slate-600">{app.phone}</td>
                    <td className="px-4 py-3.5 text-sm text-slate-700">{app.planName}</td>
                    <td className="px-4 py-3.5 text-sm font-medium text-slate-900">
                      {app.amount != null ? Number(app.amount).toLocaleString() : 'N/A'}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-slate-600">{app.currency}</td>
                    <td className="px-4 py-3.5 text-sm text-slate-600">{formatDate(app.applicationDate)}</td>
                    <td className="px-4 py-3.5">
                      <ApplicationStatusBadge status={app.status} />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <Link
                          href={`/dashboard/subscriptions/applications/${app.id}`}
                          className="p-1.5 rounded-md text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                          title="View Details"
                        >
                          <Eye size={16} />
                        </Link>
                        <button
                          type="button"
                          onClick={(e) => handleOpenMenu(e, app.id)}
                          className="p-1.5 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                          title="More Actions"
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

      {activeApp && (
        <DropdownMenu
          pos={menuPos}
          app={activeApp}
          canAct={canAct}
          onClose={() => setOpenMenu(null)}
          onApprove={onApprove}
          onReject={onReject}
          onCancel={onCancel}
        />
      )}
    </div>
  )
}
