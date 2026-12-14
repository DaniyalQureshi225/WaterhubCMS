'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import {
  ChevronRight, ArrowLeft, CheckCircle, XCircle, Ban, RefreshCw,
  AlertTriangle, Store, Layers, CreditCard, FileText, IdCard
} from 'lucide-react'
import { Card, CardHeader, CardContent } from '@/components/ui/Card'
import { ApplicationStatusBadge } from '@/components/subscriptions/StatusBadges'
import ScreenshotPreview from '@/components/subscriptions/ScreenshotPreview'
import {
  ApproveApplicationModal,
  RejectApplicationModal,
  CancelApplicationModal,
} from '@/components/subscriptions/ApplicationActionModals'
import { useApplicationDetail } from '@/hooks/useAdminApplications'
import { approveApplication, rejectApplication, cancelApplication } from '@/services/subscription.service'
import { applicationStatusDisplayName } from '@/constants/subscriptionStatus'
import { formatDateTime } from '@/utils/dateUtils'
import { formatCurrencyAmount, formatDuration, getApiErrorMessage } from '@/utils/subscriptionNormalizer'
import useAuthStore from '@/store/authStore'

export default function ApplicationDetailPage() {
  const { id } = useParams()
  const queryClient = useQueryClient()
  const user = useAuthStore((s) => s.user)
  const canAct = !user?.role || ['ADMIN', 'SUPER_ADMIN'].includes(String(user.role).toUpperCase())

  const { data: app, isLoading, isFetching, isError, error, refetch } = useApplicationDetail(id)

  const [showApprove, setShowApprove] = useState(false)
  const [showReject, setShowReject] = useState(false)
  const [showCancel, setShowCancel] = useState(false)
  const [approvalResult, setApprovalResult] = useState(null)

  function invalidateAll() {
    queryClient.invalidateQueries({ queryKey: ['subscription-application', id] })
    queryClient.invalidateQueries({ queryKey: ['subscription-applications'] })
    queryClient.invalidateQueries({ queryKey: ['admin-subscriptions'] })
    queryClient.invalidateQueries({ queryKey: ['sub-count'] })
    queryClient.invalidateQueries({ queryKey: ['app-count'] })
    queryClient.invalidateQueries({ queryKey: ['dashboard'] })
  }

  const approveMutation = useMutation({
    mutationFn: () => approveApplication(id),
    onSuccess: (res) => {
      const payload = res?.data || {}
      const sub = payload.subscription || payload
      const alreadyApproved =
        String(res?.message || '').toLowerCase().includes('already') ||
        payload.alreadyApproved === true

      toast.success(
        alreadyApproved
          ? (res?.message || 'Application was already approved.')
          : (res?.message || 'Application approved successfully.')
      )

      setApprovalResult({
        message: res?.message || 'Application approved successfully.',
        subscriptionId: sub?._id || sub?.id || payload.subscriptionId || app?.subscriptionId || null,
        startDate: sub?.startDate || payload.startDate || null,
        endDate: sub?.endDate || sub?.expiryDate || payload.endDate || null,
        amount: sub?.amount ?? sub?.price ?? app?.amount,
        currency: sub?.currency || app?.currency || 'PKR',
        planName: sub?.planSnapshot?.name || sub?.planName || app?.planName,
      })
      setShowApprove(false)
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
    mutationFn: (reason) => rejectApplication(id, reason),
    onSuccess: (res) => {
      toast.success(res?.message || 'Application rejected.')
      setShowReject(false)
      invalidateAll()
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to reject application.'))
    },
  })

  const cancelMutation = useMutation({
    mutationFn: (reason) => cancelApplication(id, reason),
    onSuccess: (res) => {
      toast.success(res?.message || 'Application cancelled.')
      setShowCancel(false)
      invalidateAll()
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to cancel application.'))
    },
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[45vh]">
        <div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full" />
      </div>
    )
  }

  if (isError || !app?.id) {
    return (
      <div className="space-y-4">
        <Link
          href="/dashboard/subscriptions/applications"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft size={16} /> Back to Applications
        </Link>
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-red-700 text-sm">
            <AlertTriangle size={18} />
            <span>{getApiErrorMessage(error, 'Application not found.')}</span>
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

  const isPending = app.status === 'PENDING'

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-sm text-slate-500">
            <span>Dashboard</span>
            <ChevronRight size={14} />
            <Link href="/dashboard/subscriptions/applications" className="hover:text-slate-800">Applications</Link>
            <ChevronRight size={14} />
            <span className="text-slate-900 font-medium font-mono">{String(app.id).slice(-8)}</span>
          </div>
          <div className="flex items-center gap-3 mt-1.5">
            <h1 className="text-2xl font-bold text-slate-900">{app.sellerName}</h1>
            <ApplicationStatusBadge status={app.status} />
          </div>
          <p className="text-xs text-slate-500 font-mono mt-1">Application ID: {app.id}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/dashboard/subscriptions/applications"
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
          {canAct && isPending && (
            <>
              <button
                type="button"
                onClick={() => setShowApprove(true)}
                disabled={approveMutation.isPending}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium shadow-md shadow-emerald-600/20 disabled:opacity-60"
              >
                <CheckCircle size={15} /> Approve
              </button>
              <button
                type="button"
                onClick={() => setShowReject(true)}
                disabled={rejectMutation.isPending}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-red-200 bg-white text-red-600 hover:bg-red-50 text-sm font-medium disabled:opacity-60"
              >
                <XCircle size={15} /> Reject
              </button>
              <button
                type="button"
                onClick={() => setShowCancel(true)}
                disabled={cancelMutation.isPending}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-sm font-medium disabled:opacity-60"
              >
                <Ban size={15} /> Cancel
              </button>
            </>
          )}
        </div>
      </div>

      {approvalResult && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 space-y-2">
          <div className="flex items-center gap-2 text-emerald-800 font-semibold text-sm">
            <CheckCircle size={18} className="text-emerald-600" />
            <span>{approvalResult.message}</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs text-emerald-900 pt-1">
            <div>
              <span className="text-emerald-700 block">New Subscription ID</span>
              {approvalResult.subscriptionId ? (
                <Link
                  href={`/dashboard/subscriptions/list/${approvalResult.subscriptionId}`}
                  className="font-mono font-semibold underline"
                >
                  {approvalResult.subscriptionId}
                </Link>
              ) : (
                <span className="font-medium">N/A</span>
              )}
            </div>
            <div>
              <span className="text-emerald-700 block">Plan Name</span>
              <span className="font-semibold">{approvalResult.planName || 'N/A'}</span>
            </div>
            <div>
              <span className="text-emerald-700 block">Approved Amount</span>
              <span className="font-semibold">{formatCurrencyAmount(approvalResult.amount, approvalResult.currency)}</span>
            </div>
            <div>
              <span className="text-emerald-700 block">Start Date</span>
              <span className="font-semibold">{formatDateTime(approvalResult.startDate)}</span>
            </div>
            <div>
              <span className="text-emerald-700 block">Expiry Date</span>
              <span className="font-semibold">{formatDateTime(approvalResult.endDate)}</span>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <CreditCard size={17} className="text-blue-600" />
                <h2 className="text-base font-semibold text-slate-900">Payment Information & Screenshot</h2>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 rounded-xl p-4">
                <div>
                  <span className="text-xs text-slate-500 block">Payment Amount</span>
                  <span className="text-lg font-bold text-slate-900">
                    {formatCurrencyAmount(app.amount, app.currency)}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Currency</span>
                  <span className="text-sm font-semibold text-slate-900">{app.currency}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Submitted On</span>
                  <span className="text-sm font-medium text-slate-900">{formatDateTime(app.applicationDate)}</span>
                </div>
              </div>

              <ScreenshotPreview path={app.paymentScreenshotPath} alt="Payment proof screenshot" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <IdCard size={17} className="text-blue-600" />
                <h2 className="text-base font-semibold text-slate-900">CNIC & Identity Verification</h2>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 rounded-xl p-4 text-sm">
                <div>
                  <span className="text-xs text-slate-500 block">Account Title</span>
                  <span className="font-medium text-slate-900">{app.accountTitle || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Name as per CNIC</span>
                  <span className="font-medium text-slate-900">{app.nameAsPerCnic || 'N/A'}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <span className="text-xs font-medium text-slate-600 block">CNIC Front Image</span>
                  <ScreenshotPreview
                    path={app.cnicFrontImage}
                    alt="CNIC front image"
                    emptyMessage="No CNIC front image uploaded"
                    downloadName="cnic-front"
                  />
                </div>
                <div className="space-y-2">
                  <span className="text-xs font-medium text-slate-600 block">CNIC Back Image</span>
                  <ScreenshotPreview
                    path={app.cnicBackImage}
                    alt="CNIC back image"
                    emptyMessage="No CNIC back image uploaded"
                    downloadName="cnic-back"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <FileText size={17} className="text-blue-600" />
                <h2 className="text-base font-semibold text-slate-900">Application Information & History</h2>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-xs text-slate-500 block">Application Date</span>
                  <span className="font-medium text-slate-900">{formatDateTime(app.applicationDate)}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Current Application Status</span>
                  <div className="mt-1"><ApplicationStatusBadge status={app.status} /></div>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Reviewed Date</span>
                  <span className="font-medium text-slate-900">{app.reviewedAt ? formatDateTime(app.reviewedAt) : 'Not reviewed yet'}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Reviewed By</span>
                  <span className="font-medium text-slate-900">{app.reviewedBy || 'N/A'}</span>
                </div>
                {app.subscriptionId && (
                  <div className="sm:col-span-2">
                    <span className="text-xs text-slate-500 block">Generated Subscription Reference</span>
                    <Link
                      href={`/dashboard/subscriptions/list/${app.subscriptionId}`}
                      className="text-sm font-mono font-medium text-blue-600 hover:underline"
                    >
                      {app.subscriptionId}
                    </Link>
                  </div>
                )}
              </div>

              {app.rejectionReason && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4">
                  <span className="text-xs font-semibold text-red-700 uppercase tracking-wider block">Rejection Reason</span>
                  <p className="text-sm text-red-900 mt-1">{app.rejectionReason}</p>
                </div>
              )}

              {app.cancellationReason && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <span className="text-xs font-semibold text-slate-600 uppercase tracking-wider block">Cancellation Reason</span>
                  <p className="text-sm text-slate-800 mt-1">{app.cancellationReason}</p>
                </div>
              )}

              <div>
                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Status History</h3>
                {app.statusHistory.length === 0 ? (
                  <p className="text-sm text-slate-400">No status history entries recorded.</p>
                ) : (
                  <div className="space-y-3">
                    {app.statusHistory.map((entry, idx) => {
                      const entryStatus = (entry.status || entry.toStatus || entry.newStatus || '').toUpperCase()
                      const ts = entry.changedAt || entry.timestamp || entry.date || entry.createdAt
                      const by = typeof entry.changedBy === 'object'
                        ? (entry.changedBy?.name || entry.changedBy?.email || entry.changedBy?._id)
                        : (entry.changedBy || entry.adminName)
                      return (
                        <div key={idx} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-sm">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              {entryStatus && <ApplicationStatusBadge status={entryStatus} />}
                              {entry.fromStatus && (
                                <span className="text-xs text-slate-500">
                                  from {applicationStatusDisplayName(entry.fromStatus)}
                                </span>
                              )}
                            </div>
                            {ts && <span className="text-xs text-slate-500">{formatDateTime(ts)}</span>}
                          </div>
                          {entry.reason && <p className="text-slate-700 mt-1.5">{entry.reason}</p>}
                          {by && <p className="text-xs text-slate-500 mt-1">By: {by}</p>}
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
                <span className="font-medium text-slate-900">{app.sellerName}</span>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">Phone Number</span>
                <span className="font-medium text-slate-900">{app.phone}</span>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">Seller ID</span>
                <span className="font-mono text-xs text-slate-700 break-all">{app.sellerId || 'N/A'}</span>
              </div>
              {app.shopName && app.shopName !== app.sellerName && (
                <div>
                  <span className="text-xs text-slate-500 block">Shop Name</span>
                  <span className="font-medium text-slate-900">{app.shopName}</span>
                </div>
              )}
              {app.email && (
                <div>
                  <span className="text-xs text-slate-500 block">Email</span>
                  <span className="font-medium text-slate-900">{app.email}</span>
                </div>
              )}
              {app.city && (
                <div>
                  <span className="text-xs text-slate-500 block">City</span>
                  <span className="font-medium text-slate-900">{app.city}</span>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Layers size={17} className="text-blue-600" />
                  <h2 className="text-base font-semibold text-slate-900">Plan Snapshot</h2>
                </div>
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                  Snapshotted
                </span>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div>
                <span className="text-xs text-slate-500 block">Plan Name</span>
                <span className="font-semibold text-slate-900">{app.planName}</span>
              </div>
              {app.planDescription && (
                <div>
                  <span className="text-xs text-slate-500 block">Description</span>
                  <p className="text-slate-700 text-xs leading-relaxed mt-0.5">{app.planDescription}</p>
                </div>
              )}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <span className="text-xs text-slate-500 block">Duration</span>
                  <span className="font-medium text-slate-900">
                    {formatDuration(app.planDuration, app.planDurationType)}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Duration Type</span>
                  <span className="font-medium text-slate-900">{app.planDurationType || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Plan Price</span>
                  <span className="font-medium text-slate-900">
                    {formatCurrencyAmount(app.planPrice, app.currency)}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Currency</span>
                  <span className="font-medium text-slate-900">{app.currency}</span>
                </div>
              </div>
              {Array.isArray(app.planSnapshot?.features) && app.planSnapshot.features.length > 0 && (
                <div className="pt-2 border-t border-slate-100">
                  <span className="text-xs text-slate-500 block mb-1.5">Included Features</span>
                  <ul className="space-y-1 text-xs text-slate-700 list-disc list-inside">
                    {app.planSnapshot.features.map((feat, idx) => (
                      <li key={idx}>{feat}</li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <ApproveApplicationModal
        application={app}
        isOpen={showApprove}
        onClose={() => !approveMutation.isPending && setShowApprove(false)}
        onConfirm={() => approveMutation.mutate()}
        isSubmitting={approveMutation.isPending}
      />

      <RejectApplicationModal
        application={app}
        isOpen={showReject}
        onClose={() => !rejectMutation.isPending && setShowReject(false)}
        onConfirm={(_, reason) => rejectMutation.mutate(reason)}
        isSubmitting={rejectMutation.isPending}
      />

      <CancelApplicationModal
        application={app}
        isOpen={showCancel}
        onClose={() => !cancelMutation.isPending && setShowCancel(false)}
        onConfirm={(_, reason) => cancelMutation.mutate(reason)}
        isSubmitting={cancelMutation.isPending}
      />
    </div>
  )
}
