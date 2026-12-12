'use client'

import { useMemo } from 'react'

function safeDate(dateStr) {
  if (!dateStr) return null
  const d = new Date(dateStr)
  return Number.isNaN(d.getTime()) ? null : d
}

export function useSubscriptionAnalytics(subscriptions = [], plans = []) {
  const analytics = useMemo(() => {
    const activeSubs = subscriptions.filter((s) => s.status === 'ACTIVE')
    const trialSubs = subscriptions.filter((s) => s.status === 'TRIAL')
    const expiredSubs = subscriptions.filter((s) => s.status === 'EXPIRED')
    const suspendedSubs = subscriptions.filter((s) => s.status === 'SUSPENDED')
    const cancelledSubs = subscriptions.filter((s) => s.status === 'CANCELLED')
    const rejectedSubs = subscriptions.filter((s) => s.status === 'REJECTED')
    const paidSubs = subscriptions.filter((s) => s.type === 'PAID')

    const statusBreakdown = [
      { name: 'Active', value: activeSubs.length, color: '#10b981' },
      { name: 'Trial', value: trialSubs.length, color: '#2563eb' },
      { name: 'Expired', value: expiredSubs.length, color: '#64748b' },
      { name: 'Suspended', value: suspendedSubs.length, color: '#f97316' },
      { name: 'Cancelled', value: cancelledSubs.length, color: '#991b1b' },
      { name: 'Rejected', value: rejectedSubs.length, color: '#ef4444' },
    ].filter((item) => item.value > 0)

    const planBreakdownMap = new Map()
    paidSubs.forEach((s) => {
      const name = s.planName || 'Unknown Plan'
      const current = planBreakdownMap.get(name) || { plan: name, count: 0, revenue: 0 }
      current.count += 1
      current.revenue += Number(s.price) || 0
      planBreakdownMap.set(name, current)
    })

    const planBreakdown = Array.from(planBreakdownMap.values())
    const activePlansCount = plans.filter((p) => p.status === 'ACTIVE').length

    return {
      statusBreakdown,
      planBreakdown,
      activePlansCount,
      sampleSize: subscriptions.length,
    }
  }, [subscriptions, plans])

  return analytics
}

export function useSubscriptionActivity(subscriptions = []) {
  return useMemo(() => {
    const acts = []

    subscriptions.forEach((s) => {
      if (!s.id) return
      const timestamp = safeDate(s.updatedAt || s.createdAt || s.startDate)
      if (!timestamp) return

      const status = s.status
      let type = 'purchase'
      let action = `${s.sellerName} — ${s.planName}`

      if (status === 'TRIAL') {
        type = 'trial'
        action = `${s.sellerName} is on Trial`
      } else if (status === 'ACTIVE') {
        type = 'approve'
        action = `${s.sellerName} has Active ${s.planName}`
      } else if (status === 'EXPIRED') {
        type = 'expire'
        action = `${s.sellerName}'s ${s.planName} expired`
      } else if (status === 'SUSPENDED') {
        type = 'reject'
        action = `${s.sellerName}'s subscription was suspended`
      } else if (status === 'CANCELLED') {
        type = 'reject'
        action = `${s.sellerName}'s subscription was cancelled`
      } else if (status === 'REJECTED') {
        type = 'reject'
        action = `${s.sellerName}'s subscription was rejected`
      }

      acts.push({
        id: s.id,
        type,
        action,
        seller: s.sellerName,
        plan: s.planName,
        time: timestamp.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }),
        timestamp: timestamp.getTime(),
      })
    })

    return acts.sort((a, b) => b.timestamp - a.timestamp).slice(0, 8)
  }, [subscriptions])
}
