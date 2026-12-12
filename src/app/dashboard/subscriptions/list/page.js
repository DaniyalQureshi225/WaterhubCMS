'use client'

import { useState, useMemo, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { ChevronRight, RefreshCw, AlertTriangle } from 'lucide-react'
import SubFilterBar from '@/components/subscriptions/SubFilterBar'
import AllSubscriptionsTable from '@/components/subscriptions/AllSubscriptionsTable'
import StatusChangeModal from '@/components/subscriptions/StatusChangeModal'
import { useAdminSubscriptions } from '@/hooks/useAdminSubscriptions'
import { useAdminPlans } from '@/hooks/useAdminPlans'
import { updateSubscriptionStatus } from '@/services/subscription.service'
import {
  SUBSCRIPTION_STATUSES,
  subscriptionStatusDisplayName,
} from '@/constants/subscriptionStatus'
import { getApiErrorMessage } from '@/utils/subscriptionNormalizer'
import useAuthStore from '@/store/authStore'

const QUICK_TABS = [
  { label: 'All', value: '' },
  { label: 'Trial', value: 'TRIAL' },
  { label: 'Active', value: 'ACTIVE' },
  { label: 'Rejected', value: 'REJECTED' },
  { label: 'Expired', value: 'EXPIRED' },
  { label: 'Suspended', value: 'SUSPENDED' },
  { label: 'Cancelled', value: 'CANCELLED' },
]

function SubscriptionsListContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const queryClient = useQueryClient()
  const user = useAuthStore((s) => s.user)
  const canAct = !user?.role || ['ADMIN', 'SUPER_ADMIN'].includes(String(user.role).toUpperCase())

  const urlStatus = (searchParams.get('status') || '').toUpperCase()
  const urlType = (searchParams.get('type') || '').toUpperCase()

  const statusFilter = SUBSCRIPTION_STATUSES.includes(urlStatus) ? urlStatus : ''
  const typeFilter = ['TRIAL', 'PAID'].includes(urlType) ? urlType : ''

  const [localFilters, setLocalFilters] = useState({
    search: '',
    phone: '',
    plan: '',
  })
  const [pageState, setPageState] = useState({ scope: `${statusFilter}:${typeFilter}`, page: 1 })
  const [actionModal, setActionModal] = useState({ sub: null, targetStatus: '' })

  const currentScope = `${statusFilter}:${typeFilter}`
  const page = pageState.scope === currentScope ? pageState.page : 1
  const setPage = (nextPage) => setPageState({ scope: currentScope, page: nextPage })

  const filters = useMemo(() => ({
    ...localFilters,
    status: statusFilter,
    type: typeFilter,
  }), [localFilters, statusFilter, typeFilter])

  const apiParams = useMemo(() => ({
    page,
    limit: 10,
    search: filters.search.trim() || undefined,
    phone: filters.phone.trim() || undefined,
    status: filters.status || undefined,
    type: filters.type || undefined,
    plan: filters.plan || undefined,
    planId: filters.plan || undefined,
  }), [page, filters])

  const { data, isLoading, isFetching, isError, error, refetch } = useAdminSubscriptions(apiParams)
  const { data: plans = [] } = useAdminPlans()

  const subscriptions = data?.subscriptions || []
  const meta = data?.meta || {}

  const statusMutation = useMutation({
    mutationFn: ({ id, payload }) => updateSubscriptionStatus(id, payload),
    onSuccess: (res, { payload }) => {
      const updated = res?.data?.subscription || res?.data
      const returnedStatus = (updated?.status || payload.status || '').toUpperCase()
      const displayStatus = subscriptionStatusDisplayName(returnedStatus)

      if (payload.status === 'ACTIVE') {
        toast.success(
          res?.message || `Subscription updated. Current status: ${displayStatus}.`
        )
      } else {
        toast.success(res?.message || `Subscription marked as ${displayStatus}.`)
      }

      setActionModal({ sub: null, targetStatus: '' })
      queryClient.invalidateQueries({ queryKey: ['admin-subscriptions'] })
      queryClient.invalidateQueries({ queryKey: ['subscription-detail'] })
      queryClient.invalidateQueries({ queryKey: ['sub-count'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Unable to update subscription status.'))
    },
  })

  function syncUrl(nextStatus, nextType) {
    const params = new URLSearchParams()
    if (nextStatus) params.set('status', nextStatus)
    if (nextType) params.set('type', nextType)
    const qs = params.toString()
    router.replace(qs ? `/dashboard/subscriptions/list?${qs}` : '/dashboard/subscriptions/list')
  }

  function handleTabSelect(statusValue) {
    setPageState({ scope: `${statusValue}:${typeFilter}`, page: 1 })
    syncUrl(statusValue, typeFilter)
  }

  function handleFilterChange(key, value) {
    if (key === 'status') {
      setPageState({ scope: `${value}:${typeFilter}`, page: 1 })
      syncUrl(value, typeFilter)
      return
    }
    if (key === 'type') {
      setPageState({ scope: `${statusFilter}:${value}`, page: 1 })
      syncUrl(statusFilter, value)
      return
    }
    setLocalFilters((prev) => ({ ...prev, [key]: value }))
    setPageState({ scope: currentScope, page: 1 })
  }

  function handleReset() {
    setLocalFilters({ search: '', phone: '', plan: '' })
    setPageState({ scope: ':', page: 1 })
    router.replace('/dashboard/subscriptions/list')
  }

  const pageTitle = filters.status
    ? `${subscriptionStatusDisplayName(filters.status)} Subscriptions`
    : filters.type === 'PAID'
      ? 'Paid Subscriptions'
      : 'All Subscriptions'

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-sm text-slate-500">
            <span>Dashboard</span>
            <ChevronRight size={14} />
            <span>Subscriptions</span>
            <ChevronRight size={14} />
            <span className="text-slate-900 font-medium">{pageTitle}</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">{pageTitle}</h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage persisted seller subscription entitlements across all six backend statuses.
          </p>
        </div>

        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className="inline-flex items-center gap-2 px-4 py-2.5 border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg transition-colors disabled:opacity-60"
        >
          <RefreshCw size={15} className={isFetching ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      <div className="flex items-center gap-1.5 border-b border-slate-200 overflow-x-auto">
        {QUICK_TABS.map((tab) => {
          const active = filters.status === tab.value
          return (
            <button
              key={tab.label}
              type="button"
              onClick={() => handleTabSelect(tab.value)}
              className={`px-4 py-2.5 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
                active
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      <SubFilterBar
        filters={filters}
        plans={plans}
        onFilterChange={handleFilterChange}
        onReset={handleReset}
      />

      {isError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-sm text-red-700">
            <AlertTriangle size={17} />
            <span>{getApiErrorMessage(error, 'Failed to load subscriptions.')}</span>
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

      <AllSubscriptionsTable
        subscriptions={subscriptions}
        meta={meta}
        page={page}
        isLoading={isLoading}
        canAct={canAct}
        onPageChange={setPage}
        onAction={(sub, targetStatus) => setActionModal({ sub, targetStatus })}
      />

      <StatusChangeModal
        sub={actionModal.sub}
        initialTargetStatus={actionModal.targetStatus}
        isOpen={!!actionModal.sub}
        onClose={() => !statusMutation.isPending && setActionModal({ sub: null, targetStatus: '' })}
        onSubmit={(payload) => statusMutation.mutate({ id: actionModal.sub.id, payload })}
        isSubmitting={statusMutation.isPending}
      />
    </div>
  )
}

export default function SubscriptionsListPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-[40vh]">
          <div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full" />
        </div>
      }
    >
      <SubscriptionsListContent />
    </Suspense>
  )
}
