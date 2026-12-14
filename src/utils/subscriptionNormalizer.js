import { getImageUrl } from '@/api/imageUrl'

export function extractListAndMeta(res, fallbackKeys = []) {
  if (!res) return { items: [], meta: {} }
  if (Array.isArray(res)) return { items: res, meta: {} }

  const data = res.data
  let items = []
  const candidateKeys = [...fallbackKeys, 'items', 'results', 'records', 'docs', 'list']

  if (Array.isArray(data)) {
    items = data
  } else if (data && typeof data === 'object') {
    for (const key of candidateKeys) {
      if (Array.isArray(data[key])) {
        items = data[key]
        break
      }
    }
  }

  if (items.length === 0 && typeof res === 'object') {
    for (const key of candidateKeys) {
      if (Array.isArray(res[key])) {
        items = res[key]
        break
      }
    }
  }

  const rawMeta = res.meta || res.pagination || (data && typeof data === 'object' ? (data.meta || data.pagination) : null) || {}
  const total = rawMeta.total ?? rawMeta.totalDocs ?? rawMeta.count ?? res.total
  const page = rawMeta.page ?? rawMeta.currentPage ?? 1
  const limit = rawMeta.limit ?? rawMeta.perPage ?? (items.length || 10)
  const totalPages = rawMeta.totalPages ?? rawMeta.pages ?? (total != null && limit > 0 ? Math.max(1, Math.ceil(total / limit)) : 1)

  return {
    items,
    meta: {
      ...rawMeta,
      total,
      page,
      limit,
      totalPages,
    },
  }
}

export function formatCurrencyAmount(amount, currency = 'PKR') {
  if (amount == null || amount === '') return 'N/A'
  const num = Number(amount)
  if (Number.isNaN(num)) return 'N/A'
  const code = (currency || 'PKR').toUpperCase()
  const prefix = code === 'PKR' ? 'Rs.' : code
  return `${prefix} ${num.toLocaleString()}`
}

export function formatDuration(duration, durationType) {
  if (duration == null || !durationType) return 'N/A'
  const count = Number(duration)
  const unit = String(durationType).toUpperCase()
  const label = unit === 'MONTH' ? 'Month' : unit === 'YEAR' ? 'Year' : unit === 'DAY' ? 'Day' : unit.toLowerCase()
  return `${count} ${label}${count === 1 ? '' : 's'}`
}

export function getApiErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  if (!err) return fallback
  if (err.isNetworkError) return err.userMessage || 'No internet connection. Please check your network and try again.'

  const status = err.response?.status
  const backendMsg = err.response?.data?.message || (Array.isArray(err.response?.data?.errors) ? err.response.data.errors[0] : null)

  if (status === 400) return backendMsg || 'Invalid request or status transition.'
  if (status === 401) return backendMsg || 'Your session has expired. Please log in again.'
  if (status === 403) return backendMsg || 'You do not have permission to perform this action.'
  if (status === 404) return backendMsg || 'The requested record does not exist.'
  if (status === 409) return backendMsg || 'Conflict: This action conflicts with the current state.'
  if (status >= 500) return backendMsg || 'Server error. Please try again later.'

  return backendMsg || err.userMessage || err.message || fallback
}

function getSellerFields(sellerObj, raw) {
  const seller = sellerObj && typeof sellerObj === 'object' ? sellerObj : {}
  const sellerId = typeof sellerObj === 'string'
    ? sellerObj
    : (seller._id || seller.id || raw.sellerId || null)

  return {
    sellerId,
    sellerName: seller.shopName || seller.ownerName || seller.name || raw.sellerName || 'N/A',
    shopName: seller.shopName || raw.shopName || null,
    ownerName: seller.ownerName || seller.name || raw.ownerName || null,
    phone: seller.phone || raw.sellerPhone || raw.phone || 'N/A',
    email: seller.email || raw.sellerEmail || raw.email || null,
    city: seller.city || null,
  }
}

function getUserDisplay(val) {
  if (!val) return null
  if (typeof val === 'string') return val
  if (typeof val === 'object') {
    return val.name || val.email || val._id || val.id || null
  }
  return null
}

function getPlanSnapshot(raw) {
  if (raw.planSnapshot && typeof raw.planSnapshot === 'object') return raw.planSnapshot
  if (raw.planDetails && typeof raw.planDetails === 'object') return raw.planDetails
  if (raw.snapshot && typeof raw.snapshot === 'object') return raw.snapshot
  if (raw.planId && typeof raw.planId === 'object') return raw.planId
  if (raw.plan && typeof raw.plan === 'object') return raw.plan
  return null
}

