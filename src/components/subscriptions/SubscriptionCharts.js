'use client'

import { useMemo } from 'react'
import {
  BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'

export default function SubscriptionCharts({ stats = {}, recentSubscriptions = [] }) {
  const statusDistribution = useMemo(() => {
    const items = [
      { name: 'Active', value: stats.active ?? 0, color: '#10b981' },
      { name: 'Trial', value: stats.trial ?? 0, color: '#2563eb' },
      { name: 'Expired', value: stats.expired ?? 0, color: '#64748b' },
      { name: 'Suspended', value: stats.suspended ?? 0, color: '#f97316' },
      { name: 'Cancelled', value: stats.cancelled ?? 0, color: '#1e293b' },
      { name: 'Rejected', value: stats.rejected ?? 0, color: '#ef4444' },
    ]
    return items.filter((d) => d.value > 0)
  }, [stats])

  const planDistribution = useMemo(() => {
    const map = new Map()
    recentSubscriptions
      .filter((s) => s.type === 'PAID')
      .forEach((s) => {
        const key = s.planName || 'Unknown'
        const current = map.get(key) || { plan: key, count: 0 }
        current.count += 1
        map.set(key, current)
      })
    return Array.from(map.values())
  }, [recentSubscriptions])

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
        <h3 className="text-sm font-semibold text-slate-900 mb-4">Subscription Status Breakdown</h3>
        {statusDistribution.length === 0 ? (
          <div className="h-[260px] flex items-center justify-center text-sm text-slate-400">
            No subscription status data available
          </div>
        ) : (
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {statusDistribution.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '13px' }} />
                <Legend verticalAlign="bottom" height={32} formatter={(v) => <span className="text-xs text-slate-700">{v}</span>} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
        <h3 className="text-sm font-semibold text-slate-900 mb-4">Recent Paid Subscriptions by Plan</h3>
        {planDistribution.length === 0 ? (
          <div className="h-[260px] flex items-center justify-center text-sm text-slate-400">
            No recent paid subscriptions
          </div>
        ) : (
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={planDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="plan" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '13px' }} />
                <Bar dataKey="count" fill="#2563eb" radius={[4, 4, 0, 0]} maxBarSize={48} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  )
}
