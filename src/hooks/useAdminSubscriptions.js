'use client'

import { useQuery } from '@tanstack/react-query'
import { getSubscriptions, getSubscriptionById } from '@/services/subscription.service'
import { extractListAndMeta, normalizeSubscription } from '@/utils/subscriptionNormalizer'

export function useAdminSubscriptions(params = {}) {
  return useQuery({
    queryKey: ['admin-subscriptions', params],
    queryFn: () => getSubscriptions(params),
    select: (res) => {
      const { items, meta } = extractListAndMeta(res, ['subscriptions'])
      return {
        subscriptions: items.map(normalizeSubscription),
        meta,
      }
    },
  })
}

export function useSubscriptionDetail(id) {
  return useQuery({
    queryKey: ['subscription-detail', id],
    queryFn: () => getSubscriptionById(id),
    enabled: !!id,
    select: (res) => normalizeSubscription(res?.data?.subscription || res?.data || res),
  })
}
