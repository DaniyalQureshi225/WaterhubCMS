export const SUBSCRIPTION_STATUSES = [
  'TRIAL',
  'ACTIVE',
  'REJECTED',
  'EXPIRED',
  'SUSPENDED',
  'CANCELLED',
]

export const SUBSCRIPTION_STATUS_LABELS = {
  TRIAL: 'Trial',
  ACTIVE: 'Active',
  REJECTED: 'Rejected',
  EXPIRED: 'Expired',
  SUSPENDED: 'Suspended',
  CANCELLED: 'Cancelled',
}

export const APPLICATION_STATUSES = [
  'PENDING',
  'APPROVED',
  'REJECTED',
  'CANCELLED',
]

export const APPLICATION_STATUS_LABELS = {
  PENDING: 'Pending',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  CANCELLED: 'Cancelled',
}

export const SUBSCRIPTION_TYPES = ['TRIAL', 'PAID']

/**
 * Valid administrative transitions on persisted Subscription entitlements.
 * - ACTIVE: can be suspended indefinitely or permanently cancelled.
 * - TRIAL: can be suspended (if permitted by backend) or permanently cancelled.
 * - SUSPENDED: can be reactivated (sent as { status: 'ACTIVE' }; backend resolves ACTIVE vs EXPIRED) or permanently cancelled.
 * - CANCELLED: permanently terminal; no transitions allowed.
 */
export const STATUS_TRANSITIONS = {
  TRIAL: ['SUSPENDED', 'CANCELLED'],
  ACTIVE: ['SUSPENDED', 'CANCELLED'],
  SUSPENDED: ['ACTIVE', 'CANCELLED'],
  REJECTED: [],
  EXPIRED: [],
  CANCELLED: [],
}

export function getValidTransitions(currentStatus, allowedTransitions) {
  if (Array.isArray(allowedTransitions)) {
    return allowedTransitions.map((s) => String(s).toUpperCase())
  }
  const key = (currentStatus || '').toUpperCase()
  return STATUS_TRANSITIONS[key] || []
}

export function subscriptionStatusDisplayName(status) {
  if (!status) return 'N/A'
  const key = String(status).toUpperCase()
  return SUBSCRIPTION_STATUS_LABELS[key] || key.charAt(0) + key.slice(1).toLowerCase()
}

export function applicationStatusDisplayName(status) {
  if (!status) return 'N/A'
  const key = String(status).toUpperCase()
  return APPLICATION_STATUS_LABELS[key] || key.charAt(0) + key.slice(1).toLowerCase()
}
