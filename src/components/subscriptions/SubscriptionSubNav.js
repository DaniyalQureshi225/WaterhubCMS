'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, FileCheck2, CreditCard, Layers, Clock } from 'lucide-react'

const tabs = [
  { label: 'Dashboard', href: '/dashboard/subscriptions', icon: LayoutDashboard, exact: true },
  { label: 'Applications', href: '/dashboard/subscriptions/applications', icon: FileCheck2 },
  { label: 'Subscriptions', href: '/dashboard/subscriptions/list', icon: CreditCard },
  { label: 'Plans', href: '/dashboard/subscriptions/plans', icon: Layers },
  { label: 'Trial Config', href: '/dashboard/subscriptions/trial-settings', icon: Clock },
]

export default function SubscriptionSubNav() {
  const pathname = usePathname()

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-1.5 flex items-center gap-1 overflow-x-auto">
      {tabs.map((tab) => {
        const active = tab.exact
          ? pathname === tab.href
          : pathname === tab.href || pathname.startsWith(`${tab.href}/`)

        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all duration-150 ${
              active
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <tab.icon size={15} />
            <span>{tab.label}</span>
          </Link>
        )
      })}
    </div>
  )
}
