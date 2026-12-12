import apiClient from '@/api/axios'
import { ENDPOINTS } from '@/api/endpoints'
import { buildQueryString } from '@/api/queryParams'

// Entitlements (Subscription records)
export async function getSubscriptions(params = {}) {
  const { data } = await apiClient.get(`${ENDPOINTS.SUBSCRIPTIONS.LIST}${buildQueryString(params)}`)
  return data
}

export async function getSubscriptionById(id) {
  const { data } = await apiClient.get(ENDPOINTS.SUBSCRIPTIONS.DETAILS(id))
  return data
}

export async function updateSubscriptionStatus(subscriptionId, payload) {
  const { data } = await apiClient.patch(ENDPOINTS.SUBSCRIPTIONS.STATUS(subscriptionId), payload)
  return data
}

// Purchase Applications
export async function getApplications(params = {}) {
  const { data } = await apiClient.get(`${ENDPOINTS.SUBSCRIPTIONS.APPLICATIONS.LIST}${buildQueryString(params)}`)
  return data
}

export async function getApplicationById(id) {
  const { data } = await apiClient.get(ENDPOINTS.SUBSCRIPTIONS.APPLICATIONS.DETAILS(id))
  return data
}

export async function approveApplication(id) {
  const { data } = await apiClient.patch(ENDPOINTS.SUBSCRIPTIONS.APPLICATIONS.APPROVE(id))
  return data
}

export async function rejectApplication(id, reason) {
  const { data } = await apiClient.patch(ENDPOINTS.SUBSCRIPTIONS.APPLICATIONS.REJECT(id), { reason })
  return data
}

export async function cancelApplication(id, reason) {
  const payload = reason && reason.trim() ? { reason: reason.trim() } : {}
  const { data } = await apiClient.patch(ENDPOINTS.SUBSCRIPTIONS.APPLICATIONS.CANCEL(id), payload)
  return data
}

// Subscription Plans
export async function getPlans(params = {}) {
  const { data } = await apiClient.get(`${ENDPOINTS.SUBSCRIPTIONS.PLANS.LIST}${buildQueryString(params)}`)
  return data
}

export async function getPlanById(id) {
  const { data } = await apiClient.get(ENDPOINTS.SUBSCRIPTIONS.PLANS.DETAILS(id))
  return data
}

export async function createPlan(payload) {
  const { data } = await apiClient.post(ENDPOINTS.SUBSCRIPTIONS.PLANS.CREATE, payload)
  return data
}

export async function updatePlan({ id, ...payload }) {
  const { data } = await apiClient.put(ENDPOINTS.SUBSCRIPTIONS.PLANS.UPDATE(id), payload)
  return data
}

export async function deletePlan(id) {
  const { data } = await apiClient.delete(ENDPOINTS.SUBSCRIPTIONS.PLANS.DELETE(id))
  return data
}
