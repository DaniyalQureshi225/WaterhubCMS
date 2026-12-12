'use client'

import Badge from '@/components/ui/Badge'
import {
  subscriptionStatusDisplayName,
  applicationStatusDisplayName,
} from '@/constants/subscriptionStatus'

const SUB_STATUS_VARIANT = {
  TRIAL: 'sub_trial',
  ACTIVE: 'sub_active',
  REJECTED: 'sub_rejected',
  EXPIRED: 'sub_expired',
  SUSPENDED: 'sub_suspended',
  CANCELLED: 'sub_cancelled',
}

const APP_STATUS_VARIANT = {
  PENDING: 'app_pending',
  APPROVED: 'app_approved',
  REJECTED: 'app_rejected',
  CANCELLED: 'app_cancelled',
}

export function SubscriptionStatusBadge({ status, className = '' }) {
  const key = (status || '').toUpperCase()
  return (
    <Badge variant={SUB_STATUS_VARIANT[key] || 'default'} className={className}>
      {subscriptionStatusDisplayName(key)}
    </Badge>
  )
}

export function ApplicationStatusBadge({ status, className = '' }) {
  const key = (status || '').toUpperCase()
  return (
    <Badge variant={APP_STATUS_VARIANT[key] || 'default'} className={className}>
      {applicationStatusDisplayName(key)}
    </Badge>
  )
}
