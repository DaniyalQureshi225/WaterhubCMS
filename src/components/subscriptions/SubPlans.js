'use client'

import { useState } from 'react'
import { createPortal } from 'react-dom'
import { Eye, Edit3, Trash2, Power, MoreHorizontal, Layers } from 'lucide-react'
import Badge from '@/components/ui/Badge'
import { formatDate } from '@/utils/dateUtils'
import { formatCurrencyAmount, formatDuration } from '@/utils/subscriptionNormalizer'

function DropdownMenu({ pos, plan, canAct, onClose, onView, onEdit, onToggleStatus, onDelete }) {
  return createPortal(
    <>
      <div className="fixed inset-0 z-[999]" onClick={onClose} />
      <div
        className="fixed w-48 bg-white rounded-lg border border-slate-200 shadow-xl z-[1000] py-1"
        style={{ top: pos.top, right: pos.right }}
      >
        <button
          type="button"
          onClick={() => { onClose(); onView(plan); }}
          className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-slate-700 hover:bg-slate-50"
        >
          <Eye size={15} /> View Plan
        </button>
        {canAct && (
          <>
            <button
              type="button"
              onClick={() => { onClose(); onEdit(plan); }}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-blue-700 hover:bg-blue-50"
            >
              <Edit3 size={15} /> Edit Plan
            </button>
            <button
              type="button"
              onClick={() => { onClose(); onToggleStatus(plan); }}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-amber-700 hover:bg-amber-50"
            >
              <Power size={15} /> {plan.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
            </button>
            <div className="my-1 h-px bg-slate-100" />
            <button
              type="button"
              onClick={() => { onClose(); onDelete(plan); }}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-red-600 hover:bg-red-50"
            >
              <Trash2 size={15} /> Delete Plan
            </button>
          </>
        )}
      </div>
    </>,
    document.body
  )
}

export default function SubPlans({
  plans = [],
  isLoading = false,
  canAct = true,
  onView,
  onEdit,
  onToggleStatus,
  onDelete,
}) {
  const [openMenu, setOpenMenu] = useState(null)
  const [menuPos, setMenuPos] = useState({ top: 0, right: 0 })

  const handleOpenMenu = (e, id) => {
    const rect = e.currentTarget.getBoundingClientRect()
    setMenuPos({ top: rect.bottom + 4, right: window.innerWidth - rect.right })
    setOpenMenu(openMenu === id ? null : id)
  }

  const activePlan = plans.find((p) => p.id === openMenu)

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <div className="animate-spin h-7 w-7 border-3 border-blue-600 border-t-transparent rounded-full" />
        </div>
      ) : plans.length === 0 ? (
        <div className="p-16 text-center">
          <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Layers size={24} className="text-slate-400" />
          </div>
          <h3 className="text-base font-semibold text-slate-900">No Subscription Plans Found</h3>
          <p className="text-sm text-slate-500 mt-1">Create your first subscription plan to get started.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Plan Name</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Price</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Currency</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Duration</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Features</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Status</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Created Date</th>
                <th className="text-right text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {plans.map((plan) => (
                <tr key={plan.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3.5">
                    <button
                      type="button"
                      onClick={() => onView(plan)}
                      className="text-sm font-semibold text-slate-900 hover:text-blue-600 text-left"
                    >
                      {plan.name}
                    </button>
                  </td>
                  <td className="px-4 py-3.5 text-sm font-medium text-slate-900">
                    {formatCurrencyAmount(plan.price, plan.currency)}
                  </td>
                  <td className="px-4 py-3.5 text-xs font-semibold text-slate-600">{plan.currency}</td>
                  <td className="px-4 py-3.5 text-sm text-slate-700">
                    {formatDuration(plan.duration, plan.durationType)}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-600 max-w-xs">
                    {plan.features.length === 0 ? (
                      <span className="text-slate-400">None</span>
                    ) : (
                      <span className="line-clamp-2">{plan.features.join(' • ')}</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge variant={plan.status === 'ACTIVE' ? 'active' : 'inactive'}>
                      {plan.status === 'ACTIVE' ? 'Active' : 'Inactive'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5 text-sm text-slate-600">{formatDate(plan.createdAt)}</td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onView(plan)}
                        className="p-1.5 rounded-md text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                        title="View Plan"
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleOpenMenu(e, plan.id)}
                        className="p-1.5 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                        title="Plan Actions"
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
      )}

      {activePlan && (
        <DropdownMenu
          pos={menuPos}
          plan={activePlan}
          canAct={canAct}
          onClose={() => setOpenMenu(null)}
          onView={onView}
          onEdit={onEdit}
          onToggleStatus={onToggleStatus}
          onDelete={onDelete}
        />
      )}
    </div>
  )
}
