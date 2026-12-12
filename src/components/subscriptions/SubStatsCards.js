'use client'

import Link from 'next/link'
import {
  CheckCircle, Clock, XCircle, PauseCircle, Ban, AlertOctagon,
  FileClock, CreditCard, ArrowRight
} from 'lucide-react'

function fmtStat(val) {
  return typeof val === 'number' ? val.toLocaleString() : 'Unavailable'
}

export default function SubStatsCards({ stats = {} }) {
  const cards = [
    {
      label: 'Total Trial Subscriptions',
      value: fmtStat(stats.trial),
      href: '/dashboard/subscriptions/list?status=TRIAL',
      icon: Clock,
      color: 'bg-blue-50 text-blue-600',
    },
    {
      label: 'Total Active Subscriptions',
      value: fmtStat(stats.active),
      href: '/dashboard/subscriptions/list?status=ACTIVE',
      icon: CheckCircle,
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Total Expired Subscriptions',
      value: fmtStat(stats.expired),
      href: '/dashboard/subscriptions/list?status=EXPIRED',
      icon: XCircle,
      color: 'bg-slate-100 text-slate-600',
    },
    {
      label: 'Total Suspended Subscriptions',
      value: fmtStat(stats.suspended),
      href: '/dashboard/subscriptions/list?status=SUSPENDED',
      icon: PauseCircle,
      color: 'bg-orange-50 text-orange-600',
    },
    {
      label: 'Total Cancelled Subscriptions',
      value: fmtStat(stats.cancelled),
      href: '/dashboard/subscriptions/list?status=CANCELLED',
      icon: Ban,
      color: 'bg-slate-900 text-red-300',
    },
    {
      label: 'Total Rejected Subscriptions',
      value: fmtStat(stats.rejected),
      href: '/dashboard/subscriptions/list?status=REJECTED',
      icon: AlertOctagon,
      color: 'bg-red-50 text-red-600',
    },
    {
      label: 'Pending Applications',
      value: fmtStat(stats.pendingApplications),
      href: '/dashboard/subscriptions/applications?status=PENDING',
      icon: FileClock,
      color: 'bg-orange-50 text-orange-600',
    },
    {
      label: 'Total Paid Subscriptions',
      value: fmtStat(stats.paid),
      href: '/dashboard/subscriptions/list?type=PAID',
      icon: CreditCard,
      color: 'bg-indigo-50 text-indigo-600',
    },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <Link
          key={card.label}
          href={card.href}
          className="group bg-white rounded-xl border border-slate-200 shadow-sm p-4 hover:shadow-md hover:border-blue-300 transition-all duration-200 block"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              {card.label}
            </span>
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${card.color}`}>
              <card.icon size={16} />
            </div>
          </div>
          <div className="flex items-end justify-between">
            <p className={`text-2xl font-bold ${card.value === 'Unavailable' ? 'text-sm font-medium text-slate-400' : 'text-slate-900'}`}>
              {card.value}
            </p>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity">
              View <ArrowRight size={12} />
            </span>
          </div>
        </Link>
      ))}
    </div>
  )
}