export function normalizeSubscription(raw) {
  const s = raw || {}
  const sellerFields = getSellerFields(s.seller || s.sellerId, s)
  const snapshot = getPlanSnapshot(s)
  const status = (s.status || '').toUpperCase()
  const type = (s.type || '').toUpperCase()

  const planName =
    snapshot?.name ||
    s.planName ||
    (typeof s.plan === 'string' ? s.plan : null) ||
    (type === 'TRIAL' ? 'Free Trial' : 'N/A')

  const price = s.price ?? s.amount ?? snapshot?.price ?? null
  const currency = s.currency || snapshot?.currency || 'PKR'
  const duration = s.duration ?? snapshot?.duration ?? null
  const durationType = s.durationType || snapshot?.durationType || null
  const startDate = s.startDate || null
  const endDate = s.endDate || s.expiryDate || null

  const backendRemaining = s.remainingDays ?? s.daysRemaining
  let remainingDays = backendRemaining != null ? Number(backendRemaining) : null
  if (remainingDays == null && (status === 'ACTIVE' || status === 'TRIAL') && endDate) {
    const diff = new Date(endDate).getTime() - Date.now()
    remainingDays = Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)))
  }

  const applicationRef = s.applicationId && typeof s.applicationId === 'object'
    ? (s.applicationId._id || s.applicationId.id)
    : (s.applicationId || (s.application && typeof s.application === 'object' ? (s.application._id || s.application.id) : s.application) || null)

  return {
    id: s._id || s.id,
    ...sellerFields,
    type,
    status,
    planName,
    planSnapshot: snapshot,
    price,
    currency,
    duration,
    durationType,
    startDate,
    endDate,
    remainingDays,
    applicationId: applicationRef,
    rejectionReason: s.rejectionReason || null,
    suspensionReason: s.suspensionReason || null,
    suspendedAt: s.suspendedAt || null,
    cancellationReason: s.cancellationReason || null,
    cancelledAt: s.cancelledAt || s.canceledAt || null,
    createdAt: s.createdAt || null,
    updatedAt: s.updatedAt || s.lastStatusChangedAt || null,
    lastStatusChangedAt: s.lastStatusChangedAt || s.updatedAt || null,
    statusHistory: Array.isArray(s.statusHistory) ? s.statusHistory : [],
    allowedTransitions: Array.isArray(s.allowedTransitions) ? s.allowedTransitions : null,
  }
}

export function normalizeSubscriptionDetail(raw) {
  return normalizeSubscription(raw)
}

export function normalizeApplication(raw) {
  const a = raw || {}
  const sellerFields = getSellerFields(a.seller || a.sellerId, a)
  const snapshot = getPlanSnapshot(a)
  const status = (a.status || 'PENDING').toUpperCase()

  const planName =
    snapshot?.name ||
    a.planName ||
    (typeof a.plan === 'string' ? a.plan : null) ||
    'N/A'

  const planDescription = snapshot?.description || a.planDescription || null
  const planDuration = snapshot?.duration ?? a.duration ?? null
  const planDurationType = snapshot?.durationType || a.durationType || null
  const planPrice = snapshot?.price ?? a.planPrice ?? a.amount ?? null
  const amount = a.amount ?? a.paymentAmount ?? snapshot?.price ?? null
  const currency = a.currency || snapshot?.currency || 'PKR'

  const rawScreenshotField =
    a.paymentScreenshot ||
    a.screenshotUrl ||
    a.screenshot ||
    a.receiptUrl ||
    a.paymentProof ||
    a.paymentImage ||
    a.proofImage ||
    a.proofUrl ||
    a.receipt ||
    a.imageUrl ||
    a.image ||
    a.attachment ||
    null

  const rawScreenshot = rawScreenshotField && typeof rawScreenshotField === 'object'
    ? (rawScreenshotField.url || rawScreenshotField.path || rawScreenshotField.secure_url || null)
    : rawScreenshotField

  const paymentScreenshotUrl = getImageUrl(rawScreenshot)

  const extractUploadPath = (field) => {
    if (!field) return null
    if (typeof field === 'object') return field.url || field.path || field.secure_url || null
    return field
  }
  const cnicFrontImage = extractUploadPath(a.cnicFrontImage)
  const cnicBackImage = extractUploadPath(a.cnicBackImage)

  const subscriptionRef = a.subscriptionId && typeof a.subscriptionId === 'object'
    ? (a.subscriptionId._id || a.subscriptionId.id)
    : (a.subscriptionId || (a.generatedSubscription && typeof a.generatedSubscription === 'object' ? (a.generatedSubscription._id || a.generatedSubscription.id) : a.generatedSubscription) || null)

  return {
    id: a._id || a.id,
    ...sellerFields,
    planId: typeof a.planId === 'string' ? a.planId : (a.planId?._id || a.planId?.id || snapshot?._id || snapshot?.id || null),
    planSnapshot: snapshot,
    planName,
    planDescription,
    planDuration,
    planDurationType,
    planPrice,
    amount,
    currency,
    paymentScreenshotPath: rawScreenshot,
    paymentScreenshotUrl,
    cnicFrontImage,
    cnicBackImage,
    cnicFrontImageUrl: getImageUrl(cnicFrontImage),
    cnicBackImageUrl: getImageUrl(cnicBackImage),
    accountTitle: a.accountTitle || null,
    nameAsPerCnic: a.nameAsPerCnic || null,
    applicationDate: a.appliedAt || a.applicationDate || a.createdAt || null,
    status,
    reviewedAt: a.reviewedAt || a.approvedAt || a.rejectedAt || a.cancelledAt || null,
    reviewedBy: getUserDisplay(a.reviewedBy || a.approvedBy || a.rejectedBy),
    rejectionReason: a.rejectionReason || (status === 'REJECTED' ? a.reason : null) || null,
    cancellationReason: a.cancellationReason || (status === 'CANCELLED' ? a.reason : null) || null,
    statusHistory: Array.isArray(a.statusHistory) ? a.statusHistory : [],
    subscriptionId: subscriptionRef,
    createdAt: a.createdAt || null,
    updatedAt: a.updatedAt || null,
  }
}

export function normalizePlan(raw) {
  const p = raw || {}
  return {
    id: p._id || p.id,
    name: p.name || 'Unnamed Plan',
    price: p.price ?? 0,
    currency: (p.currency || 'PKR').toUpperCase(),
    duration: p.duration ?? 1,
    durationType: (p.durationType || 'MONTH').toUpperCase(),
    description: p.description || '',
    features: Array.isArray(p.features) ? p.features : [],
    status: (p.status || 'ACTIVE').toUpperCase(),
    createdAt: p.createdAt || null,
    updatedAt: p.updatedAt || null,
  }
}
