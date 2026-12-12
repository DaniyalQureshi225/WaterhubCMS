'use client'

import { useQuery } from '@tanstack/react-query'
import { getApplications, getApplicationById } from '@/services/subscription.service'
import { extractListAndMeta, normalizeApplication } from '@/utils/subscriptionNormalizer'

export function useAdminApplications(params = {}) {
  return useQuery({
    queryKey: ['subscription-applications', params],
    queryFn: () => getApplications(params),
    select: (res) => {
      const { items, meta } = extractListAndMeta(res, ['applications'])
      return {
        applications: items.map(normalizeApplication),
        meta,
      }
    },
  })
}

export function useApplicationDetail(id) {
  return useQuery({
    queryKey: ['subscription-application', id],
    queryFn: () => getApplicationById(id),
    enabled: !!id,
    select: (res) => normalizeApplication(res?.data?.application || res?.data || res),
  })
}
