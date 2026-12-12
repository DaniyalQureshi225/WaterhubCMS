'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getTrialDuration, updateTrialDuration } from '@/services/settings.service'

export function useTrialDuration() {
  return useQuery({
    queryKey: ['trial-duration'],
    queryFn: getTrialDuration,
    select: (res) => {
      const d = res?.data || res || {}
      return {
        days: d.trialDays ?? d.days ?? d.duration ?? null,
        defaultDays: d.defaultTrialDays ?? d.defaultDays ?? 7,
        updatedAt: d.updatedAt || d.lastUpdatedAt || null,
        updatedBy: d.updatedBy?.name || d.updatedBy?.email || (typeof d.updatedBy === 'string' ? d.updatedBy : null),
      }
    },
  })
}

export function useUpdateTrialDuration() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (days) => updateTrialDuration(days),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trial-duration'] })
    },
  })
}
