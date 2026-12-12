'use client'

import { useQueries } from '@tanstack/react-query'
import { getDashboard } from '@/services/dashboard.service'
import { getSubscriptions, getApplications } from '@/services/subscription.service'
import { extractListAndMeta } from '@/utils/subscriptionNormalizer'

function resolveCount(listRes, dashboardSubStats, dashboardKey) {
  const { meta } = extractListAndMeta(listRes, ['subscriptions', 'applications'])
  if (typeof meta?.total === 'number') {
    return { value: meta.total, source: 'list-meta' }
  }
  const dashVal = dashboardSubStats?.[dashboardKey]
  if (typeof dashVal === 'number') {
    return { value: dashVal, source: 'dashboard' }
  }
  return { value: null, source: 'missing' }
}

export function useSubscriptionDashboard() {
  const results = useQueries({
    queries: [
      { queryKey: ['dashboard'], queryFn: getDashboard },
      { queryKey: ['sub-count', 'TRIAL'], queryFn: () => getSubscriptions({ status: 'TRIAL', page: 1, limit: 1 }) },
      { queryKey: ['sub-count', 'ACTIVE'], queryFn: () => getSubscriptions({ status: 'ACTIVE', page: 1, limit: 1 }) },
      { queryKey: ['sub-count', 'EXPIRED'], queryFn: () => getSubscriptions({ status: 'EXPIRED', page: 1, limit: 1 }) },
      { queryKey: ['sub-count', 'SUSPENDED'], queryFn: () => getSubscriptions({ status: 'SUSPENDED', page: 1, limit: 1 }) },
      { queryKey: ['sub-count', 'CANCELLED'], queryFn: () => getSubscriptions({ status: 'CANCELLED', page: 1, limit: 1 }) },
      { queryKey: ['sub-count', 'REJECTED'], queryFn: () => getSubscriptions({ status: 'REJECTED', page: 1, limit: 1 }) },
      { queryKey: ['sub-count', 'PAID'], queryFn: () => getSubscriptions({ type: 'PAID', page: 1, limit: 1 }) },
      { queryKey: ['app-count', 'PENDING'], queryFn: () => getApplications({ status: 'PENDING', page: 1, limit: 1 }) },
    ],
  })

  const [
    dashboardQ,
    trialQ,
    activeQ,
    expiredQ,
    suspendedQ,
    cancelledQ,
    rejectedQ,
    paidQ,
    pendingAppQ,
  ] = results

  const isLoading = results.some((q) => q.isLoading)
  const isFetching = results.some((q) => q.isFetching)
  const firstError = results.slice(1).find((q) => q.isError)?.error || (dashboardQ.isError && results.every((q) => q.isError) ? dashboardQ.error : null)

  const dashboardSubStats = dashboardQ.data?.data?.subscriptions || {}

  const statsMap = {
    trial: resolveCount(trialQ.data, dashboardSubStats, 'trial'),
    active: resolveCount(activeQ.data, dashboardSubStats, 'active'),
    expired: resolveCount(expiredQ.data, dashboardSubStats, 'expired'),
    suspended: resolveCount(suspendedQ.data, dashboardSubStats, 'suspended'),
    cancelled: resolveCount(cancelledQ.data, dashboardSubStats, 'cancelled'),
    rejected: resolveCount(rejectedQ.data, dashboardSubStats, 'rejected'),
    paid: resolveCount(paidQ.data, dashboardSubStats, 'paid'),
    pendingApplications: resolveCount(pendingAppQ.data, dashboardSubStats, 'pendingApplications'),
  }

  const missingFields = Object.entries(statsMap)
    .filter(([, entry]) => entry.source === 'missing')
    .map(([key]) => key)

  const stats = {
    trial: statsMap.trial.value,
    active: statsMap.active.value,
    expired: statsMap.expired.value,
    suspended: statsMap.suspended.value,
    cancelled: statsMap.cancelled.value,
    rejected: statsMap.rejected.value,
    paid: statsMap.paid.value,
    pendingApplications: statsMap.pendingApplications.value,
  }

  const refetchAll = () => Promise.all(results.map((q) => q.refetch()))

  return {
    stats,
    missingFields,
    dashboardData: dashboardQ.data?.data || {},
    isLoading,
    isFetching,
    error: firstError,
    refetchAll,
  }
}
