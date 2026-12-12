'use client'

import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { ChevronRight, Plus, RefreshCw, Info, AlertTriangle, X, Check, Trash2 } from 'lucide-react'
import Badge from '@/components/ui/Badge'
import SubPlans from '@/components/subscriptions/SubPlans'
import PlanFormDrawer from '@/components/subscriptions/PlanFormDrawer'
import { useAdminPlans, usePlanDetail } from '@/hooks/useAdminPlans'
import { createPlan, updatePlan, deletePlan } from '@/services/subscription.service'
import { buildPlanPayload } from '@/api/payloads'
import { formatDateTime } from '@/utils/dateUtils'
import { formatCurrencyAmount, formatDuration, getApiErrorMessage } from '@/utils/subscriptionNormalizer'
import useAuthStore from '@/store/authStore'

function PlanViewDrawer({ planId, fallbackPlan, isOpen, onClose }) {
  const { data: detail, isLoading } = usePlanDetail(isOpen ? planId : null)
  const plan = detail || fallbackPlan

  if (!isOpen || !plan) return null

  return (
    <>
      <div className="fixed inset-0 bg-black/40 z-50" onClick={onClose} />
      <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-white shadow-2xl flex flex-col">
        <div className="flex items-center justify-between px-6 h-[70px] border-b border-slate-200 flex-shrink-0">
          <h2 className="text-lg font-semibold text-slate-900">Plan Details</h2>
          <button type="button" onClick={onClose} className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {isLoading && (
            <div className="text-xs text-slate-400">Refreshing latest plan details...</div>
          )}

          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-xl font-bold text-slate-900">{plan.name}</h3>
              <p className="text-xs font-mono text-slate-400 mt-0.5">ID: {plan.id}</p>
            </div>
            <Badge variant={plan.status === 'ACTIVE' ? 'active' : 'inactive'}>
              {plan.status === 'ACTIVE' ? 'Active' : 'Inactive'}
            </Badge>
          </div>

          <div className="bg-slate-50 rounded-xl p-4 grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-xs text-slate-500 block">Price</span>
              <span className="font-bold text-slate-900 text-lg">{formatCurrencyAmount(plan.price, plan.currency)}</span>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">Currency</span>
              <span className="font-semibold text-slate-900">{plan.currency}</span>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">Duration</span>
              <span className="font-medium text-slate-900">{formatDuration(plan.duration, plan.durationType)}</span>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">Duration Type</span>
              <span className="font-medium text-slate-900">{plan.durationType}</span>
            </div>
          </div>

          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1.5">Description</span>
            <p className="text-sm text-slate-700 leading-relaxed">{plan.description || 'No description provided.'}</p>
          </div>

          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">Features</span>
            {plan.features.length === 0 ? (
              <p className="text-sm text-slate-400">No features listed.</p>
            ) : (
              <ul className="space-y-2">
                {plan.features.map((f, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-slate-700">
                    <Check size={15} className="text-emerald-500 flex-shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="border-t border-slate-100 pt-4 text-xs text-slate-500 space-y-1">
            <div>Created: {formatDateTime(plan.createdAt)}</div>
            {plan.updatedAt && <div>Last Updated: {formatDateTime(plan.updatedAt)}</div>}
          </div>
        </div>
      </div>
    </>
  )
}

function DeletePlanModal({ plan, isOpen, onClose, onConfirm, isSubmitting }) {
  if (!isOpen || !plan) return null

  return (
    <>
      <div className="fixed inset-0 bg-black/40 z-50" onClick={() => !isSubmitting && onClose()} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden" onClick={(e) => e.stopPropagation()}>
          <div className="flex items-center justify-between px-6 h-[64px] border-b border-slate-200">
            <h2 className="text-lg font-semibold text-slate-900">Delete Subscription Plan</h2>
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
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 flex items-start gap-3">
              <AlertTriangle size={18} className="text-amber-600 mt-0.5 flex-shrink-0" />
              <div className="text-xs text-amber-900 space-y-1">
                <p className="font-semibold text-sm">Warning before deleting &ldquo;{plan.name}&rdquo;</p>
                <p>
                  Deactivating a plan (marking it <strong>INACTIVE</strong>) is recommended instead of deleting. Deleting may be blocked by the backend if existing subscriptions or applications reference this plan.
                </p>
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
              onClick={() => onConfirm(plan)}
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium disabled:opacity-50"
            >
              <Trash2 size={15} />
              {isSubmitting ? 'Deleting...' : 'Confirm Delete'}
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

export default function SubscriptionPlansPage() {
  const queryClient = useQueryClient()
  const user = useAuthStore((s) => s.user)
  const canAct = !user?.role || ['ADMIN', 'SUPER_ADMIN'].includes(String(user.role).toUpperCase())

  const { data: plans = [], isLoading, isFetching, isError, error, refetch } = useAdminPlans()
  const [showForm, setShowForm] = useState(false)
  const [editingPlan, setEditingPlan] = useState(null)
  const [viewingPlan, setViewingPlan] = useState(null)
  const [deletingPlan, setDeletingPlan] = useState(null)

  const createPlanMutation = useMutation({
    mutationFn: ({ form, features }) => createPlan(buildPlanPayload({ ...form, features })),
    onSuccess: () => {
      toast.success('Subscription plan created successfully')
      queryClient.invalidateQueries({ queryKey: ['admin-plans'] })
      setShowForm(false)
      setEditingPlan(null)
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to create subscription plan'))
    },
  })

  const updatePlanMutation = useMutation({
    mutationFn: ({ form, features, editPlan }) =>
      updatePlan({ id: editPlan.id, ...buildPlanPayload({ ...form, features }) }),
    onSuccess: () => {
      toast.success('Subscription plan updated successfully')
      queryClient.invalidateQueries({ queryKey: ['admin-plans'] })
      queryClient.invalidateQueries({ queryKey: ['admin-plan'] })
      setShowForm(false)
      setEditingPlan(null)
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to update subscription plan'))
    },
  })

  const toggleStatusMutation = useMutation({
    mutationFn: (plan) =>
      updatePlan({
        id: plan.id,
        name: plan.name,
        price: plan.price,
        currency: plan.currency,
        duration: plan.duration,
        durationType: plan.durationType,
        description: plan.description,
        features: plan.features,
        status: plan.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE',
      }),
    onSuccess: (_, plan) => {
      const nextLabel = plan.status === 'ACTIVE' ? 'deactivated' : 'activated'
      toast.success(`Plan "${plan.name}" ${nextLabel}.`)
      queryClient.invalidateQueries({ queryKey: ['admin-plans'] })
      queryClient.invalidateQueries({ queryKey: ['admin-plan', plan.id] })
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to update plan status'))
    },
  })

  const deletePlanMutation = useMutation({
    mutationFn: (id) => deletePlan(id),
    onSuccess: () => {
      toast.success('Subscription plan deleted')
      queryClient.invalidateQueries({ queryKey: ['admin-plans'] })
      setDeletingPlan(null)
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to delete plan'))
    },
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-sm text-slate-500">
            <span>Dashboard</span>
            <ChevronRight size={14} />
            <span>Subscriptions</span>
            <ChevronRight size={14} />
            <span className="text-slate-900 font-medium">Plans</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">Subscription Plans</h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage available subscription plans. Prefer marking unused plans INACTIVE instead of deleting them.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex items-center gap-2 px-4 py-2.5 border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg transition-colors disabled:opacity-60"
          >
            <RefreshCw size={15} className={isFetching ? 'animate-spin' : ''} />
            Refresh
          </button>
          {canAct && (
            <button
              type="button"
              onClick={() => { setEditingPlan(null); setShowForm(true) }}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg shadow-lg shadow-blue-600/25 transition-all"
            >
              <Plus size={16} />
              Create Plan
            </button>
          )}
        </div>
      </div>

      <div className="flex items-start gap-3 p-4 bg-blue-50 border border-blue-200 rounded-xl text-sm text-blue-800">
        <Info size={18} className="text-blue-600 mt-0.5 flex-shrink-0" />
        <p>
          Updating or deactivating a plan applies to new applications only. Existing subscription entitlements and historical applications keep their original snapshotted plan data.
        </p>
      </div>

      {isError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-sm text-red-700">
            <AlertTriangle size={17} />
            <span>{getApiErrorMessage(error, 'Failed to load subscription plans.')}</span>
          </div>
          <button
            type="button"
            onClick={() => refetch()}
            className="px-3 py-1.5 rounded-lg bg-white border border-red-200 text-xs font-medium text-red-700 hover:bg-red-100"
          >
            Retry
          </button>
        </div>
      )}

      <SubPlans
        plans={plans}
        isLoading={isLoading}
        canAct={canAct}
        onView={(plan) => setViewingPlan(plan)}
        onEdit={(plan) => { setEditingPlan(plan); setShowForm(true) }}
        onToggleStatus={(plan) => toggleStatusMutation.mutate(plan)}
        onDelete={(plan) => setDeletingPlan(plan)}
      />

      <PlanFormDrawer
        isOpen={showForm}
        onClose={() => { setShowForm(false); setEditingPlan(null) }}
        mutation={editingPlan ? updatePlanMutation : createPlanMutation}
        editPlan={editingPlan}
      />

      <PlanViewDrawer
        planId={viewingPlan?.id}
        fallbackPlan={viewingPlan}
        isOpen={!!viewingPlan}
        onClose={() => setViewingPlan(null)}
      />

      <DeletePlanModal
        plan={deletingPlan}
        isOpen={!!deletingPlan}
        onClose={() => !deletePlanMutation.isPending && setDeletingPlan(null)}
        onConfirm={(plan) => deletePlanMutation.mutate(plan.id)}
        isSubmitting={deletePlanMutation.isPending}
      />
    </div>
  )
}
