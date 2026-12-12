'use client'

import { useState, useMemo, Suspense } from 'react'
import Link from 'next/link'
import { useSearchParams, useRouter } from 'next/navigation'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { ChevronRight, RefreshCw, Search, RotateCcw, AlertTriangle, CheckCircle } from 'lucide-react'
import ApplicationsTable from '@/components/subscriptions/ApplicationsTable'
import {
  ApproveApplicationModal,
  RejectApplicationModal,
  CancelApplicationModal,
} from '@/components/subscriptions/ApplicationActionModals'
import { useAdminApplications } from '@/hooks/useAdminApplications'
import { useAdminPlans } from '@/hooks/useAdminPlans'
import { approveApplication, rejectApplication, cancelApplication } from '@/services/subscription.service'
import { APPLICATION_STATUSES, applicationStatusDisplayName } from '@/constants/subscriptionStatus'
import { formatDateTime } from '@/utils/dateUtils'
import { formatCurrencyAmount, getApiErrorMessage } from '@/utils/subscriptionNormalizer'
import useAuthStore from '@/store/authStore'

const STATUS_TABS = [
  { label: 'Pending', value: 'PENDING' },
  { label: 'All', value: 'ALL' },
  { label: 'Approved', value: 'APPROVED' },
  { label: 'Rejected', value: 'REJECTED' },
  { label: 'Cancelled', value: 'CANCELLED' },
]

function ApplicationsContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const queryClient = useQueryClient()
  const user = useAuthStore((s) => s.user)
  const canAct = !user?.role || ['ADMIN', 'SUPER_ADMIN'].includes(String(user.role).toUpperCase())

  const urlStatus = (searchParams.get('status') || '').toUpperCase()
  const [statusFilter, setStatusFilter] = useState(
    urlStatus === 'ALL' ? '' : (APPLICATION_STATUSES.includes(urlStatus) ? urlStatus : 'PENDING')
  )
  const [search, setSearch] = useState('')
  const [planFilter, setPlanFilter] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [page, setPage] = useState(1)

  const [approveTarget, setApproveTarget] = useState(null)
  const [rejectTarget, setRejectTarget] = useState(null)
  const [cancelTarget, setCancelTarget] = useState(null)
  const [approvalSuccess, setApprovalSuccess] = useState(null)

  const apiParams = useMemo(() => ({
    page,
    limit: 10,
    status: statusFilter || undefined,
    planId: planFilter || undefined,
    plan: planFilter || undefined,
    search: search.trim() || undefined,
    startDate: startDate || undefined,
    endDate: endDate || undefined,
  }), [page, statusFilter, planFilter, search, startDate, endDate])

  const { data, isLoading, isFetching, isError, error, refetch } = useAdminApplications(apiParams)
  const { data: plans = [] } = useAdminPlans()

  const applications = useMemo(() => {
    const list = data?.applications || []
    if (!statusFilter) {
      return [...list].sort((a, b) => {
        if (a.status === 'PENDING' && b.status !== 'PENDING') return -1
        if (a.status !== 'PENDING' && b.status === 'PENDING') return 1
        return 0
      })
    }
    return list
  }, [data, statusFilter])

  const meta = data?.meta || {}

  function invalidateAll() {
    queryClient.invalidateQueries({ queryKey: ['subscription-applications'] })
    queryClient.invalidateQueries({ queryKey: ['subscription-application'] })
    queryClient.invalidateQueries({ queryKey: ['admin-subscriptions'] })
    queryClient.invalidateQueries({ queryKey: ['sub-count'] })
    queryClient.invalidateQueries({ queryKey: ['app-count'] })
    queryClient.invalidateQueries({ queryKey: ['dashboard'] })
  }

  const approveMutation = useMutation({
    mutationFn: (app) => approveApplication(app.id),
    onSuccess: (res, app) => {
      const payload = res?.data || {}
      const sub = payload.subscription || payload
      const alreadyApproved =
        String(res?.message || '').toLowerCase().includes('already') ||
        payload.alreadyApproved === true

      if (alreadyApproved) {
        toast.success(res?.message || 'Application was already approved.')
      } else {
        toast.success(res?.message || 'Application approved and subscription activated.')
      }

      setApprovalSuccess({
        message: res?.message || 'Application approved successfully.',
        subscriptionId: sub?._id || sub?.id || payload.subscriptionId || null,
        startDate: sub?.startDate || payload.startDate || null,
        endDate: sub?.endDate || sub?.expiryDate || payload.endDate || null,
        amount: sub?.amount ?? sub?.price ?? app.amount,
        currency: sub?.currency || app.currency || 'PKR',
        planName: sub?.planSnapshot?.name || sub?.planName || app.planName,
      })
      setApproveTarget(null)
      invalidateAll()
    },
    onError: (err) => {
      if (err.response?.status === 409) {
        invalidateAll()
      }
      toast.error(getApiErrorMessage(err, 'Failed to approve application.'))
    },
  })

  const rejectMutation = useMutation({
    mutationFn: ({ id, reason }) => rejectApplication(id, reason),
    onSuccess: (res) => {
      toast.success(res?.message || 'Application rejected.')
      setRejectTarget(null)
      invalidateAll()
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to reject application.'))
    },
  })

  const cancelMutation = useMutation({
    mutationFn: ({ id, reason }) => cancelApplication(id, reason),
    onSuccess: (res) => {
      toast.success(res?.message || 'Application cancelled.')
      setCancelTarget(null)
      invalidateAll()
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to cancel application.'))
    },
  })

  function handleTabChange(val) {
    const nextStatus = val === 'ALL' ? '' : val
    setStatusFilter(nextStatus)
    setPage(1)
    const nextUrl = val === 'PENDING'
      ? '/dashboard/subscriptions/applications'
      : `/dashboard/subscriptions/applications?status=${val}`
    router.replace(nextUrl)
  }

  function handleReset() {
    setStatusFilter('PENDING')
    setSearch('')
    setPlanFilter('')
    setStartDate('')
    setEndDate('')
    setPage(1)
    router.replace('/dashboard/subscriptions/applications')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-sm text-slate-500">
            <span>Dashboard</span>
            <ChevronRight size={14} />
            <span>Subscriptions</span>
            <ChevronRight size={14} />
            <span className="text-slate-900 font-medium">Applications</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">Subscription Applications</h1>
          <p className="text-sm text-slate-500 mt-1">
            Review seller payment proofs, approve new purchases, reject invalid requests, or cancel pending applications.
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

      {approvalSuccess && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <CheckCircle size={20} className="text-emerald-600 mt-0.5 flex-shrink-0" />
            <div className="text-sm text-emerald-900 space-y-1">
              <p className="font-semibold">{approvalSuccess.message}</p>
              <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-emerald-800">
                {approvalSuccess.subscriptionId && (
                  <span>
                    Subscription ID:{' '}
                    <Link
                      href={`/dashboard/subscriptions/list/${approvalSuccess.subscriptionId}`}
                      className="font-mono font-semibold underline"
                    >
                      {approvalSuccess.subscriptionId}
                    </Link>
                  </span>
                )}
                {approvalSuccess.planName && <span>Plan: <strong>{approvalSuccess.planName}</strong></span>}
                {approvalSuccess.amount != null && (
                  <span>Amount: <strong>{formatCurrencyAmount(approvalSuccess.amount, approvalSuccess.currency)}</strong></span>
                )}
                {approvalSuccess.startDate && <span>Start: <strong>{formatDateTime(approvalSuccess.startDate)}</strong></span>}
                {approvalSuccess.endDate && <span>Expiry: <strong>{formatDateTime(approvalSuccess.endDate)}</strong></span>}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setApprovalSuccess(null)}
            className="text-xs font-medium text-emerald-700 hover:text-emerald-900 self-start sm:self-center"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="flex items-center gap-1.5 border-b border-slate-200 overflow-x-auto">
        {STATUS_TABS.map((tab) => {
          const active = (statusFilter || 'ALL') === tab.value
          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => handleTabChange(tab.value)}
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

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="relative lg:col-span-2">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search seller name or phone..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1) }}
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }}
            className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Statuses</option>
            {APPLICATION_STATUSES.map((st) => (
              <option key={st} value={st}>{applicationStatusDisplayName(st)}</option>
            ))}
          </select>

          <select
            value={planFilter}
            onChange={(e) => { setPlanFilter(e.target.value); setPage(1) }}
            className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Plans</option>
            {plans.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>

          <input
            type="date"
            value={startDate}
            onChange={(e) => { setStartDate(e.target.value); setPage(1) }}
            aria-label="Application start date"
            className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <div className="flex items-center gap-2">
            <input
              type="date"
              value={endDate}
              onChange={(e) => { setEndDate(e.target.value); setPage(1) }}
              aria-label="Application end date"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-sm text-slate-600 hover:bg-slate-50 flex-shrink-0"
              title="Reset filters"
            >
              <RotateCcw size={14} />
              Reset
            </button>
          </div>
        </div>
      </div>

      {isError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-sm text-red-700">
            <AlertTriangle size={17} />
            <span>{getApiErrorMessage(error, 'Failed to load applications.')}</span>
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

      <ApplicationsTable
        applications={applications}
        meta={meta}
        page={page}
        isLoading={isLoading}
        canAct={canAct}
        onPageChange={setPage}
        onApprove={setApproveTarget}
        onReject={setRejectTarget}
        onCancel={setCancelTarget}
      />

      <ApproveApplicationModal
        application={approveTarget}
        isOpen={!!approveTarget}
        onClose={() => !approveMutation.isPending && setApproveTarget(null)}
        onConfirm={(app) => approveMutation.mutate(app)}
        isSubmitting={approveMutation.isPending}
      />

      <RejectApplicationModal
        application={rejectTarget}
        isOpen={!!rejectTarget}
        onClose={() => !rejectMutation.isPending && setRejectTarget(null)}
        onConfirm={(app, reason) => rejectMutation.mutate({ id: app.id, reason })}
        isSubmitting={rejectMutation.isPending}
      />

      <CancelApplicationModal
        application={cancelTarget}
        isOpen={!!cancelTarget}
        onClose={() => !cancelMutation.isPending && setCancelTarget(null)}
        onConfirm={(app, reason) => cancelMutation.mutate({ id: app.id, reason })}
        isSubmitting={cancelMutation.isPending}
      />
    </div>
  )
}

export default function SubscriptionApplicationsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-[40vh]">
          <div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full" />
        </div>
      }
    >
      <ApplicationsContent />
    </Suspense>
  )
}
