'use client'

import Link from 'next/link'
import { ChevronRight, RefreshCw, AlertTriangle, ArrowRight, Clock, Layers, FileCheck2 } from 'lucide-react'
import { Card, CardHeader, CardContent } from '@/components/ui/Card'
import SubStatsCards from '@/components/subscriptions/SubStatsCards'
import SubscriptionCharts from '@/components/subscriptions/SubscriptionCharts'
import RecentActivityTimeline from '@/components/subscriptions/RecentActivityTimeline'
import { SubscriptionStatusBadge, ApplicationStatusBadge } from '@/components/subscriptions/StatusBadges'
import { useSubscriptionDashboard } from '@/hooks/useSubscriptionDashboard'
import { useAdminSubscriptions } from '@/hooks/useAdminSubscriptions'
import { useAdminApplications } from '@/hooks/useAdminApplications'
import { useTrialDuration } from '@/hooks/useTrialDuration'
import { formatDate } from '@/utils/dateUtils'
import { formatCurrencyAmount, getApiErrorMessage } from '@/utils/subscriptionNormalizer'

export default function SubscriptionDashboardPage() {
  const { stats, missingFields, isLoading, isFetching, error, refetchAll } = useSubscriptionDashboard()
  const { data: recentSubsData, isLoading: subsLoading, refetch: refetchSubs } = useAdminSubscriptions({ page: 1, limit: 8 })
  const { data: pendingAppsData, isLoading: appsLoading, refetch: refetchApps } = useAdminApplications({ status: 'PENDING', page: 1, limit: 5 })
  const { data: trialConfig } = useTrialDuration()

  const recentSubscriptions = recentSubsData?.subscriptions || []
  const pendingApplications = pendingAppsData?.applications || []

  function handleRefresh() {
    refetchAll()
    refetchSubs()
    refetchApps()
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-sm text-slate-500">
            <span>Dashboard</span>
            <ChevronRight size={14} />
            <span className="text-slate-900 font-medium">Subscriptions</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">Subscription Dashboard</h1>
          <p className="text-sm text-slate-500 mt-1">
            Overview of seller entitlements, purchase applications, plans, and trial settings.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleRefresh}
            disabled={isFetching}
            className="inline-flex items-center gap-2 px-4 py-2.5 border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg transition-colors disabled:opacity-60"
          >
            <RefreshCw size={15} className={isFetching ? 'animate-spin' : ''} />
            Refresh
          </button>
          <Link
            href="/dashboard/subscriptions/applications"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg shadow-lg shadow-blue-600/25 transition-all"
          >
            <FileCheck2 size={16} />
            Review Applications
          </Link>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center min-h-[30vh]">
          <div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full" />
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-red-700 text-sm">
            <AlertTriangle size={18} />
            <span>{getApiErrorMessage(error, 'Failed to load subscription statistics.')}</span>
          </div>
          <button
            onClick={handleRefresh}
            className="px-3 py-1.5 rounded-lg bg-white border border-red-200 text-xs font-medium text-red-700 hover:bg-red-100"
          >
            Retry
          </button>
        </div>
      ) : (
        <>
          {missingFields.length > 0 && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 flex items-start gap-3">
              <AlertTriangle size={18} className="text-amber-600 mt-0.5 flex-shrink-0" />
              <div className="text-sm text-amber-800">
                <p className="font-medium">Some backend totals were not returned by the API</p>
                <p className="text-xs text-amber-700 mt-0.5">
                  Missing non-paginated totals (`meta.total` or `/dashboard/admin` counts) for: {missingFields.join(', ')}.
                </p>
              </div>
            </div>
          )}

          <SubStatsCards stats={stats} />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              href="/dashboard/subscriptions/applications"
              className="bg-white rounded-xl border border-slate-200 p-4 hover:border-blue-300 hover:shadow-sm transition-all flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center">
                  <FileCheck2 size={18} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">Purchase Applications</p>
                  <p className="text-xs text-slate-500">Approve, reject, or cancel requests</p>
                </div>
              </div>
              <ArrowRight size={16} className="text-slate-400" />
            </Link>

            <Link
              href="/dashboard/subscriptions/plans"
              className="bg-white rounded-xl border border-slate-200 p-4 hover:border-blue-300 hover:shadow-sm transition-all flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <Layers size={18} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">Subscription Plans</p>
                  <p className="text-xs text-slate-500">Create, edit, and manage plans</p>
                </div>
              </div>
              <ArrowRight size={16} className="text-slate-400" />
            </Link>

            <Link
              href="/dashboard/subscriptions/trial-settings"
              className="bg-white rounded-xl border border-slate-200 p-4 hover:border-blue-300 hover:shadow-sm transition-all flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Clock size={18} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">Trial Configuration</p>
                  <p className="text-xs text-slate-500">
                    Current trial: {trialConfig?.days != null ? `${trialConfig.days} days` : 'Configured in settings'}
                  </p>
                </div>
              </div>
              <ArrowRight size={16} className="text-slate-400" />
            </Link>
          </div>

          <SubscriptionCharts stats={stats} recentSubscriptions={recentSubscriptions} />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-semibold text-slate-900">Pending Applications</h3>
                    <p className="text-xs text-slate-500 mt-0.5">Latest seller purchase applications awaiting review</p>
                  </div>
                  <Link href="/dashboard/subscriptions/applications" className="text-xs font-medium text-blue-600 hover:text-blue-700 inline-flex items-center gap-1">
                    View All <ArrowRight size={13} />
                  </Link>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                {appsLoading ? (
                  <div className="flex items-center justify-center py-10">
                    <div className="animate-spin h-6 w-6 border-3 border-blue-600 border-t-transparent rounded-full" />
                  </div>
                ) : pendingApplications.length === 0 ? (
                  <div className="px-5 py-10 text-center text-sm text-slate-400">
                    No pending applications right now.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-100">
                          <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Seller</th>
                          <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Plan</th>
                          <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Amount</th>
                          <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Applied</th>
                          <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Status</th>
                          <th className="text-right text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {pendingApplications.map((app) => (
                          <tr key={app.id} className="hover:bg-slate-50 transition-colors">
                            <td className="px-4 py-3">
                              <p className="text-sm font-medium text-slate-900">{app.sellerName}</p>
                              <p className="text-xs text-slate-500">{app.phone}</p>
                            </td>
                            <td className="px-4 py-3 text-sm text-slate-600">{app.planName}</td>
                            <td className="px-4 py-3 text-sm font-medium text-slate-900">
                              {formatCurrencyAmount(app.amount, app.currency)}
                            </td>
                            <td className="px-4 py-3 text-sm text-slate-600">{formatDate(app.applicationDate)}</td>
                            <td className="px-4 py-3"><ApplicationStatusBadge status={app.status} /></td>
                            <td className="px-4 py-3 text-right">
                              <Link
                                href={`/dashboard/subscriptions/applications/${app.id}`}
                                className="text-xs font-medium text-blue-600 hover:text-blue-700"
                              >
                                Review
                              </Link>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold text-slate-900">Recent Activity</h3>
                  <Link href="/dashboard/subscriptions/list" className="text-xs font-medium text-blue-600 hover:text-blue-700">
                    View All
                  </Link>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <RecentActivityTimeline subscriptions={recentSubscriptions} />
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-semibold text-slate-900">Recent Subscriptions</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Latest seller subscription entitlements</p>
                </div>
                <Link href="/dashboard/subscriptions/list" className="text-xs font-medium text-blue-600 hover:text-blue-700 inline-flex items-center gap-1">
                  View All Subscriptions <ArrowRight size={13} />
                </Link>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {subsLoading ? (
                <div className="flex items-center justify-center py-10">
                  <div className="animate-spin h-6 w-6 border-3 border-blue-600 border-t-transparent rounded-full" />
                </div>
              ) : recentSubscriptions.length === 0 ? (
                <div className="px-5 py-10 text-center text-sm text-slate-400">
                  No subscriptions found.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100">
                        <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Seller</th>
                        <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Type</th>
                        <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Plan</th>
                        <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Expiry Date</th>
                        <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Status</th>
                        <th className="text-right text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {recentSubscriptions.map((s) => (
                        <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-4 py-3">
                            <p className="text-sm font-medium text-slate-900">{s.sellerName}</p>
                            <p className="text-xs text-slate-500">{s.phone}</p>
                          </td>
                          <td className="px-4 py-3 text-xs font-semibold text-slate-600">{s.type || 'N/A'}</td>
                          <td className="px-4 py-3 text-sm text-slate-600">{s.planName}</td>
                          <td className="px-4 py-3 text-sm text-slate-600">{formatDate(s.endDate)}</td>
                          <td className="px-4 py-3"><SubscriptionStatusBadge status={s.status} /></td>
                          <td className="px-4 py-3 text-right">
                            <Link
                              href={`/dashboard/subscriptions/list/${s.id}`}
                              className="text-xs font-medium text-blue-600 hover:text-blue-700"
                            >
                              Details
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
