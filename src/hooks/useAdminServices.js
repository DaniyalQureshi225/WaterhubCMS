'use client'

import { useQuery } from '@tanstack/react-query'
import { getServices, getService } from '@/services/service.service'
import { extractListAndMeta } from '@/utils/subscriptionNormalizer'
import { normalizeService } from '@/utils/serviceNormalizer'

export function useAdminServices(params = {}) {
  return useQuery({
    queryKey: ['admin-services', params],
    queryFn: () => getServices(params),
    select: (res) => {
      const { items, meta } = extractListAndMeta(res, ['services'])
      return {
        services: items.map(normalizeService),
        meta,
      }
    },
  })
}

export function useServiceDetail(id) {
  return useQuery({
    queryKey: ['admin-service', id],
    queryFn: () => getService(id),
    enabled: Boolean(id),
    select: (res) => normalizeService(res?.data ?? res),
    retry: (failureCount, error) => {
      const status = error?.response?.status
      if (status === 400 || status === 401 || status === 403 || status === 404) return false
      return failureCount < 2
    },
  })
}
