export function normalizeSubscriptionDetail(raw) {
  const d = raw || {}
  const seller = d.seller || {}
  return {
    id: d._id,
    sellerName: seller.shopName || seller.ownerName || d.sellerName || 'N/A',
    shopName: seller.shopName || 'N/A',
    phone: seller.phone || d.phone || 'N/A',
    email: seller.email || '',
    plan: d.planId?.name || d.plan || '',
    type: d.type || '',
    status: (d.status || '').toLowerCase(),
    startDate: d.startDate || null,
    endDate: d.endDate || null,
    amount: d.amount || 0,
    statusHistory: Array.isArray(d.statusHistory) ? d.statusHistory : [],
    suspensionCount: d.suspensionCount || 0,
    suspendedAt: d.suspendedAt || null,
    suspensionEndsAt: d.suspensionEndsAt || null,
    lastStatusChangedAt: d.lastStatusChangedAt || null,
  }
}