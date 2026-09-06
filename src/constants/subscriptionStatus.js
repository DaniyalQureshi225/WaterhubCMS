export const SUBSCRIPTION_STATUSES = [
  'ACTIVE',
  'PENDING',
  'APPROVED',
  'REJECTED',
  'EXPIRED',
  'CANCELLED',
  'SUSPENDED',
]

export const STATUS_TRANSITIONS = {
  PENDING: ['APPROVED', 'REJECTED'],
  APPROVED: ['ACTIVE', 'REJECTED', 'SUSPENDED', 'CANCELLED'],
  ACTIVE: ['SUSPENDED', 'CANCELLED'],
  SUSPENDED: ['ACTIVE', 'APPROVED', 'CANCELLED'],
  REJECTED: [],
  EXPIRED: [],
  CANCELLED: [],
}

export const SENSITIVE_TRANSITIONS = ['SUSPENDED', 'CANCELLED', 'REJECTED']

export const SUSPENSION_RULES = [
  { label: 'First suspension', detail: '15-day automatic suspension' },
  { label: 'Second suspension', detail: '30-day automatic suspension' },
  { label: 'Maximum', detail: '2 suspensions' },
  { label: 'Third suspension', detail: 'Not allowed' },
]

export const MAX_SUSPENSIONS = 2

export function getValidTransitions(currentStatus) {
  const key = (currentStatus || '').toUpperCase()
  return STATUS_TRANSITIONS[key] || []
}

export function statusDisplayName(status) {
  if (!status) return ''
  return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase()
}