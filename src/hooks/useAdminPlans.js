'use client'

import { useQuery } from '@tanstack/react-query'
import { getPlans, getPlanById } from '@/services/subscription.service'
import { extractListAndMeta, normalizePlan } from '@/utils/subscriptionNormalizer'

export function useAdminPlans(params = {}) {
  return useQuery({
    queryKey: ['admin-plans', params],
    queryFn: () => getPlans(params),
    select: (res) => {
      const { items } = extractListAndMeta(res, ['plans'])
      return items.map(normalizePlan)
    },
  })
}

export function usePlanDetail(id) {
  return useQuery({
    queryKey: ['admin-plan', id],
    queryFn: () => getPlanById(id),
    enabled: !!id,
    select: (res) => normalizePlan(res?.data?.plan || res?.data || res),
  })
}
